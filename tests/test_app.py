"""Runs before every publish. If any check fails, the update is not published."""
import functools, http.server, pathlib, threading
from playwright.sync_api import sync_playwright

ROOT = str(pathlib.Path(__file__).resolve().parent.parent)
Handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=ROOT)
Handler.log_message = lambda *a: None
server = http.server.ThreadingHTTPServer(("127.0.0.1", 8765), Handler)
threading.Thread(target=server.serve_forever, daemon=True).start()

with sync_playwright() as p:
    browser = p.chromium.launch()
    page = browser.new_context(viewport={"width": 390, "height": 844}, service_workers="block").new_page()
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto("http://127.0.0.1:8765/")
    for amount in ("5", "6", "7"):
        page.fill("#amt", amount)
        page.click("#add")
    page.reload()
    page.click("#ltog")
    assert page.locator("#list .it").count() == 3, "records were not saved"
    for answer in ("#icyes", "#icno", "#icyes"):
        page.click("#list [data-d] >> nth=0")
        page.click(answer, timeout=3000)
    assert page.locator("#list .it").count() == 1, "delete is broken"
    page.click('#etab [data-m="p"]')
    page.fill("#pamt", "100")
    page.click("#padd")
    assert page.locator("#plist .it").count() == 1, "monthly add is broken"
    page.click("#rptog")
    with page.expect_download():
        page.click("#xpdf")
    with page.expect_download():
        page.click("#xxl")
    page.reload()  # takes a good snapshot
    page.evaluate("""() => { const set = Storage.prototype.setItem; set.call(localStorage, KEY, '{broken');
        Storage.prototype.setItem = () => {}; }""")  # stop the app from re-saving while leaving
    page.reload()
    page.click("#ltog")
    assert page.locator("#list .it").count() == 1, "damaged data was not restored"
    other = page.context.new_page()
    other.goto("http://127.0.0.1:8765/")
    other.evaluate("() => { S.entries = []; S.ver = 0; flushSave(true); }")
    assert page.evaluate("() => JSON.parse(localStorage.getItem(KEY)).entries.length") == 1, "old window erased data"
    page.evaluate("() => { S.entries[0].note = 'Charger'; S.entries[0].origNote = 'شاحن'; log('t'); }")
    text = page.evaluate("() => mk()")
    page.click("#htog")
    page.click("#rs")
    page.fill("#bt", text)
    page.click("#bgo")
    page.click("#icyes")
    assert page.evaluate("() => S.entries[0].origNote") == "شاحن", "backup loses the original note"
    page.click("#hbtn")
    assert page.locator("#help .hrow").count() > 15, "guide is broken"
    page.click("#help .hhead button")
    for button, body in (("#ttog", "#tsec"), ("#ctog", "#csec"), ("#yrtog", "#yrsec"), ("#stog", "#sbody")):
        assert not page.is_visible(body), body + " should start closed"
        page.click(button)
        assert page.is_visible(body), body + " does not open"
        page.click(button)
        assert not page.is_visible(body), body + " does not close"
    # leaving edit mode must not keep the old date or the carry-in mode
    today = page.input_value("#date")
    page.evaluate("() => { EDIT = 'x'; setSign(0); $('date').value = '2020-01-01'; resetForm(); }")
    assert page.input_value("#date") == today and page.evaluate("() => sign") == -1, "edit mode leaks"
    # data saved by the previous version is carried over and kept
    old = browser.new_context(service_workers="block").new_page()
    old.add_init_script("""if (!sessionStorage.x) { sessionStorage.x = 1; localStorage.setItem('budget_tracker_v1',
        JSON.stringify({entries: [{id: '1', date: '2026-12-01', amount: -4}]})); }""")
    old.goto("http://127.0.0.1:8765/")
    assert old.evaluate("() => S.entries.length") == 1, "old data was not carried over"
    assert old.evaluate("() => localStorage.getItem('budget_tracker_v1') !== null"), "old data removed"
    page.click("#yrtog")
    assert page.locator("#yrmonths .yr-mrow").count() == 12, "annual report must show 12 months"
    page.click('#yrseg [data-yt="p"]')
    page.click('#yrseg [data-yt="a"]')
    with page.expect_download():
        page.click("#yrpdf")
    with page.expect_download():
        page.click("#yrxl")
    page.click("#yrtog")
    assert not errors, errors
    browser.close()
server.shutdown()
print("All checks passed")
