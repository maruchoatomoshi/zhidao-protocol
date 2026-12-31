// Run with tools.preview_v4_cases on loopback, temporary preview database.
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
   await p.click('#treasury summary');
   await p.waitForSelector('#ecoPerson');
   await p.selectOption('#ecoPerson',{index:1});
   await p.check('#ecoManual');
   await p.fill('#ecoStars','10');
   await p.fill('#ecoRep','3');
   await p.fill('#ecoWhy','Помощь группе');
   for(const width of [1280,390,320]){
     await p.setViewportSize({width,height:720});
     assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'overflow '+width);
   }
   p.once('dialog',d=>d.dismiss());
   await p.click('#ecoApply');
   assert.equal(await p.inputValue('#ecoStars'),'10');
   p.on('dialog',d=>d.accept());
   await p.click('#ecoApply');
   await p.waitForSelector('#ecoRows article');
   assert.match(await p.innerText('#ecoRows'),/Помощь группе/);
   await p.selectOption('#ecoKind','-1');
   await p.fill('#ecoStars','4');
   await p.fill('#ecoWhy','Проверка списания');
   await p.click('#ecoApply');
   await p.waitForSelector('#ecoRows article:nth-child(2)');
   assert.match(await p.innerText('#ecoRows article:first-child'),/-4 ★/);
   assert.deepEqual(errors,[]);
   console.log('Treasury UI passed');
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
