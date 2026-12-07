import assert from "node:assert/strict";
import {buildFuselage} from "../showroom3d.mjs";
for(const family of ["turbine","piston","streamlined"]){
 const g=buildFuselage(family),p=g.getAttribute("position"),uv=g.getAttribute("uv"),n=g.getAttribute("normal"),index=g.getIndex();
 assert(p.count>4000);assert.equal(p.count,uv.count);assert.equal(p.count,n.count);
 for(const values of [p.array,uv.array,n.array])assert(values.every(Number.isFinite));
 assert(uv.array.every(v=>v>=0&&v<=1));assert(index.array.every(v=>v>=0&&v<p.count));assert.equal(index.count%3,0);
 g.computeBoundingBox();assert(g.boundingBox.max.x-g.boundingBox.min.x>10);
 g.dispose();
}
console.log("All three procedural aircraft meshes passed geometry checks.");
