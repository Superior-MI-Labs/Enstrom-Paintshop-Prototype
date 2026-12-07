import assert from "node:assert/strict";
import { chromium } from "playwright";
import { mkdir, readFile } from "node:fs/promises";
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
let browser;
try{
 browser=await chromium.launch({headless:true,args:["--enable-webgl","--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader"]});
 const page=await browser.newPage({viewport:{width:1440,height:900},acceptDownloads:true});
 const errors=[];page.on("pageerror",e=>errors.push(e.message));
 await page.goto(base+"/",{waitUntil:"domcontentloaded"});
 await page.locator("#skip").click();
 await page.locator("#intro").waitFor({state:"hidden"});
 await page.locator("#aircraft svg").waitFor();
 await page.locator('button[data-preview="3d"]').click();
 await page.locator("#aircraft3d canvas").waitFor({timeout:30000});
 await page.waitForFunction(()=>document.querySelector("#aircraft3d").getAttribute("aria-busy")==="false");
 assert(await page.locator("#aircraft3d").isVisible());
 await page.locator('button[data-camera="rear"]').click();
 await page.locator('button[data-camera="hero"]').click();
 await page.locator('button[data-step="2"]').click();
 await page.locator('button[data-palette]').first().click();
 await page.locator('button[data-finish="metallic"]').click();
 await page.locator('button[data-lighting="daylight"]').click();
 await page.locator('button[data-step="3"]').click();
 const [download]=await Promise.all([page.waitForEvent("download"),page.locator("#exportSheet").click()]);
 const png=await readFile(await download.path());assert.equal(png.toString("hex",0,8),"89504e470d0a1a0a");assert.equal(png.readUInt32BE(16),1920);assert.equal(png.readUInt32BE(20),1080);assert(png.length>20000);
 await mkdir("test-output",{recursive:true});
 await page.screenshot({path:"test-output/desktop-3d.png"});
 await page.locator('button[data-view="left"]').click();
 await page.locator("#aircraft svg").waitFor({state:"visible"});
 await page.setViewportSize({width:390,height:844});
 await page.screenshot({path:"test-output/mobile-profile.png",fullPage:true});
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),true,"Mobile layout has no horizontal page overflow");
 assert.deepEqual(errors,[]);
 console.log("Chromium smoke: 3D canvas, camera, paint, 1920x1080 PNG and mobile layout passed.");
}finally{await browser?.close();server.close()}
