import assert from "node:assert/strict";
import {buildFuselage} from "../showroom3d.mjs";
for(const family of ["turbine","piston","streamlined"]){
 const g=buildFuselage(family),p=g.getAttribute("position"),uv=g.getAttribute("uv"),n=g.getAttribute("normal"),index=g.getIndex();
 assert(p.count>4000);assert.equal(p.count,uv.count);assert.equal(p.count,n.count);
 for(const values of [p.array,uv.array,n.array])assert(values.every(Number.isFinite));
 assert(uv.array.every(v=>v>=0&&v<=1));assert(index.array.every(v=>v>=0&&v<p.count));assert.equal(index.count%3,0);
 // At each interior ring the top surface points up, the bottom down, and both sides outward.
 const stride=49,ringCount=(p.count-2)/stride;
 for(let r=2;r<ringCount-2;r++){
  const offset=r*stride;
  assert(n.getY(offset)>.1,"top outward normal");
  assert(n.getY(offset+24)<-.1,"bottom outward normal");
  assert(n.getZ(offset+12)>.1,"positive side outward normal");
  assert(n.getZ(offset+36)<-.1,"negative side outward normal");
  for(const axis of ["getX","getY","getZ"])assert(Math.abs(n[axis](offset)-n[axis](offset+48))<1e-6,"continuous lighting at UV seam");
 }
 g.computeBoundingBox();assert(g.boundingBox.max.x-g.boundingBox.min.x>10);
 g.dispose();
}
console.log("All three procedural aircraft meshes passed geometry checks.");
