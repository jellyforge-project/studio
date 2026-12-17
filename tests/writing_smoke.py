"""Run with Python and Playwright. Set CHROME to override the browser path."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=os.getenv('CHROME'))
    p=b.new_page(viewport={'width':1440,'height':900})
    errors=[]
    p.on('pageerror',lambda e: errors.append(str(e)))
    p.goto((Path(__file__).resolve().parents[1]/'docs/studio.html').as_uri())
    p.wait_for_timeout(500)
    E=p.evaluate
    p.set_default_timeout(2000)
    def setdoc(text):
     E("""v=>{document.querySelectorAll('dialog[open]').forEach(x=>x.close());$('source').value=v;$('source').dispatchEvent(new Event('input',{bubbles:true}));render()}""",text)
     p.wait_for_timeout(350)
    def source():return E("$('source').value")
    setdoc('# First\n\n## 1.2 Next\n\nText **bold**.\n\n- [ ] task\n\n# Second\n\nGo')
    p.click('#visualToggleRC')
    print('runs',p.locator('.jf-run').all_text_contents())
    r=p.locator('strong .jf-run').first
    r.click();p.keyboard.press('End');p.keyboard.type('er');p.keyboard.press('Tab');p.wait_for_timeout(120)
    print('edit',source())
    assert '**bolder**' in source()
    p.click('#visualToggleRC')
    setdoc('1. First\n2. Second')
    ed=p.locator('#source')
    ed.focus();ed.evaluate('(e)=>e.setSelectionRange(8,8)');p.keyboard.press('Enter')
    print('number',repr(source()))
    assert source()=='1. First\n2. \n3. Second'
    ed.evaluate('(e)=>e.setSelectionRange(3,8)');p.keyboard.press('Control+b');print('bold',repr(source()))
    setdoc('# One\n\n## Nested\n\nFoo\n\n# Two\n\nBar')
    E("outline42.open=true")
    p.wait_for_timeout(100)
    p.locator('.outline-item42').first.press('Alt+ArrowDown')
    print('move',repr(source()))
    setdoc('{{widths 25,75}}\n| A | B |\n|---|---|\n| Hello | Test |\n\n{ink:#ff0000}Red{/ink}\n\n> [!NOTE] Good\n> Yes')
    print('table',E("""()=>[document.querySelector('#preview th')?.style.width,document.querySelector('#preview .callout-title')?.textContent,document.querySelector('#preview .sheet:not(.toc-sheet) .sheet-body').innerText]"""))
    setdoc('- [ ] First\n- [x] Second')
    cb=p.locator('#preview input[type=checkbox]').first
    print('checkbox',cb.is_enabled(),cb.evaluate('(e)=>getComputedStyle(e.closest("li")).listStyleType'))
    cb.click();p.wait_for_timeout(420);print(source())
    setdoc('| A | B |\n|---|---|\n| Hello | Test |')
    bb=p.locator('#preview th').first.bounding_box();x=bb['x']+bb['width']-3;y=bb['y']+7
    p.mouse.move(x,y);p.mouse.down();p.mouse.move(x-70,y,steps=4);p.mouse.up();p.wait_for_timeout(400);print(source()[:25])
    print(E("""()=>[document.querySelector('aside').getBoundingClientRect().top,$('source').clientHeight]"""))
    assert source().startswith('{{widths ')
    assert not errors,errors
    b.close()
