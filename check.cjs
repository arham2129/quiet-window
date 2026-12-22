const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
async function run(){
  const browser=await chromium.launch({channel:'chrome',headless:true});
  try {
    const page=await browser.newPage({viewport:{width:1440,height:810}});
    await page.goto(pathToFileURL(path.join(__dirname,'index.html')).href);
    const cases=[
      ['public','0','Unknown','Unknown'],
      ['all','5','4m','0'],
      ['six','4','6m','3'],
      ['off','1','20m','1'],
      ['file','5','6m 55s','1']
    ];
    for(const [i,[id,...expected]] of cases.entries()){
      if(id==='file'){
        await page.setInputFiles('#file',path.join(__dirname,'trace.json'));
        await page.waitForSelector('text=Imported trace');
      } else await page.click('#'+id);
      await page.mouse.move(0,0);
      assert.deepEqual(await page.locator('.metrics b').allTextContents(),expected);
      if(process.env.CAPTURE)await page.screenshot({path:path.join(process.env.CAPTURE,i+'.png')});
    }
    const result=await page.evaluate(()=>{
      const events=[300,0,300].map(second=>({second,network:'private'}));
      return analyze({durationSeconds:600,events}).eligible.length;
    });
    assert.equal(result,2);
    await page.setInputFiles('#file',{name:'invalid.json',mimeType:'application/json',buffer:Buffer.from('{}')});
    await page.waitForSelector('text=Import failed');
    assert.equal(await page.textContent('#longest'),'6m 55s');
    await page.click('#reset');
    assert.equal(await page.textContent('#longest'),'Unknown');
    console.log('Five dashboard states, threshold boundary, duplicate and unordered events, invalid import and reset passed.');
  } finally {await browser.close();}
}
run().catch(error=>{console.error(error);process.exitCode=1});
