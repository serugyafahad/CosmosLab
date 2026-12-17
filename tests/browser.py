from pathlib import Path
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    browser=p.chromium.launch(args=['--enable-unsafe-swiftshader','--use-angle=swiftshader'])
    page=browser.new_page(viewport={'width':960,'height':600},offline=True,reduced_motion='reduce')
    errors=[]
    page.on('pageerror',lambda error: errors.append(str(error)))
    page.on('request',lambda r: errors.append(r.url) if r.url.startswith('http') else None)
    page.goto(Path('index.html').resolve().as_uri())
    page.wait_for_function("gpu && gpu.count>0 && document.getElementById('name').textContent==='Milky Way'")
    page.click('[data-pane=settings]')
    page.select_option('#quality',label='Low')
    page.wait_for_function('gpu.count===22000')
    page.wait_for_timeout(3500)
    print('Software renderer',page.inner_text('#stats'))
    assert page.evaluate('gpu.gl.getError()===0')
    page.click('#search')
    page.fill('#query','Earth')
    page.press('#query','Enter')
    page.wait_for_function("object.name==='Earth'&&gpu.count===12000")
    page.click('#pause')
    page.keyboard.down('w')
    page.wait_for_function("mode==='Flight'")
    page.keyboard.up('w')
    page.set_viewport_size({'width':375,'height':680})
    page.click('[data-pane=science]')
    for i in range(11):
        page.select_option('#experiment',str(i))
        assert 'NaN' not in page.inner_text('#answer')
    assert page.evaluate("['nav','footer','#science'].every(s=>{const r=document.querySelector(s).getBoundingClientRect();return r.x>=0&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1})")
    page.click('#hole')
    page.frame_locator('iframe').locator('#veil.done').wait_for(state='attached',timeout=150000)
    page.click('#back')
    assert page.locator('iframe').count()==0
    assert page.evaluate('gpu.gl.getError()===0 && document.querySelector("#error").hidden')
    assert not errors,errors
    browser.close()
