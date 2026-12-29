const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const http=require("node:http");
const {chromium}=require("playwright");
const root=path.resolve(__dirname,"../site");
const prefix="/lattice-letter-studio/";
const files=fs.readdirSync(root,{recursive:true});
const known=new Set(files.filter(f=>fs.statSync(path.join(root,f)).isFile()));
const mime={".html":"text/html",".mjs":"text/javascript",".css":"text/css",
  ".svg":"image/svg+xml",".xml":"application/xml",".txt":"text/plain"};
const server=http.createServer((req,res)=>{
  const u=new URL(req.url,"http://localhost");
  let file=u.pathname===prefix?"index.html":
    u.pathname.startsWith(prefix)?u.pathname.slice(prefix.length):"";
  const ok=known.has(file);
  if(!ok) file="404.html";
  res.writeHead(ok?200:404,{"Content-Type":mime[path.extname(file)]||"text/plain"});
  res.end(fs.readFileSync(path.join(root,file)));
});
async function fit(page,width,motion) {
  const f=await page.evaluate(()=>{
    const offenders=[...document.querySelectorAll("body *")].filter(e=>{
      const r=e.getBoundingClientRect();
      return r.width>0&&r.height>0&&r.right>innerWidth+.5;
    }).slice(0,10).map(e=>({tag:e.tagName,id:e.id,
      right:Math.round(e.getBoundingClientRect().right)}));
    return {ok:document.documentElement.scrollWidth<=innerWidth,
      viewport:innerWidth,scroll:document.documentElement.scrollWidth,offenders};
  });
  assert.equal(f.ok,true,"Viewport "+width+" "+motion+" "+JSON.stringify(f));
}
async function journey(browser,url,width,motion) {
  const ctx=await browser.newContext({
    viewport:{width,height:850},hasTouch:width<=390,reducedMotion:motion
  });
  const page=await ctx.newPage(),errors=[];
  page.on("pageerror",e=>errors.push(e.message));
  for(const route of ["","work.html","method.html","studio.html","privacy.html"]) {
    assert.equal((await page.goto(url+route)).status(),200);
    assert.equal(await page.locator("main h1").count(),1);
    await fit(page,width,motion);
    for(const img of await page.locator("main img").all()){
      await img.waitFor({state:"visible"});
      assert.ok(await img.evaluate(x=>x.complete&&x.naturalWidth>0));
    }
  }
  assert.equal((await page.goto(url+"bench.html")).status(),200);
  const l=id=>page.locator("#"+id);
  const text=async(id,x)=>assert.equal(await l(id).textContent(),String(x));
  const cell=(r,c)=>l("cells").locator('button[data-row="'+r+'"][data-col="'+c+'"]');
  const grid=async(rows)=>{
    const actual=await l("cells").locator("button").evaluateAll(es=>es.map(e=>({
      row:Number(e.dataset.row),col:Number(e.dataset.col),on:e.getAttribute("aria-pressed")
    })));
    assert.equal(actual.length,35);
    actual.forEach(a=>assert.equal(a.on,String(rows[a.row][a.col]==="1")));
  };
  const symbols=async(key,expected)=>{
    const actual=await l("word").locator('svg[data-key="'+key+'"]').evaluateAll(es=>
      es.map(svg=>({viewBox:svg.getAttribute("viewBox"),rects:[...svg.children].map(e=>({
        row:Number(e.dataset.row),col:Number(e.dataset.col),
        x:Number(e.getAttribute("x")),y:Number(e.getAttribute("y")),
        w:Number(e.getAttribute("width")),h:Number(e.getAttribute("height"))
      }))})));
    assert.ok(actual.length>0);
    const pairs=expected.flatMap((r,y)=>[...r].flatMap((v,x)=>v==="1"?[[y,x]]:[]));
    for(const a of actual){
      assert.equal(a.viewBox,"0 0 "+expected[0].length*14+" "+expected.length*14);
      assert.deepEqual(a.rects.map(r=>[r.row,r.col]),pairs);
      a.rects.forEach(r=>{
        assert.deepEqual([r.x,r.y,r.w,r.h],[r.col*14,r.row*14,13,13]);
      });
    }
  };
  const A=["01110","10001","10001","11111","10001","10001","10001"];
  await text("applied","A / 5 × 7");await text("count",18);await grid(A);
  await symbols("A",A);await cell(0,0).focus();await page.keyboard.press("Space");
  assert.equal(await cell(0,0).getAttribute("aria-pressed"),"true");
  assert.equal(await cell(0,0).evaluate(e=>e===document.activeElement),true);
  await text("draft-count",19);await text("count",18);
  await l("rotate").click();await text("draft-shape","7 × 5");
  await grid(["1111111","0001001","0001001","0001001","1111110"]);
  await l("reflect").click();
  const edited=["1111111","1001000","1001000","1001000","0111111"];
  await grid(edited);
  await l("sample-text").fill("ACELA");await text("word-label","LACE");
  if(width<=390)await l("apply").tap();else await l("apply").click();
  await text("applied","A / 7 × 5");await text("count",19);
  await text("word-label","ACELA");await symbols("A",edited);
  assert.equal(await l("word").locator('svg[data-key="A"]').count(),2);
  assert.equal(await l("word").locator("svg").count(),5);
  await l("undo").click();await grid(A);await symbols("A",A);
  await l("glyph").selectOption("E");await l("sample-text").fill("x!lacEzz");
  assert.equal(await l("sample-text").inputValue(),"LACE");
  await l("apply").click();await text("applied","E / 5 × 7");
  await l("reset").click();await text("applied","A / 5 × 7");
  assert.equal(await l("undo").isDisabled(),true);await fit(page,width,motion);
  assert.equal((await page.goto(url+"work.html")).status(),200);
  await page.locator('a[href="bench.html?study=L"]').click();
  await page.waitForURL("**/bench.html?study=L");
  await l("cells").locator("button").nth(34).waitFor({state:"visible"});
  await text("applied","L / 5 × 7");await text("count",11);
  await symbols("L",["10000","10000","10000","10000","10000","10000","11111"]);
  await fit(page,width,motion);
  assert.equal((await page.goto(url+"missing")).status(),404);
  assert.equal(await page.locator("main h1").count(),1);
  await fit(page,width,motion);assert.deepEqual(errors,[]);
  await ctx.close();
}
(async()=>{
  await new Promise(resolve=>server.listen(0,"127.0.0.1",resolve));
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,
    headless:true,args:["--no-sandbox"]});
  try{
    const url="http://127.0.0.1:"+server.address().port+prefix;
    for(const width of [320,390,768,1440])
      for(const motion of ["reduce","no-preference"])await journey(browser,url,width,motion);
    console.log("Eight hosted glyph journeys passed.");
  }finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1;});
