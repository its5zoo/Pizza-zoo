from playwright.sync_api import sync_playwright
import subprocess,os,time
from pathlib import Path
from PIL import Image
server=subprocess.Popen(['node','server/index.js'],env={**os.environ,'PIZZA_DB':':memory:','PORT':'3128'})
os.environ['PLAYWRIGHT_BROWSERS_PATH']=str(Path.home()/'AppData/Local/ms-playwright')
Path('qa').mkdir(exist_ok=True)
def snap(n,w=850):
 path='qa/'+n+'.jpg'
 p.screenshot(path=path,quality=90)
 im=Image.open(path);im.thumbnail((w,850));im.save(path,quality=92)
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(channel='chrome',args=['--no-sandbox'])
  p=b.new_page(reduced_motion='reduce')
  p.set_default_timeout(3000)
  p.on('pageerror',lambda e: print(e))
  p.goto('http://127.0.0.1:3128')
  p.evaluate('document.fonts.ready')
  c=lambda a:(p.locator('dialog') if p.locator('dialog[open]').count() else p).locator('[data-act="'+a+'"]').first.click()
  for w,h in [(1440,900),(1280,720),(820,1180),(768,850),(390,844),(360,700),(1024,768),(375,812)]:
   p.set_viewport_size(dict(width=w,height=h))
   p.wait_for_timeout(110)
   snap(str(w))
   for s in ['menu','build','story','specials','combos','personal']:
    p.evaluate("document.querySelector('#"+s+"').scrollIntoView()")
    p.wait_for_timeout(80);snap(str(w)+s,500)
   p.evaluate("scrollTo(0,0)")
  c('next');snap('slide');c('prev');c('slide:1');c('add:2');c('plus:0');c('edit:0');c('option:0:1');c('option:1:2');c('option:2:3');snap('detail');c('confirm');snap('cart')
  p.reload();c('cart');c('minus:0');c('browse')
  c('filter:Veg');p.fill('input[type=search]','truffle');assert p.locator('.dish').count()==1
  p.locator('#results [data-act="detail:3"]').click();c('confirm');c('remove:1');p.fill('#promo input','zoo15');p.click('#promo button');c('delivery:1');c('checkout');c('address:-1')
  for name,value in zip(['name','phone','street','city','pin'],['Test','9000000000','1 Demo Street','Kolkata','700001']):p.fill('[name='+name+']',value)
  p.click('form .pill');snap('checkout');c('order');p.wait_for_selector('#status');snap('done')
  assert '₹650' in p.locator('dialog').inner_text()
  p.reload();c('nav');c('track');p.wait_for_selector('#status');c('close');c('addresses');c('address:0');p.fill('[name=city]','Delhi');p.click('form .pill');c('delete:0');c('close')
  c('build');p.locator('dialog .line').first.click();c('confirm');c('remove:0')
  c('close');c('nav');p.click('nav a[href="#story"]');c('ingredient:1');snap('story')
  c('ingredient:2');p.click('footer a');p.emulate_media(reduced_motion='no-preference')
  for i in range(6):
   p.keyboard.press('ArrowRight');p.wait_for_timeout(900);snap('phone'+str(i))
  c('add:0');c('checkout');c('address:-1');snap('form')
  c('close');c('review');p.fill('[name=text]','Lovely crust');p.click('#feedback button');assert 'Lovely crust' in p.locator('#reviews').inner_text()
  p.emulate_media(reduced_motion='reduce')
  p.set_viewport_size(dict(width=1366,height=768))
  p.evaluate('scrollTo(0,0)')
  for i in range(6):
   c('slide:'+str(i));snap('desktop'+str(i))
  p.mouse.move(1010,370);p.mouse.down();p.mouse.move(1150,370,steps=12);p.mouse.up()
  assert 'Four' in p.locator('h1').text_content()
  p.mouse.wheel(-150,0);p.wait_for_timeout(250);assert 'Peri' in p.locator('h1').text_content()
  for t in range(12):
   c('type:'+str(t))
   p.locator('.dish').first.click()
   if t>2:assert not p.locator('[data-act="option:1:0"]').count()
   c('option:2:0');c('confirm');c('close')
  print('passed')
finally:server.terminate()

