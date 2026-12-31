import subprocess, sys, time
from playwright.sync_api import sync_playwright

PORT = 8767
srv = subprocess.Popen([sys.executable, "-m", "http.server", str(PORT), "--bind", "127.0.0.1", "--directory", "/opt/data/app/plume"],
                       stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(0.8)

def open_dictation(page):
    page.click("#startDay")
    for i in range(10):
        page.wait_for_selector(".question-text")
        if page.locator("#speakBtn").count():
            return i + 1
        if page.locator(".choice").count(): page.locator(".choice").first.click()
        elif page.locator(".word").count(): page.locator(".word").first.click()
        else: page.fill("#dicteeInput", "x"); page.click("#checkDictee")
        page.wait_for_selector(".feedback"); page.click("#nextBtn")
    return -1

try:
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path="/opt/playwright/chromium-1248/chrome-linux64/chrome", args=["--no-sandbox","--disable-dev-shm-usage"])

        # A. appareil sans voix : la lecture échoue, le repli doit s'afficher
        ctx = b.new_context(viewport={"width":390,"height":844}, locale="fr-FR", service_workers="block")
        page = ctx.new_page(); errs = []
        page.on("pageerror", lambda e: errs.append(str(e)))
        page.goto(f"http://127.0.0.1:{PORT}/", wait_until="load")
        qn = open_dictation(page)
        print("A. dictée trouvée question", qn, "| voix système:", page.evaluate("speechSynthesis.getVoices().length"))
        btn_before = page.inner_text("#speakBtn")
        page.click("#speakBtn")
        page.wait_for_selector("#fallbackLine .fallback-line", timeout=4000)
        fb = page.inner_text("#fallbackLine")
        print("A. repli affiché:", repr(fb[:90]))
        print("A. bouton avant/après:", btn_before, "->", page.inner_text("#speakBtn"))
        assert page.locator("#fbLine").count() == 1 and len(page.inner_text("#fbLine")) > 10, "phrase de repli absente"
        assert "pas démarré" in fb or "pas disponible" in fb, "message d'échec absent"
        page.screenshot(path="/opt/data/app/plume/.shots/11_voice_fallback.png")
        page.click("#quitBtn") if page.locator("#quitBtn").count() else None
        page.goto(f"http://127.0.0.1:{PORT}/", wait_until="load")
        page.click('#nav .tab[data-tab="progress"]')
        page.wait_for_selector("#voiceInfo")
        print("A. info voix (sans voix):", page.inner_text("#voiceInfo"))
        print("A. diag:\n" + page.inner_text("#voiceDiag"))
        assert "synthèse vocale : disponible" in page.inner_text("#voiceDiag")
        assert "voix : 0 au total" in page.inner_text("#voiceDiag")
        page.click("#testVoice")
        page.wait_for_selector("#toast.show", timeout=3000)
        print("A. toast test voix:", page.inner_text("#toast"))
        time.sleep(2.4)
        assert "échec" in page.inner_text("#voiceDiag"), "journal d'échec absent"
        page.click("#testBeep"); time.sleep(0.4)
        assert "bip joué" in page.inner_text("#voiceDiag"), "bip non journalisé"
        print("A. erreurs JS:", errs or "aucune")
        ctx.close()

        # B. appareil avec une voix française simulée : lecture déclenchée, pas de repli
        ctx = b.new_context(viewport={"width":390,"height":844}, locale="fr-FR", service_workers="block")
        page = ctx.new_page(); errs = []
        page.on("pageerror", lambda e: errs.append(str(e)))
        page.add_init_script("""
          window.__spoken = [];
          const fakeVoice = { name: "Voix test", lang: "fr-FR", localService: true, default: true };
          window.SpeechSynthesisUtterance = class {
            constructor(text) { this.text = text; this.lang = ""; this.rate = 1; this.volume = 1; this.voice = null; this.onstart = null; this.onend = null; this.onerror = null; }
          };
          Object.defineProperty(SpeechSynthesis.prototype, "getVoices", { configurable: true, value: () => [fakeVoice] });
          SpeechSynthesis.prototype.resume = function(){};
          SpeechSynthesis.prototype.cancel = function(){};
          SpeechSynthesis.prototype.speak = function(u){
            window.__spoken.push({text: u.text, lang: u.lang, voice: u.voice && u.voice.name, rate: u.rate});
            setTimeout(() => u.onstart && u.onstart(), 20);
            setTimeout(() => u.onend && u.onend(), 150);
          };
        """)
        page.goto(f"http://127.0.0.1:{PORT}/", wait_until="load")
        qn = open_dictation(page)
        print("B. dictée question", qn)
        page.click("#speakBtn")
        time.sleep(0.6)
        print("B. énoncés lus:", page.evaluate("window.__spoken"))
        print("B. bouton après lecture:", page.inner_text("#speakBtn"), "| repli:", page.locator("#fbLine").count())
        spoken = page.evaluate("window.__spoken")
        assert len(spoken) == 1 and len(spoken[0]["text"]) > 10, "phrase non lue"
        assert spoken[0]["lang"].startswith("fr"), "langue non française"
        assert spoken[0]["voice"] == "Voix test", "voix française non sélectionnée"
        assert page.locator("#fbLine").count() == 0, "repli affiché alors que la voix marche"
        # réécoute
        page.click("#speakBtn"); time.sleep(0.4)
        assert len(page.evaluate("window.__spoken")) == 2, "réécoute non déclenchée"
        print("B. réécoute OK")
        page.click('#quitBtn')
        if page.locator(".modal-x").count(): pass
        # page progress : info voix et test
        page.goto(f"http://127.0.0.1:{PORT}/", wait_until="load")
        page.click('#nav .tab[data-tab="progress"]')
        page.wait_for_selector("#voiceInfo")
        print("B. info voix:", page.inner_text("#voiceInfo"))
        print("B. diag:\n" + page.inner_text("#voiceDiag"))
        assert "1 en français" in page.inner_text("#voiceDiag")
        page.click("#testVoice"); time.sleep(0.6)
        print("B. test voix:", page.evaluate("window.__spoken.slice(-1)"))
        assert "démarrage OK" in page.inner_text("#voiceDiag")
        print("B. erreurs JS:", errs or "aucune")
        ctx.close()
        b.close()
finally:
    srv.terminate()
print("VOICE TESTS OK")
