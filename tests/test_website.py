"""Run from the project root. Requires Playwright and local axe-core."""
import sys, json, hashlib, collections, threading, http.server, subprocess, traceback, re
from pathlib import Path
root=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(root/'.qa'))
from playwright.sync_api import sync_playwright
files=sorted(root.glob('*.html'))
def data(n):return json.loads((root/'assets/data'/f'{n}.json').read_text(encoding='utf8'))
def integrity():
 assert len(files)==14
 for n,count in zip('jewellery variants gemstones collections bridal-packages gift-sets gallery staff testimonials'.split(),[120,360,15,12,12,15,24,6,12]):
  a=data(n);assert len(a)==len(set(x['id'] for x in a))==count
 ps={p['id']:p for p in data('jewellery')}
 assert list(collections.Counter(p['category'] for p in ps.values()).values())==[20]*6
 for p in ps.values():
  assert abs(p['gross']-p['non']-p['net'])<1e-6 and p['collection'] in [c['name'] for c in data('collections')]
  assert set(p['gems'])<={g['name'] for g in data('gemstones')}
 for v in data('variants'):
  p=ps[v['product']]
  assert all(v[k] in p[k+'s'] for k in ('metal','size','gem'))
 for x in data('gift-sets')+data('bridal-packages'):assert set(x['items'])<=ps.keys()
 imgs=list((root/'assets/images').glob('*.webp'))
 assert len({hashlib.sha256(f.read_bytes()).digest() for f in imgs})==265
 for p in list(ps.values())+data('gallery'):
  for k in ('photo','detail'):
   if k in p:assert (root/'assets/images'/(p[k]+'.webp')).exists()
 for f in (root/'assets/js').glob('*.js'):
  subprocess.run(['node','--check',str(f)],check=True)
  assert not re.search(r'BEGIN PRIVATE KEY|sk-[A-Za-z0-9]{24}',f.read_text(encoding='utf8'))
class Server(http.server.SimpleHTTPRequestHandler):
 protocol_version="HTTP/1.1"
 def log_message(self,*a):pass
 def translate_path(self,path):
  return str(root.parent/Path(super().translate_path(path)).relative_to(Path.cwd()))
http.server.ThreadingHTTPServer.request_queue_size=128
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),Server)
threading.Thread(target=server.serve_forever,daemon=True).start()
url=f'http://127.0.0.1:{server.server_port}/{root.name}/'
failed=[];passed=[];skipped=[]
def run(name,fn):
 try:fn();passed.append(name);print('PASS',name,flush=True)
 except Exception:
  failed.append(name);traceback.print_exc(limit=3);print('FAIL',name,flush=True)
run('integrity',integrity)
def go(name):
 p.goto(url+name+'.html',wait_until='domcontentloaded')
 p.wait_for_selector('footer a',state='attached')
 p.wait_for_function("document.querySelector('main').innerText.length>25")
def matrix():
 issues=[];axe=[]
 for f in files:
  go(f.stem)
  for w in (320,375,425,768,1024,1440,1920):
   p.set_viewport_size(dict(width=w,height=880))
   if ev("document.documentElement.scrollWidth>innerWidth"):issues.append((f.name,w))
   if w==1440 and f.stem=='index':p.screenshot(path=str(root/'.qa'/f'{channel}.jpg'))
  assert ev("[...document.links].every(a=>a.href.startsWith(location.origin+'/SaurabhJewels/')&&"+json.dumps([x.name for x in files])+".includes(a.pathname.split('/').pop()))")
  p.add_script_tag(path=str(root/'.qa/node_modules/axe-core/axe.min.js'))
  bad=ev("async()=> (await axe.run()).violations.map(v=>[v.id,v.nodes[0].target])")
  if bad:axe.append((f.name,bad))
 print('98 layouts',issues,'axe',axe,flush=True)
 assert not issues and not axe
def boundaries():
 go('price-estimator')
 assert ev("""()=>{let x={...values($('#calc')),gross:0,non:0,making:0}
 if(price(x,defaults).total!==0)return false
 for(let [metal,rate] of Object.entries({'Yellow gold 22K':696667,'Platinum 950':327750,'Pure gold 24K':760000})){
 if(weight({...x,gross:1,metal},defaults).metalCost!==rate)return false}
 for(let opts of [{recovery:101,deduction:0},{recovery:90,deduction:1}]){
 try{exchange({...x,...opts},defaults);return false}catch{}}
 return true}""")
 go('appointment')
 p.fill('[name=date]','2001-01-01');p.fill('[name=time]','19:01')
 assert ev("!$('[name=date]').checkValidity()&&!$('[name=time]').checkValidity()")
 go('custom-design')
 assert ev("""()=>{let a=$('#scheme').innerHTML;$('[name=shape]').value='Round';$('form').oninput();return a!==$('#scheme').innerHTML}""")
 go('collections')
 assert ev("""()=>products.every(p=>p.gross>=p.non&&quote(p).total>=0)&&packages.every(s=>quote(s).total<quote(s).subtotal)""")
 for i in range(6):
  name=ev('pages['+str(i+3)+']')
  go(name)
  assert ev("$('#results').innerText.startsWith('20 designs')&&[...document.querySelectorAll('#results article .heart')].every(el=>find(el.dataset.id).category===$('h1').textContent)")
def prices():
 go('price-estimator')
 assert ev("""()=>{let x={metal:'Yellow gold 18K',gross:12,non:2,gemRate:200,basis:'Per carat',ct:2,qty:3,method:'Percent',making:10,discount:100,engraving:100,packaging:50}
 let y=price(x,defaults)
 return [y.net,y.metalCost,y.gemCost,y.labour,y.tax,y.total,price({...x,basis:'Per stone'},defaults).gemCost,price({...x,method:'Per gram'},defaults).labour,price({...x,method:'Fixed'},defaults).labour,weight({...x,metal:'Silver 925'},defaults).metalCost,round(1,2),exchange({...x,recovery:90,deduction:50},defaults).total]}""")==[10,5700000,40000,570000,189450,6504450,60000,10000,1000,101750,1,5125000]
 assert ev("""()=>[{non:11},{gross:-1},{discount:900000},{making:'NaN'}].every(o=>{try{price({...values($('#calc')),...o},defaults);return false}catch{return true}})""")
 click('[data-act=credit]');assert ev('credit>0')
 click('[data-act=scenario]');assert p.locator('#scenarios section').count()==1
 click('#result a');p.wait_for_selector('#estimate');assert 'exchange' in p.input_value('#estimate')
def catalog():
 go('collections')
 assert ev("""()=>{let f=$('form');for(let k of ['q','category','type','purity','gem','style','occasion','sizes','min','max','low','high']){
 f.reset();let el=f.elements[k];el.value=el.options?el.options[1].value:k==='q'?'Aara':k==='min'?'100000':k==='low'?'15':'1';f.oninput();if($('#results').innerText.startsWith('120 designs'))return false}return true}""")
 click('[data-act=clear]');click('[data-act=paginate]');assert 'page=2' in p.url
 p.select_option('[name=sort]',label='Price ↑')
 assert ev("()=>{let a=[...document.querySelectorAll('#results article .heart')].map(b=>quote(find(b.dataset.id)).total);return a.every((v,i)=>!i||v>=a[i-1])}")
 click('#results [data-act=details]');assert ev('dlg.open');p.keyboard.press('Escape')
 ev("()=>{for(let i=0;i<4;i++){document.querySelectorAll('#results article [data-act=compare]')[i].click();dlg.close()}}")
 assert ev('compare.length')==3
 p.goto(url+'rings.html?page=-7&gem=bad');p.wait_for_selector('#results');assert '20 designs' in p.inner_text('#results')
 p.fill('[name=q]','<img onerror=bad>');assert 'No matches' in p.inner_text('#results')
def designs():
 go('custom-design')
 assert ev("()=>['metal','gem','size'].every(k=>!validConfig({...values($('form')),product:'SJ001',[k]:'fake'}))")
 p.select_option('[name=shape]','Round');p.fill('[name=text]','abc');click('[data-act=save]')
 p.reload();p.wait_for_selector('[data-act=restore]');click('[data-act=restore]')
 assert ev("quote(find(saved[0].id)).engraving===50000")
 assert '53.41' in p.inner_text('#fit')
 p.select_option('[name=measure]',index=5);p.fill('[name=length]','18');assert '45.72' in p.inner_text('#fit')
 p.fill('[name=length]','0');assert 'positive' in p.inner_text('#fit')
 click('[data-act=send]');p.keyboard.press('Escape');go('appointment');assert 'abc' in p.input_value('#configuration')
def basket_checks():
 go('index')
 assert ev("""()=>{let x=packages[0],v=quote(x);return v.total+v.discount===v.subtotal && v.discount===Math.round(v.subtotal*.04)&&!fits({SJ001:2,B0:1})}""")
 other=p.context.new_page();other.goto(url);other.wait_for_selector('footer a')
 before=ev('quote(packages[0]).total')
 other.evaluate("localStorage.setItem('sj.rates',JSON.stringify({...defaults,gold:8000}))")
 p.wait_for_function('rates.gold===8000')
 assert before!=ev('quote(packages[0]).total')
 other.evaluate("localStorage.setItem('sj.basket',JSON.stringify({SJ002:1,SJ003:-1}))")
 p.wait_for_function('basket.SJ002===1&&!basket.SJ003')
 other.close()
 ev("()=>{localStorage.setItem('sj.saved','[null,{}]');localStorage.setItem('sj.basket','broken')}")
 go('index');assert ev('!saved.length&&!Object.keys(basket).length')
def finder_checks():
 go('jewellery-finder')
 assert ev("""()=>{let x={budget:'50000',category:'Rings',type:'Yellow gold'},a=rank(x);return !rank({budget:'0'}).length&&a.length>0&&a.every(({p})=>p.type===x.type&&p.category===x.category&&quote(p).total<=5000000)&&JSON.stringify(a)===JSON.stringify(rank(x))}""")
def gallery_checks():
 go('gallery');p.select_option('select',index=1);assert p.locator('.masonry button').count()==4
 click('.masonry button');p.keyboard.press('ArrowRight');assert ev("active==='L1'")
 click('[data-act=zoom]');assert ev("!!dlg.querySelector('.zoom')")
 ev("()=>{dlg.ontouchstart({touches:[{clientX:200}]});dlg.ontouchend({changedTouches:[{clientX:30}]})}")
 assert ev("active==='L2'");p.keyboard.press('Escape')
def enquiry():
 go('appointment');assert not ev("$('form').checkValidity()")
 for k,v in dict(customer='A & B',email='bad',mobile='123',date='2099-01-01',time='12:00').items():p.fill('[name='+k+']',v)
 assert ev("!$('[name=email]').checkValidity()&&!$('[name=mobile]').checkValidity()")
 p.fill('[name=email]','a@example.invalid');p.fill('[name=mobile]','9876543210')
 ev("()=>{ist=()=> '2099-01-01T13:00'}");click('form button');assert 'future' in p.inner_text('#draft')
 p.fill('[name=time]','14:00');click('form button');assert ev("$('#draft a').href.includes('%26')&&!JSON.stringify(localStorage).includes('9876543210')")
with sync_playwright() as pw:
 for channel,engine in [('chrome',pw.chromium),('msedge',pw.chromium),('firefox',pw.firefox),('webkit',pw.webkit)]:
  try:b=engine.launch(**({'channel':channel} if engine==pw.chromium else {}))
  except Exception as ex:print('SKIP',channel,ascii(str(ex).splitlines()[0])[:180]);skipped.append(channel);continue
  print(channel,b.version,flush=True)
  p=b.new_context().new_page();p.set_default_timeout(18000);ev=p.evaluate;click=p.click
  errors=[]
  p.on('pageerror',lambda e:errors.append(str(e)))
  p.on('console',lambda m:errors.append(m.text) if m.type=='error' else None)
  p.on('request',lambda r:errors.append(r.url) if not r.url.startswith(url) else None)
  for fn in [matrix,boundaries,prices,catalog,designs,basket_checks,finder_checks,gallery_checks,enquiry]:run(channel+' '+fn.__name__,fn)
  def check_errors():assert not errors,errors[:5]
  run(channel+' console/network',check_errors)
  b.close()
server.shutdown()
print('Groups passed',len(passed),'failed',failed,'browser skips',skipped)
sys.exit(bool(failed or not set(passed)-{'integrity'}))
