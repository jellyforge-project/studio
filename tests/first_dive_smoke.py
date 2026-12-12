from playwright.sync_api import sync_playwright
with sync_playwright() as p:
 b=p.chromium.launch(); page=b.new_page(viewport={'width':1280,'height':800}); page.on('pageerror',lambda e: print('PAGE ERROR',e)); page.goto('http://localhost:8765/docs/studio.html'); page.locator('.jf-tour[open]').wait_for();
 for i in range(6):
  print('studio',page.locator('.jf-tour-kicker').inner_text());page.locator('.jf-tour-next').click()
 page.reload();page.locator('#jf-tour-guide').wait_for();assert page.locator('.jf-tour[open]').count()==0;page.locator('#jf-beta-button').click();assert page.locator('.jf-beta[open] a').count()==3;page.get_by_role('button',name='Back to Studio').click();page.locator('#jf-tour-guide').click();page.keyboard.press('Escape');
 page.goto('http://localhost:8765/docs/studio-lab.html');f=page.frame_locator('#studio');f.locator('.jf-tour[open]').wait_for();
 for i in range(4):print('lab',f.locator('.jf-tour-kicker').inner_text());f.locator('.jf-tour-next').click()
 f.locator('#jl-inner-toggle').click();n=page.frame_locator('#notebook');n.locator('.jf-tour[open]').wait_for();
 for i in range(6):print('notebook',n.locator('.jf-tour-kicker').inner_text());n.locator('.jf-tour-next').click()
 assert n.locator('#overview').is_visible();assert n.locator('#detect').is_checked();n.locator('#tab-missions').click();assert n.locator('#missions').is_visible();n.locator('#tab-achievements').click();assert n.locator('#achievements').is_visible();n.locator('#tab-passport').click();n.locator('#tab-overview').click();page.route('https://tally.so/**',lambda r:r.fulfill(status=200,body='Feedback test form'));n.locator('#jl-feedback').click();assert n.locator('#jl-feedback-dialog').is_visible();n.locator('#jl-feedback-close').click();n.locator('#jf-notebook-guide').click();n.locator('.jf-tour-actions button').first.click();print('PASS all flows');b.close()
