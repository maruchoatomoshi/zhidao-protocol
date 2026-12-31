// Build into zhidao_v4/static/app/os-1.9 and run tools.preview_v4_cases --port 8897.
// Uses only the disposable fixture in that module.
const assert = require('node:assert/strict')
const { chromium } = require('playwright')
const url = 'http://127.0.0.1:8897/app/os-1.9/'
async function test(browser) {
  const errors = []
  const p = await browser.newPage({viewport:{width:360,height:688}, reducedMotion:'reduce'})
  p.setDefaultTimeout(6000)
  p.on('pageerror', e=>errors.push(e.message))
  p.on('response', r=>{if(r.status()>=400 && ![401,409].includes(r.status()))errors.push(r.url())})
  await p.goto(url)
  async function login(name){
    await p.fill('[name=username]', 'case.'+name)
    await p.fill('[name=password]', 'preview-only-passphrase')
    await p.click('#local19 button')
    await p.waitForSelector('#icons .short')
  }
  async function logout(){
    await p.click('#logout19')
    await p.waitForSelector('#local19')
  }
  await login('student')
  await p.click('#pilot')
  await p.waitForSelector('#wallet19')
  assert.equal(await p.innerText('#role19'),'Участник')
  assert.equal(await p.innerText('#scans19'),'7')
  assert.equal(await p.innerText('#stars'),await p.innerText('#points19'))
  assert.equal(await p.isVisible('#admin19'),false)
  await p.reload()
  await p.click('#hub')
  await p.click('#content [data-open=profile]')
  await logout()
  await p.setViewportSize({width:1280,height:800})
  await login('operator')
  await p.click('#pay')
  await p.waitForSelector('#admin19')
  await p.waitForSelector('#state19:text-is("Управление сезоном · личный баланс не открыт")')
  assert.equal(await p.innerText('#stars'),'—')
  await logout()
  const requests = []
  const record=r=>{if(r.url().includes('/api/'))requests.push(r.url())}
  p.on('request',record)
  await p.click('#login19 a[href="demo.html"]')
  await p.waitForSelector('#icons .short')
  assert.deepEqual(requests,[])
  p.off('request',record)
  const launches=[]
  await p.route('**/max-web-app.js', r=>r.fulfill({contentType:'application/javascript',body:'window.WebApp={initData:"fixture%2Braw"}'}))
  await p.route('**/auth/max', r=>{
    launches.push(r.request().postDataJSON())
    return r.fulfill(launches.length===1?{status:409}:{json:{account:{id:1}}})
  })
  await p.goto(url)
  await p.fill('[name=code]','0012 3456')
  await p.click('#pair19 button')
  await p.waitForSelector('#external19')
  assert.deepEqual(launches,[{launch_params:'fixture%2Braw'},{launch_params:'fixture%2Braw',link_code:'00123456'}])
  assert.deepEqual(errors,[])
  console.log('OS 1.9 account tests passed')
}
;(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME})
  try{await test(browser)}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
