// Use only with a fresh local tools.preview_v4_cases fixture on port 8897.
const {chromium}=require("playwright");
const assert=require("node:assert/strict");
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME});
  const base="http://127.0.0.1:8897/app/", errors=[];
  async function login(name){
    const context=await browser.newContext({viewport:{width:390,height:800}});
    const p=await context.newPage();
    p.setDefaultTimeout(7500);
    p.on("pageerror",e=>errors.push(e.message));
    await p.goto(base+"os-1.9/");
    await p.fill("[name=username]","case."+name);
    await p.fill("[name=password]","preview-only-passphrase");
    await p.click("#local19 button");
    await p.click("#pilot");
    return p;
  }
  try{
    const p=await login("operator");
    await p.click("#staffLaunch19");
    const hub=p.frameLocator("#staff19 iframe");
    await hub.locator("#diaries").click();
    await hub.locator("#list button").waitFor();
    assert.equal(new URL(p.url()).pathname,"/app/os-1.9/");
    await p.goto(base+"diaries.html");
    await p.waitForSelector("#list button");
    const q=await p.context().newPage();
    q.setDefaultTimeout(6500);
    await q.goto(p.url());
    await q.click("#list button");
    await q.click("#marks button[value='1']");
    for(const width of [1280,390,320]){
      await p.setViewportSize({width,height:720});
      assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
      if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+"/diary"+width+".jpg",fullPage:true});
    }
    await p.click("#list button");
    assert(await p.isDisabled("#save"));
    await p.click("#marks button[value='2']");
    await p.check("#bonus");
    assert.match(await p.innerText("#preview"),/\+25 ★ · \+50 REP/);
    await p.click("#save");
    await p.waitForSelector("#list strong");
    await q.click("#save");
    await q.waitForSelector("#notice:text-matches('уже изменил')");
    await p.click("#list button");
    await p.click("#marks button[value='3']");
    assert.match(await p.innerText("#preview"),/\+10 ★ · \+20 REP/);
    await p.click("#save");
    await p.waitForSelector("#list strong:has-text('3 из 3')");
    await p.click("#list button");
    await p.click("#marks button[value='0']");
    await p.uncheck("#bonus");
    await p.click("#save");
    await p.waitForSelector("#list strong:has-text('0 из 3')");
    assert.match(await p.innerText("#count"),/1 из 1/);
    await p.click("[data-filter=todo]");
    assert.equal(await p.locator("article").count(),0);
    const student=await login("student");
    await student.waitForSelector("#wallet19");
    assert(await student.isHidden("#staffLaunch19"));
    await student.goto(base+"diaries.html");
    await student.waitForSelector("#notice:has-text('только организаторам')");
    assert.deepEqual(errors,[]);
    console.log("Diary review passed");
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
