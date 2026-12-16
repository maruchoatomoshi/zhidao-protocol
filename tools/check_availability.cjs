// Run with tools.preview_v4_cases on loopback, OS 1.9 built in static/app.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME});
 const root='http://127.0.0.1:8897', errors=[];
 const page=async(width)=>{
   const p=await b.newPage({viewport:{width,height:740},reducedMotion:'reduce'});
   p.on('pageerror',e=>errors.push(e.message));
   p.setDefaultTimeout(5500);
   return p;
 };
 try {
   const p=await page(1280);
   await p.goto(root+'/architect/');
   await p.fill('#usernameInput','case.operator');
   await p.fill('#passwordInput','preview-only-passphrase');
   await p.click('#loginButton');
   await p.click('.side-nav [data-view=season]');
   await p.click('#accessPanel summary');
   await p.waitForSelector('#accessFields:enabled');
   await p.uncheck('#cases-on');
   await p.uncheck('#rating-on');
   await p.check('#night-on');
   await p.check('#shop-timed');
   await p.fill('#shop-start','19:00');
   await p.fill('#shop-end','03:00');
   for(const width of [1280,390,320]){
     await p.setViewportSize({width,height:720});
     assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'overflow '+width);
     if(process.env.SHOTS)await p.locator('#accessPanel').screenshot({path:process.env.SHOTS+'/hours'+width+'.png'});
   }
   await p.click('#saveAccess');
   await p.waitForSelector('#accessFields:enabled #cases-on:not(:checked)');
   await p.reload();
   await p.click('.mobile-nav [data-view=season]');
   await p.click('#accessPanel summary');
   await p.waitForSelector('#accessFields:enabled');
   assert(!await p.isChecked('#cases-on'));
   assert.equal(await p.inputValue('#shop-end'),'03:00');
   const q=await page(390);
   await q.goto(root+'/app/os-1.9/');
   await q.fill('[name=username]','case.student');
   await q.fill('[name=password]','preview-only-passphrase');
   await q.click('#local19 button');
   await q.click('#pilot');
   await q.waitForSelector('#wallet19');
   assert.equal(await q.innerText('#scans19'),'7');
   await q.goto(root+'/app/');
   await q.waitForSelector('[data-target=cases][data-closed-reason]');
   await q.click('[data-target=cases]');
   assert(await q.isVisible('[data-screen=schedule]'));
   await q.click('[data-target=rating]');
   await q.waitForSelector('#diaryMine .diary-label');
   assert(await q.isVisible('[data-tab-panel="rating:diary"]'));
   assert.deepEqual(errors,[]);
   console.log('Availability UI passed');
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
