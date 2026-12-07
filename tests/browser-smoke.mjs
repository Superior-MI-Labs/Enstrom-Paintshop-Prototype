import assert from "node:assert/strict";
import { chromium } from "playwright";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { createServer } from "node:http";
import { resolve, extname, sep } from "node:path";

const root=resolve("_site"), mime={".html":"text/html",".js":"text/javascript",".mjs":"text/javascript",".css":"text/css",".svg":"image/svg+xml",".mp4":"video/mp4"};
const server=createServer(async(req,res)=>{
 try {
  const path=resolve(root,"."+new URL(req.url,"http://localhost").pathname.replace(/\/$/,"/index.html"));
  if(!path.startsWith(root+sep)){res.writeHead(403);res.end();return}
  const body=await readFile(path);
  res.writeHead(200,{"Content-Type":mime[extname(path)]||"application/octet-stream"});res.end(body);
 }catch{res.writeHead(404);res.end()}
});
await new Promise(r=>server.listen(0,"127.0.0.1",r));
const base="http://127.0.0.1:"+server.address().port;
let browser,page;
await mkdir("test-output",{recursive:true});
try{
 browser=await chromium.launch({headless:true,args:["--enable-webgl","--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader"]});
 page=await browser.newPage({viewport:{width:1440,height:900},acceptDownloads:true});
 const errors=[];page.on("pageerror",e=>errors.push(e.message));
 await page.goto(base+"/",{waitUntil:"domcontentloaded"});
 const release=await page.locator('meta[name="paintshop-release"]').getAttribute("content");
 assert.match(release,/^[0-9a-f]{12}$/);
 const assetUrls=await page.evaluate(()=>({css:document.querySelector('link[rel="stylesheet"]').getAttribute("href"),js:document.querySelector('script[defer]').getAttribute("src")}));
 assert.equal(assetUrls.css,"studio."+release+".css");assert.equal(assetUrls.js,"studio."+release+".js");
 for(const asset of [assetUrls.css,assetUrls.js,"showroom3d."+release+".mjs"])assert((await page.request.get(base+"/"+asset)).ok(),"Versioned asset exists: "+asset);

 await page.locator("#skip").click({timeout:10000}).catch(async e=>{if(await page.locator("#intro").isVisible())throw e});
 await page.locator("#intro").waitFor({state:"hidden"});
 await page.locator("#aircraft svg").waitFor();
 async function assertProfileFits(label){
  const bounds=await page.locator("#aircraft > svg").evaluate(svg=>{
   const host=svg.parentElement.getBoundingClientRect(),box=svg.getBBox(),matrix=svg.getScreenCTM();
   const corners=[[box.x,box.y],[box.x+box.width,box.y],[box.x,box.y+box.height],[box.x+box.width,box.y+box.height]].map(([x,y])=>new DOMPoint(x,y).matrixTransform(matrix));
   const left=Math.min(...corners.map(p=>p.x)),right=Math.max(...corners.map(p=>p.x)),top=Math.min(...corners.map(p=>p.y)),bottom=Math.max(...corners.map(p=>p.y));
   return {inside:left>=host.left-1&&right<=host.right+1&&top>=host.top-1&&bottom<=host.bottom+1,occupancy:Math.max((right-left)/host.width,(bottom-top)/host.height),left,right,top,bottom,host:{left:host.left,right:host.right,top:host.top,bottom:host.bottom}};
  });
  assert(bounds.inside,label+": full aircraft must fit within viewport "+JSON.stringify(bounds));
  assert(bounds.occupancy>.5,label+": aircraft must remain prominent");
 }
 await assertProfileFits("Studio default");

 // Exercise actual icon and label click targets immediately after loading, before WebGL.
 await page.locator('button[data-layout-mode="gallery"] svg').click();
 assert.equal(await page.locator("body").getAttribute("data-layout"),"gallery");
 assert.equal(await page.locator("body").evaluate(el=>getComputedStyle(el).colorScheme),"light");
 for(const size of [{width:1548,height:960},{width:1920,height:1080},{width:1280,height:720},{width:390,height:844}]){
  await page.setViewportSize(size);
  await assertProfileFits("Gallery "+size.width+"x"+size.height);
  if(size.width===1548)await page.screenshot({path:"test-output/gallery-profile-fit.png",fullPage:true});
 }
 await page.setViewportSize({width:1440,height:900});

 await page.locator('button[data-layout-mode="workshop"] span').click();
 assert.equal(await page.locator("body").getAttribute("data-layout"),"workshop");
 await assertProfileFits("Workshop default");
 await page.locator('button[data-layout-mode="studio"]').focus();
 await page.keyboard.press("Enter");
 assert.equal(await page.locator("body").getAttribute("data-layout"),"studio");

 await page.locator('button[data-preview="3d"]').click();
 await page.locator("#aircraft3d canvas").waitFor({timeout:30000});
 await page.waitForFunction(()=>document.querySelector("#aircraft3d").getAttribute("aria-busy")==="false");
 assert(await page.locator("#aircraft3d").isVisible());
 const capture=()=>page.evaluate(async()=>{
  const url=showroom.capture();if(!url)throw Error("3D capture unavailable");
  const image=new Image();image.src=url;await image.decode();
  const c=document.createElement("canvas");c.width=256;c.height=128;
  const ctx=c.getContext("2d");ctx.drawImage(image,0,0,256,128);
  const rgba=ctx.getImageData(0,0,256,128).data;
  let opaque=0;const sample=[];
  for(let y=12;y<88;y++)for(let x=8;x<248;x++){
   const i=(y*256+x)*4;
   if(rgba[i+3]>220)opaque++;
   sample.push(rgba[i],rgba[i+1],rgba[i+2],rgba[i+3]);
  }
  return {opaque,sample};
 });
 const initialCapture=await capture();assert(initialCapture.opaque>150,"Aircraft must render substantial opaque pixels");
 await page.locator('button[data-camera="rear"]').click();
 const rearCapture=await capture();assert.notDeepEqual(initialCapture.sample,rearCapture.sample,"Camera changes rendered image");
 await page.locator('button[data-camera="hero"]').click();
 await page.locator('button[data-step="2"]').click();
 const beforePaint=await capture();
 await page.locator('button[data-palette="crimson"]').click();
 const afterPaint=await capture();
 let changed=0;
 for(let i=0;i<beforePaint.sample.length;i+=4){
  if(beforePaint.sample[i+3]>220&&afterPaint.sample[i+3]>220&&Math.abs(beforePaint.sample[i]-afterPaint.sample[i])+Math.abs(beforePaint.sample[i+1]-afterPaint.sample[i+1])+Math.abs(beforePaint.sample[i+2]-afterPaint.sample[i+2])>30)changed++;
 }
 assert(changed>35,"Changing paint must alter actual aircraft pixels");
 await page.locator('button[data-finish="metallic"]').click();
 await page.locator('button[data-lighting="daylight"]').click();
 const originalConfig=await page.evaluate(()=>JSON.stringify(state));
 const originalCanvas=await page.locator("#aircraft3d canvas").elementHandle();
 for(const layout of ["gallery","workshop","studio"]){
  await page.locator('button[data-layout-mode="'+layout+'"]').click();
  assert.equal(await page.locator("body").getAttribute("data-layout"),layout);
  assert.equal(await page.locator('button[data-layout-mode="'+layout+'"]').getAttribute("aria-pressed"),"true");
  assert.equal(await page.evaluate(()=>JSON.stringify(state)),originalConfig);
  assert(await page.locator("#aircraft3d").isVisible());
  assert(await originalCanvas.evaluate(node=>node===document.querySelector("#aircraft3d canvas")),"Retain the active canvas");
  const stage=await page.locator(".stage").boundingBox(),options=await page.locator(".options").boundingBox();
  if(layout==="gallery")assert(options.y>=stage.y+stage.height-1,"Gallery options below stage");
  if(layout==="workshop")assert(options.x+options.width<=stage.x+1,"Workshop options to the left");
  if(layout==="studio")assert(stage.x+stage.width<=options.x+1,"Studio options to the right");
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),true,"No desktop overflow: "+layout);
  await page.screenshot({path:"test-output/layout-"+layout+".png",fullPage:true});
 }
 await page.locator("#save").click();
 await page.locator("#exportSheet").waitFor({state:"visible"});
 const [download]=await Promise.all([page.waitForEvent("download"),page.locator("#exportSheet").click()]);
 const png=await readFile(await download.path());assert.equal(png.toString("hex",0,8),"89504e470d0a1a0a");assert.equal(png.readUInt32BE(16),1920);assert.equal(png.readUInt32BE(20),1080);assert(png.length>20000);
 await writeFile("test-output/presentation.png",png);
 await page.screenshot({path:"test-output/desktop-3d.png"});
 await page.locator("#reset").click();
 assert.equal(await page.locator(".stage").getAttribute("data-lighting"),"studio");
 assert.equal(await page.locator("#modelTitle").textContent(),"480B Elite");
 assert(await page.locator('button[data-step="0"]').getAttribute("aria-current")==="step");
 await page.locator('button[data-view="left"]').click();
 await page.locator("#aircraft svg").waitFor({state:"visible"});
 await page.setViewportSize({width:390,height:844});
 for(const layout of ["studio","gallery","workshop"]){
  await page.locator('button[data-layout-mode="'+layout+'"]').click();
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),true,"No mobile overflow: "+layout);
  await assertProfileFits("Mobile "+layout);
  await page.screenshot({path:"test-output/mobile-"+layout+".png",fullPage:true});
 }
 await page.reload({waitUntil:"domcontentloaded"});
 assert.equal(await page.locator("body").getAttribute("data-layout"),"workshop","Layout persists after refresh");
 await page.locator("#intro").waitFor({state:"hidden",timeout:15000});
 assert(await page.locator("#aircraft svg").isVisible());
 assert.deepEqual(errors,[]);
 console.log("Chromium smoke: 3D canvas, camera, paint, 1920x1080 PNG and mobile layout passed.");
}catch(error){if(page)await page.screenshot({path:"test-output/failure.png",fullPage:true}).catch(()=>{});throw error}finally{await browser?.close();server.close()}
