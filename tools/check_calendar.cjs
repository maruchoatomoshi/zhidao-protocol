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
   const act=async text=>{
     await p.locator('#tripActions').getByText(text,{exact:true}).click();
     await p.click('#tripSubmit');
     await p.waitForSelector('#tripDialog',{state:'hidden'});
   };
   await act('Приостановить');
   await p.waitForSelector('#tripActions button:text-is("Возобновить")');
   await p.fill('#seasonStart','2025-01-01');
   await p.fill('#seasonEnd','2099-01-01');
   await p.click('#seasonSaveButton');
   await p.waitForSelector('#tripDays input');
   await p.click('#newActivity');
   await p.fill('#activityName','Сбор на экскурсию');
   await p.fill('#activityDay','2098-12-31');
   await p.fill('#activityPlace','Вестибюль');
   await p.selectOption('#activityGroup','1');
   await p.click('#tripSubmit');
   await p.waitForSelector('#tripEvents strong');
   await act('Возобновить');
   await p.waitForSelector('#tripActions button:text-is("Приостановить")');
   const q=await page(360);
   await q.goto(root+'/app/os-1.9/');
   await q.fill('[name=username]','case.student');
   await q.fill('[name=password]','preview-only-passphrase');
   await q.click('#local19 button');
   await q.waitForSelector('#next19');
   assert(await q.isHidden('#weather17'));
   await q.click('#next19');
   assert((await q.innerText('#agenda19')).includes('Вестибюль'));
   await p.setViewportSize({width:360,height:720});
   await p.click('#newTrip');
   await p.fill('#tripName','Летний сезон');
   await p.fill('#tripCode','summer-2027');
   await p.fill('#tripStart','2027-06-01');
   await p.fill('#tripEnd','2027-06-10');
   await p.click('#tripSubmit');
   await p.waitForSelector('#tripDays button:nth-child(10)');
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
   assert.deepEqual(errors,[]);
   console.log('Calendar browser checks passed');
 } finally {await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
