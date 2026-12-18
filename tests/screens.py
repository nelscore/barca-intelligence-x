import os, threading, http.server, functools
from playwright.sync_api import sync_playwright


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *_):
        pass


server = http.server.ThreadingHTTPServer(
    ("127.0.0.1", 0), functools.partial(Quiet, directory="dist")
)
threading.Thread(target=server.serve_forever, daemon=True).start()
with sync_playwright() as pw:
    b = pw.chromium.launch(
        executable_path=os.getenv("CHROME") or None, args=["--no-sandbox"]
    )
    page = b.new_page()
    page.set_default_timeout(4500)
    errors = []
    page.on("pageerror", lambda e: print("page", e) or errors.append(str(e)))
    page.on("console", lambda m: print(m.text) if m.type == "error" else None)
    page.goto(f"http://127.0.0.1:{server.server_port}/")
    page.wait_for_selector("h1")
    for w in [1440, 820, 390]:
        page.set_viewport_size({"width": w, "height": 970})
        for n, slug in enumerate(
            [
                "match",
                "predict",
                "tactics",
                "squad",
                "recruit",
                "opponents",
                "history",
                "models",
                "methods",
            ]
        ):
            page.locator("nav a").nth(n).click()
            page.wait_for_selector('nav a.active[href="#' + slug + '"]')
            page.evaluate("document.fonts.ready")
            v = page.evaluate("document.body.scrollWidth")
            print(w, slug, v)
            if w != 820:
                page.screenshot(path=f"screenshots/{slug}-{w}.png", full_page=True)
            assert v <= w + 1
    page.set_viewport_size({"width": 1440, "height": 970})

    def visit(route):
        page.click(f'nav a[href="#{route}"]')
        page.wait_for_selector(f'nav a.active[href="#{route}"]')

    visit("tactics")
    page.locator("circle[data-i]").first.focus()
    assert "xG" in page.inner_text("#detail")
    for key in ["Passing", "Zones", "Shots"]:
        page.get_by_role("button", name=key, exact=True).click()
    page.select_option("[data-set=match]", "1957")
    page.select_option("[data-set=side]", "1")
    visit("predict")
    page.select_option("[data-set=home]", "Real Madrid")
    assert page.input_value("[data-set=away]") != "Real Madrid"
    visit("recruit")
    assert "308 external" in page.inner_text("#app") and "34.05" in page.inner_text("#app")
    page.select_option("[data-set=cohort]", "Sample")
    assert "68 selected" in page.inner_text("#app")
    page.select_option("[data-set=cohort]", "League")
    page.select_option("[data-set=role]", "FWD")
    page.fill("[data-set=budget]", "0")
    page.locator("[data-set=budget]").press("Tab")
    assert "No feasible" in page.inner_text("#app")
    page.fill("#search", "zzzzxx")
    page.locator("#search").press("Tab")
    assert "No matches" in page.inner_text("#app")
    visit("models")
    page.select_option("[data-set=split]", "later")
    page.click("button[value=Elo]")
    assert "0.9345" in page.inner_text("#app")
    assert not errors, errors
    print("PASS")
    b.close()
