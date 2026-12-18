import os, threading, http.server, functools, pathlib
from playwright.sync_api import sync_playwright


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


server = http.server.ThreadingHTTPServer(
    ("127.0.0.1", 0), functools.partial(Quiet, directory="dist")
)
threading.Thread(target=server.serve_forever, daemon=True).start()
url = "http://127.0.0.1:%d/review.html" % server.server_port
with sync_playwright() as pw:
    b = pw.chromium.launch(
        executable_path=os.getenv("CHROME") or None, args=["--no-sandbox"]
    )
    p = b.new_page()
    errors = []
    p.on("pageerror", lambda e: errors.append(str(e)))
    p.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
    p.set_default_timeout(6000)

    def nav(i):
        p.locator(f'nav [data-page="{i}"]').click()
        p.wait_for_selector(f'body[data-page="{i}"]')

    for lang in ["en", "de"]:
        for width in [1440, 820, 390]:
            p.set_viewport_size({"width": width, "height": 960})
            p.goto(url + "?lang=" + lang)
            for i in [8, 7, 0, 1, 2, 5, 4, 9, 10, 11, 12, 13, 14, 6]:
                nav(i)
                if i in [9, 12]:
                    p.wait_for_selector("#results .xcard")
                if i == 8:
                    assert p.locator(".xcard strong").first.inner_text() == "94"
                    assert (
                        p.locator("#actions").bounding_box()["y"]
                        + p.locator("#actions").bounding_box()["height"]
                        <= p.locator(".xcard").first.bounding_box()["y"]
                    )
                assert p.evaluate("document.body.scrollWidth") <= width, (
                    lang,
                    width,
                    i,
                )
                if width != 820 and i in [8, 7, 0, 5, 9] and (lang == "en" or i == 8):
                    p.mouse.move(0, 0)
                    p.screenshot(
                        path="screenshots/"
                        + ("de" if lang == "de" else "")
                        + {
                            8: "executive",
                            7: "centre",
                            0: "overview",
                            5: "models",
                            9: "simulation",
                        }[i]
                        + str(width)
                        + ".png"
                    )
            print(lang, width, "14 routes PASS")
        nav(8)
        for year in range(2015, 2026):
            p.select_option("#yr", str(year))
            for venue in ["Home", "Away", "All venues"]:
                p.select_option("#vn", venue)
                assert int(p.locator(".xcard strong").first.inner_text()) == p.evaluate(
                    "points(byYear(year,venue))"
                )
        with p.expect_download() as dl:
            p.click("#csvx")
        assert len(dl.value.path().read_text().splitlines()) == 39
        nav(7)
        for j in range(11):
            p.select_option(".choose select", index=j)
            for k in range(3):
                p.locator(".stage .mode button").nth(k).click()
            assert p.locator("#pitch svg").count()
        for k in range(4):
            p.locator("#stats .mode button").nth(k).click()
        p.select_option("#sideChoice", index=1)
        p.select_option("#outChoice", index=1)
        with p.expect_download() as dl:
            p.click(".shotexport")
        assert dl.value.path().stat().st_size > 75
        nav(0)
        p.fill("#search", "xxxxxy")
        assert p.is_disabled("#csv")
        p.fill("#search", "Madrid")
        p.select_option("#location", "Home")
        p.select_option("#season", index=0)
        nav(5)
        p.select_option("#split", "validation")
        nav(4)
        p.select_option("#venue", "Away")
        for v in ["Home", "Away"]:
            p.select_option("#venue", v)
            for j in range(19):
                p.select_option("#opponent", index=j)
                assert p.locator(".xbox .xrail").count() == 3
        nav(9)
        p.select_option("#asof", "2026-05-24")
        p.wait_for_selector("#results .xcard")
        assert p.locator("#results strong").first.inner_text() == "94.0"
        p.select_option("#asof", "2026-04-30")
        p.click('[data-preset="1"]')
        p.select_option("#force", "2")
        p.click("#simform button")
        p.wait_for_selector("#results .xcard")
        nav(10)
        p.fill("#fee", "100")
        p.click("#budgetForm button")
        assert p.locator("#money strong").first.inner_text() == "-20.0"
        nav(13)
        p.fill("#minimum", "317")
        assert p.locator("#profiles table").count() == 0
        p.click("#theme")
        assert not p.evaluate("document.body.classList.contains('dark')")
        p.click("#language")
        p.wait_for_function("document.documentElement.lang!=='" + lang + "'")
        p.click("#download")
        for link in p.locator("#exports a").all():
            res = p.request.get(url.removesuffix("review.html") + link.get_attribute("href"))
            assert res.ok and len(res.body()) > 100
        p.keyboard.press("Escape")
        print(lang, "filters + switching + downloads PASS")
    print("errors", errors)
    assert not errors
    b.close()
