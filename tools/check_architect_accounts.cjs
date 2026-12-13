// Run against python -m tools.preview_v4_cases --port 8897 only.
const {chromium} = require("playwright");
const assert = require("node:assert/strict");
(async () => {
  const browser = await chromium.launch({executablePath: process.env.CHROME});
  try {
    const p = await browser.newPage({viewport:{width:1360,height:810},reducedMotion:"reduce"});
    const errors = [];
    let issued = 0;
    p.on("pageerror", e => errors.push(e.message));
    p.on("request", r => { if (r.url().endsWith("/link-codes")) issued++; });
    p.setDefaultTimeout(5000);
    await p.goto("http://127.0.0.1:8897/architect/");
    await p.fill("#usernameInput","case.operator");
    await p.fill("#passwordInput","preview-only-passphrase");
    await p.click("#loginButton");
    await p.waitForSelector("#accountCount:text-is('2')");
    await p.click(".accounts-link");
    await p.waitForSelector("#people li");
    assert.equal(await p.locator("#people li").count(),2);
    for (const width of [1360,820,390,320]) {
      await p.setViewportSize({width,height:740});
      assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
      if (process.env.SHOTS) await p.screenshot({path:process.env.SHOTS+"/panel"+width+".png"});
    }
    await p.selectOption("#filterMax","linked");
    assert.equal(await p.locator("#people li").count(),0);
    await p.click("#lookup button");
    await p.fill("#person","уЧаСт");
    assert.equal(await p.locator("#people li").count(),1);
    await p.click("#people button");
    await p.keyboard.press("Escape");
    assert.equal(issued,0);
    await p.fill("#person","case.student");
    await p.click("#people button");
    assert.equal(await p.innerText("#pairLogin"),"case.student");
    await p.click("#issueCode");
    await p.waitForSelector("#pairCode");
    assert.equal(issued,1);
    assert(/^\d{4} \d{4}$/.test(await p.innerText("#pairCode")));
    await p.click("#closePair");
    assert.equal(await p.textContent("#pairCode"),"");
    await p.click(".mobile-nav [data-view=season]");
    assert.equal(await p.locator("#people li").count(),0);
    await p.click(".mobile-nav [data-view=system]");
    await p.click("#systemLogoutButton");
    await p.waitForSelector("#loginView");
    assert.deepEqual(errors,[]);
    console.log("Architect UI passed");
  } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1;});
