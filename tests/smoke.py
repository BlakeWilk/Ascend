"""Ascend smoke test.

Serve the folder first (python -m http.server 8000), then run: python tests/smoke.py [url]
Checks the welcome screen, then (with ?nointro) sets up a player, completes a quest, opens every tab and settings section, plays an
effects preview, reloads, and fails on any script error.
"""
import sys
from playwright.sync_api import sync_playwright

BASE = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:8000/'
URL = BASE + ('&' if '?' in BASE else '?') + 'nointro'
FX = "(()=>{const h=document.querySelector('#fxhost');if(h){const o=h.shadowRoot.getElementById('ov');if(o.classList.contains('on'))o.click()}})()"


def clear(pg, secs=6):
    """Dismiss notices and sheets and tap through moments, like a player would."""
    for _ in range(int(secs / 0.3)):
        if pg.is_visible('#sheet'):
            pg.click('#sheet [data-a=shx]')
        if pg.is_visible('#modal'):
            pg.click('#mact .btn:last-child')
        pg.evaluate(FX)
        pg.wait_for_timeout(300)


def main():
    errors = []
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path='/usr/bin/google-chrome')
        page = browser.new_page(viewport={'width': 390, 'height': 844})
        page.on('pageerror', lambda e: errors.append(str(e)))

        # First launch shows the welcome; Skip intro and Begin lead to the class picker.
        page.goto(BASE)
        page.wait_for_timeout(1500)
        page.click('#obSkipW')
        page.click('#obBegin')
        page.wait_for_timeout(600)
        welcome_ok = page.is_visible('#obPick')
        page.evaluate('localStorage.clear()')

        page.goto(URL)
        page.wait_for_timeout(1500)

        page.fill('#setupF [name=name]', 'Tester')
        page.fill('#setupF [name=bench]', '185')
        page.click('#sBtn')
        clear(page, 10)

        page.locator('#dlist .qrb').first.click()
        page.wait_for_timeout(400)
        if page.is_visible('#sheet'):  # count quests open a logging sheet
            page.click('#sheet [data-a=shx]')
        clear(page, 4)

        for tab in ['today', 'gates', 'dungeons', 'player', 'shop']:
            page.click('.tabs [data-id=%s]' % tab)
            page.wait_for_timeout(300)
        page.click('.tabs [data-id=player]')
        for sub in ['classes', 'charts', 'skills', 'collection', 'stats', 'record', 'party']:
            page.click('.psub [data-id=%s]' % sub)
            page.wait_for_timeout(300)

        page.click('.tabs [data-id=settings]')
        for sec in ['s-prof', 's-rem', 's-q', 's-disp', 's-fx', 's-data', 's-help']:
            page.click('[data-a=ss][data-id=%s]' % sec)
            page.wait_for_timeout(250)
        page.click('[data-a=ss][data-id=s-fx]')
        page.click('[data-a=fxprev][data-id=level]')
        page.wait_for_timeout(2500)
        clear(page, 2)

        page.reload()
        page.wait_for_timeout(1500)
        clear(page, 3)
        name = page.evaluate("JSON.parse(localStorage.getItem('ascend-v2')).name")
        browser.close()

    ok = not errors and name == 'Tester' and welcome_ok
    print('PASS' if ok else 'FAIL')
    for e in errors:
        print('  error:', e)
    if not welcome_ok:
        print('  the welcome screen did not lead to the class picker')
    if name != 'Tester':
        print('  progress did not survive a reload')
    sys.exit(0 if ok else 1)


if __name__ == '__main__':
    main()
