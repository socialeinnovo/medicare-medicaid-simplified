"""Regenerate the images in preview/ and click through the whole flow.
Run from the project root:

    python3 tools/screenshot.py

Needs Python with playwright and a local Google Chrome. Fails if the page
logs a JavaScript error or a step does not behave as expected.
"""
import pathlib
import sys
from playwright.sync_api import sync_playwright

root = pathlib.Path(__file__).resolve().parent.parent
url = (root / "index.html").as_uri()
out = root / "preview"
out.mkdir(exist_ok=True)
errors = []


def shot(page, name, top=True, full=False):
    if top:
        page.evaluate("window.scrollTo(0, 0)")
    page.wait_for_timeout(1000)
    page.screenshot(path=str(out / name), type="jpeg", quality=72 if full else 80, full_page=full)


def watch(page):
    page.on("pageerror", lambda e: errors.append(str(e)))


with sync_playwright() as p:
    browser = p.chromium.launch(channel="chrome")

    page = browser.new_page(viewport={"width": 1280, "height": 1100})
    watch(page)
    page.goto(url)
    page.wait_for_timeout(1500)

    # step 1: what do you have
    page.click("text=Next: select your plans")              # nothing checked: error
    assert page.locator(".error").count() == 1
    page.click(".option >> text=Medicare")
    page.click(".option >> text=Medicaid")
    shot(page, "1-what-you-have.jpg")

    # step 2: select your plans (both checked: three offered, combined plan pre-checked)
    page.click("text=Next: select your plans")
    assert page.locator(".option").count() == 3
    shot(page, "2-select-plans.jpg")

    # step 3: what do you need care for
    page.click("text=Next: what you need")
    page.click(".setup-actions >> text=Next")               # nothing picked: error
    assert page.locator(".error").count() == 1
    page.click('.spot[data-area="eyes"]')                    # tap the picture
    assert page.locator('.area input[data-area="eyes"]').is_checked()
    page.check('.area input[data-area="back"]')              # or use the list
    assert page.locator('.spot.on').count() == 2
    shot(page, "3-what-you-need.jpg", full=True)

    page.click(".setup-actions >> text=Next")
    assert page.locator(".service-area").count() == 2
    shot(page, "4-pick-a-service.jpg")

    # step 4: the answer
    page.click("text=Cataract surgery")
    assert "cataract" in page.inner_text("#answer h2").lower()
    assert page.locator(".sheet mark").count() == 1
    shot(page, "5-answer-english.jpg")

    # type instead of tapping
    page.click("text=Pick another need")
    page.fill("#need-q", "I need cataract surgery, is that covered?")
    page.press("#need-q", "Enter")
    assert "cataract" in page.inner_text("#answer h2").lower()

    # a need with no body part
    page.click("text=Pick another need")
    page.click(".quick >> text=A ride to an appointment")
    assert "ride" in page.inner_text("#answer h2").lower()

    # something the documents do not answer
    page.click("text=Pick another need")
    page.fill("#need-q", "acupuncture")
    page.click(".setup-actions >> text=Next")
    assert "do not answer" in page.inner_text("#answer")

    # Spanish
    page.click("text=Español")
    page.click("text=Elegir otra necesidad")
    shot(page, "6-what-you-need-spanish.jpg", full=True)
    page.click('.spot[data-area="mouth"]')
    page.click(".setup-actions >> text=Siguiente")
    page.click("text=Examen y limpieza")
    assert page.locator(".sheet mark").count() == 1
    shot(page, "7-answer-spanish.jpg")

    # two plans at once: Medicare plan plus Medicaid plan
    page.click("text=English")
    page.click("text=Change")
    page.click("text=Next: select your plans")
    page.click(".option >> text=Demo Health Dual Plus")     # uncheck
    page.click(".option >> text=Demo Health Advantage")
    page.click(".option >> text=Demo State Health Plan")
    page.click("text=Next: what you need")
    page.click(".quick >> text=A ride to an appointment")
    assert page.locator(".plan-answer").count() == 2
    shot(page, "8-two-plans.jpg", full=True)

    # every topic renders for every plan without an error
    for label in page.locator("#topics button").all_inner_texts():
        page.click("#topics >> text=" + label)
        assert page.locator(".plan-answer").count() == 2, label

    # Medicare only and Medicaid only each offer one plan
    for card, plan in (("Medicare", "Demo Health Advantage"), ("Medicaid", "Demo State Health Plan")):
        solo = browser.new_page(viewport={"width": 1280, "height": 900})
        watch(solo)
        solo.goto(url)
        solo.click(".option >> text=" + card)
        solo.click("text=Next: select your plans")
        assert solo.locator(".option").count() == 1
        solo.click("text=Next: what you need")
        solo.click('.spot[data-area="ears"] ellipse >> nth=0')
        solo.click(".setup-actions >> text=Next")
        solo.click("text=Hearing aids")
        assert plan in solo.inner_text("#summary")
        assert solo.locator(".plan-answer").count() == 1
        solo.close()

    phone = browser.new_page(viewport={"width": 390, "height": 844}, device_scale_factor=2)
    watch(phone)
    phone.goto(url)
    phone.wait_for_timeout(900)
    phone.click(".option >> text=Medicare")
    shot(phone, "phone-1-what-you-have.jpg")
    phone.click("text=Next: select your plans")
    phone.click("text=Next: what you need")
    phone.check('.area input[data-area="eyes"]')
    shot(phone, "phone-3-what-you-need.jpg", full=True)
    phone.click(".setup-actions >> text=Next")
    phone.click("text=Glasses or contact lenses")
    phone.wait_for_timeout(1200)
    shot(phone, "phone-4-answer.jpg", top=False)

    browser.close()

if errors:
    print("PAGE ERRORS:", errors)
    sys.exit(1)
print("flow ok, wrote", sorted(f.name for f in out.iterdir()))
