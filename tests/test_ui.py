import subprocess, time, json, re, os, sys
from playwright.sync_api import sync_playwright

ROOT = "/opt/data/app/plume"
PORT = 8765
srv = subprocess.Popen([sys.executable, "-m", "http.server", str(PORT), "--bind", "127.0.0.1", "--directory", ROOT],
                       stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(1.0)
SHOTS = "/opt/data/app/plume/.shots"
os.makedirs(SHOTS, exist_ok=True)
errors = []

try:
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path="/opt/playwright/chromium-1248/chrome-linux64/chrome",
                              args=["--no-sandbox", "--disable-dev-shm-usage"])
        ctx = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2,
                            locale="fr-FR", service_workers="block")
        page = ctx.new_page()
        page.on("console", lambda m: errors.append("console:" + m.text) if m.type == "error" else None)
        page.on("pageerror", lambda e: errors.append("pageerror:" + str(e)))
        page.goto(f"http://127.0.0.1:{PORT}/", wait_until="load")
        page.wait_for_selector("#startDay")
        print("title:", page.title())
        print("home hero:", page.inner_text(".hero h1"))
        print("nav tabs:", page.locator("#nav .tab").count())
        print("streak:", page.inner_text("#streakPill"), "| xp:", page.inner_text("#xpPill"))
        page.screenshot(path=f"{SHOTS}/01_home.png", full_page=True)
        sw = page.evaluate("document.documentElement.scrollWidth"); iw = page.evaluate("window.innerWidth")
        print("overflow home:", sw, iw)

        # --- séance du jour ---
        page.click("#startDay")
        page.wait_for_selector("#quitBtn")
        seen_types = {"qcm": 0, "clic": 0, "dictee": 0}
        shots_done = set()
        for step in range(10):
            page.wait_for_selector(".question-text")
            if page.locator(".choice").count():
                seen_types["qcm"] += 1
                if "qcm" not in shots_done:
                    page.screenshot(path=f"{SHOTS}/02_session_qcm.png"); shots_done.add("qcm")
                page.locator(".choice").first.click()
            elif page.locator(".word").count():
                seen_types["clic"] += 1
                if "clic" not in shots_done:
                    page.screenshot(path=f"{SHOTS}/03_session_clic.png"); shots_done.add("clic")
                page.locator(".word").first.click()
            elif page.locator("#dicteeInput").count():
                seen_types["dictee"] += 1
                page.fill("#dicteeInput", "Les lettres que j'ai ecrites sont parties hier matin")
                if "dictee" not in shots_done:
                    page.screenshot(path=f"{SHOTS}/04_session_dictee.png"); shots_done.add("dictee")
                page.click("#checkDictee")
            page.wait_for_selector(".feedback")
            if step == 0:
                print("feedback first:", page.inner_text(".feedback .fb-title"))
                page.screenshot(path=f"{SHOTS}/05_feedback.png", full_page=True)
            page.click("#nextBtn")
            time.sleep(0.05)
        page.wait_for_selector("#homeBtn")
        print("types vus dans la séance:", seen_types)
        print("result title:", page.inner_text(".view h1"), "| score:", page.inner_text(".score-big"))
        page.screenshot(path=f"{SHOTS}/06_results.png", full_page=True)
        st = page.evaluate("JSON.parse(localStorage.getItem('plume.v1'))")
        print("état après séance: xp=%s streak=%s règles=%s jours=%s" % (st["xp"], st["streak"], len(st["rules"]), list(st["days"].values())))
        page.click("#homeBtn")
        page.wait_for_selector("#startDay")

        # --- règles ---
        page.click('#nav .tab[data-tab="rules"]')
        page.wait_for_selector(".rule-item")
        print("règles listées:", page.locator(".rule-item").count())
        page.fill("#ruleSearch", "subjonctif")
        time.sleep(0.2)
        print("recherche subjonctif:", page.locator(".rule-item").count(), page.locator(".rule-item").first.inner_text().replace("\n", " | "))
        page.fill("#ruleSearch", "")
        time.sleep(0.2)
        page.locator(".rule-item").first.click()
        page.wait_for_selector("#modalTitle")
        print("modale règle:", page.inner_text("#modalTitle"))
        page.screenshot(path=f"{SHOTS}/07_rule_modal.png")
        page.click(".modal-x")
        page.screenshot(path=f"{SHOTS}/08_rules.png", full_page=True)

        # --- défi ---
        page.click('#nav .tab[data-tab="defi"]')
        page.wait_for_selector("#makeDefi")
        page.click("#makeDefi")
        link = page.inner_text("#defiLink")
        print("lien défi:", link)
        code = re.search(r"defi=([A-Z0-9]+)", link).group(1)
        page.click("#playDefi")
        page.wait_for_selector("#quitBtn")
        firsts = []
        for step in range(8):
            page.wait_for_selector(".question-text")
            firsts.append(page.inner_text(".question-text")[:50])
            if page.locator(".choice").count():
                page.locator(".choice").first.click()
            elif page.locator(".word").count():
                page.locator(".word").first.click()
            else:
                page.fill("#dicteeInput", "phrase de test")
                page.click("#checkDictee")
            page.wait_for_selector(".feedback")
            page.click("#nextBtn")
        page.wait_for_selector("#homeBtn")
        print("défi terminé, score:", page.inner_text(".score-big"))
        page.screenshot(path=f"{SHOTS}/09_defi_results.png", full_page=True)
        page.click("#homeBtn")

        # --- même code dans un second contexte : mêmes questions ---
        ctx2 = b.new_context(viewport={"width": 390, "height": 844}, locale="fr-FR", service_workers="block")
        p2 = ctx2.new_page()
        p2.goto(f"http://127.0.0.1:{PORT}/?defi={code}", wait_until="load")
        p2.wait_for_selector("#joinIncoming")
        print("écran défi reçu:", p2.inner_text(".card h2"))
        p2.click("#joinIncoming")
        p2.wait_for_selector(".question-text")
        firsts2 = [p2.inner_text(".question-text")[:50]]
        for step in range(8):
            if p2.locator(".choice").count(): p2.locator(".choice").first.click()
            elif p2.locator(".word").count(): p2.locator(".word").first.click()
            else:
                p2.fill("#dicteeInput", "x"); p2.click("#checkDictee")
            p2.wait_for_selector(".feedback"); p2.click("#nextBtn")
            time.sleep(0.03)
            if step < 7:
                p2.wait_for_selector(".question-text")
                firsts2.append(p2.inner_text(".question-text")[:50])
        print("défi déterministe (mêmes textes):", firsts == firsts2, len(firsts), len(firsts2))
        ctx2.close()

        # --- progrès ---
        page.click('#nav .tab[data-tab="progress"]')
        page.wait_for_selector(".stats-grid")
        print("stats:", " | ".join(page.locator(".stat").all_inner_texts()).replace("\n", " "))
        print("overflow progress:", page.evaluate("document.documentElement.scrollWidth"), page.evaluate("window.innerWidth"))
        page.screenshot(path=f"{SHOTS}/10_progress.png", full_page=True)

        # --- persistance après rechargement ---
        page.reload(wait_until="load")
        page.wait_for_selector("#streakPill")
        print("après reload:", page.inner_text("#streakPill"), "|", page.inner_text("#xpPill"))
        ctx.close()
        b.close()
finally:
    srv.terminate()
print("ERREURS JS:", errors if errors else "aucune")
