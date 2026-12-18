from pathlib import Path
Path("qa").mkdir(exist_ok=True)
from playwright.sync_api import sync_playwright
import os,subprocess
server=subprocess.Popen(['node','server/index.js'],env={**os.environ,'PIZZA_DB':':memory:','PORT':'3136'})
try:
 with sync_playwright() as pw:
  browser=pw.chromium.launch(channel='chrome')
  p=browser.new_page(is_mobile=True,has_touch=True,viewport={'width':320,'height':568})
  p.set_default_timeout(3500)
  p.on('pageerror',lambda e:print(e))
  p.goto('http://127.0.0.1:3136')
  p.wait_for_timeout(1100)
  assert p.evaluate("""async () => {
    const images = [...document.querySelectorAll('#pizza img, #thumbs img')]
    await Promise.all(images.map(img => img.decode()))
    return images.length === 7 && images[0].currentSrc.endsWith('0-384.webp')
      && images.slice(1).every(img => img.naturalWidth === 112)
  }""")
  for w,h in [(320,568),(360,640),(375,667),(390,844),(412,915),(430,932),(568,320),(740,360),(844,390)]:
   p.set_viewport_size(dict(width=w,height=h));p.evaluate("window.scrollTo({top:0,behavior:'instant'})");p.wait_for_timeout(260)
   assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
   assert p.locator('.controls').bounding_box()['y']+p.locator('.controls').bounding_box()['height']<=h+1
   print(w,p.evaluate("[innerWidth,document.documentElement.scrollWidth,...['#home','#pizza','.controls'].map(s=>Math.round(document.querySelector(s).getBoundingClientRect().bottom))]"))
   p.screenshot(path='qa/m'+str(w)+'.jpg')
   p.locator('#pizza').tap()
   p.wait_for_timeout(450)
   assert p.evaluate("document.querySelector('dialog').scrollWidth<=document.querySelector('dialog').clientWidth")
   print('dialog',p.evaluate("['clientWidth','scrollWidth'].map(k=>document.querySelector('dialog')[k])"))
   p.screenshot(path='qa/d'+str(w)+'.jpg')
   p.tap('dialog .round')
  client=p.context.new_cdp_session(p)
  def swipe(x,y,dx,dy):
   for n in range(11):
    client.send('Input.dispatchTouchEvent',{'type':'touchStart' if not n else 'touchMove','touchPoints':[{'x':x+dx*n/10,'y':y+dy*n/10}]})
   client.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
   p.wait_for_timeout(620)
  for w,h in [(360,640),(390,844),(844,390)]:
   p.set_viewport_size(dict(width=w,height=h))
   p.goto('http://127.0.0.1:3136');p.wait_for_timeout(850)
   box=p.locator('#pizza').bounding_box();x,y=box['x']+box['width']/2,box['y']+box['height']/2
   swipe(x,y,0,-100)
   assert p.evaluate('scrollY')==0 and 'Farmhouse' in p.locator('h1').text_content()
   swipe(x,y,100,0)
   assert p.evaluate('scrollY')==0 and 'Classic' in p.locator('h1').text_content()
   p.touchscreen.tap(x,y);p.wait_for_timeout(500)
   assert p.locator('dialog').is_visible()
   swipe(w*.7,h*.66,0,-h*.32)
   print('dialog scroll',p.evaluate("document.querySelector('dialog').scrollTop"))
   assert p.evaluate("document.querySelector('dialog').scrollTop")>0 and p.evaluate('scrollY')==0
   p.tap('dialog .round')
   swipe(18,h*.75,0,-h*.44)
   print('page scroll',p.evaluate('scrollY'))
   assert p.evaluate('scrollY')>0
   p.tap('.burger');p.tap('nav a[href="#menu"]');p.wait_for_timeout(1300)
   print('menu top',p.locator('#menu').bounding_box()['y'])
   assert 0<=p.locator('#menu').bounding_box()['y']<=95
finally:server.terminate()
