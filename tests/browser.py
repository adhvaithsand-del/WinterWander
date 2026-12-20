"""Optional browser smoke tests. Start WinterWander before running this script."""
import os
import shutil
from playwright.sync_api import expect, sync_playwright

base=os.environ.get('APP_URL','http://localhost:3000')

def check(browser,width,height):
    errors=[]
    page=browser.new_page(viewport=dict(width=width,height=height))
    page.set_default_timeout(4500)
    page.on('pageerror',lambda err:errors.append(str(err)))
    page.goto(base)
    def click(label):
        page.get_by_text(label,exact=True).first.click()
    def button(label):
        return page.get_by_role('button',name=label,exact=True).first
    def verify():
        assert page.evaluate('document.documentElement.scrollWidth <= window.innerWidth')
        assert not errors,errors
    def snap(name):
        verify()
        if 'CAPTURES' in os.environ:
            page.wait_for_timeout(400)
            page.screenshot(path=os.environ['CAPTURES']+'/'+str(width)+name+'.jpg',quality=93)
    def close():
        page.keyboard.press('Escape')
    def leader(name):
        expect(page.locator('.result h3').first).to_have_text(name)
    def send(q):
        page.get_by_label('Ask TripMate').fill(q)
        button('Send').click()
    snap('home')
    button('Next slide').click()
    expect(page.locator('.place-link')).to_have_text('Udaipur, Rajasthan')
    button('Save Gulmarg').click()
    page.get_by_label('Saved destinations').first.click()
    expect(page.locator('.card h3')).to_have_text('Gulmarg')
    button('Unsave Gulmarg').click()
    click('Explore destinations')
    click('Snow')
    expect(page.locator('.destination')).to_have_count(4)
    page.locator('header .brand').click()
    click('Plan a trip')
    page.get_by_label('Trip name').fill('Holiday with friends')
    page.get_by_label('Leaving from').select_option('Mumbai')
    button('More Days').click()
    button('More Travellers').click()
    snap('form')
    page.locator('.modes button').last.click()
    click('Set preferences')
    button('Beach 5 of 5').click()
    click('With kids')
    snap('prefs')
    click('Find matches')
    expect(page.locator('.banner h2')).to_have_text('Holiday with friends')
    expect(page.locator('.banner')).to_contain_text('4 travellers')
    expect(page.locator('.conflict')).to_contain_text('One shared profile')
    page.locator('header .brand').click()
    click('Try demo trip')
    leader('Rishikesh')
    expect(page.locator('.conflict .bar')).to_have_count(5)
    snap('results')
    click('Edit trip')
    click('Set preferences')
    click('Next traveller')
    expect(page.get_by_label('Name',exact=True)).to_have_value('Ananya')
    close()
    page.locator('.float').click()
    send("Dad doesn't want temperatures below 10°C.")
    leader('Udaipur')
    snap('assistant')
    click('Undo change')
    leader('Rishikesh')
    click('No temperatures below 10°C')
    leader('Udaipur')
    click('View rankings')
    click('View match')
    expect(page.locator('dialog')).to_contain_text('91 historical days')
    snap('breakdown')
    click('Choose Udaipur')
    expect(page.locator('.itinerary p')).to_have_count(4)
    snap('itinerary')
    close()
    page.reload()
    expect(page.locator('.chosen')).to_contain_text('Udaipur')
    button('Share trip').click()
    click('Create link')
    link=page.get_by_label('Trip link').input_value()
    guest=browser.new_page()
    guest.goto(link)
    expect(guest.locator('.chosen')).to_contain_text('Udaipur')
    guest.close()
    close()
    if width<=930:button('Open navigation').click()
    page.get_by_role('link',name='My trips').click()
    expect(page.locator('.trip-list article')).to_have_count(2)
    button('Delete Family winter break').click()
    click('Delete trip')
    expect(page.locator('.trip-list article')).to_have_count(1)
    verify()
    page.close()
    print('Passed',width,height,flush=True)

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=shutil.which("chromium"))
    for width,height in [(1440,900),(390,844),(320,640),(1024,768)]:
        check(browser,width,height)
    browser.close()
