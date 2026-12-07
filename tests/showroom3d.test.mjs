import assert from "node:assert/strict";
import {buildFuselage,makeAircraft} from "../showroom3d.mjs";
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

globalThis.Path2D=class {constructor(path){this.path=path}};
const contexts=[];
globalThis.document={createElement(type){
 assert.equal(type,"canvas");
 const ctx={fills:[],setTransform(){},fillRect(){this.fills.push(this.fillStyle)},fill(){this.fills.push(this.fillStyle)},stroke(){},createLinearGradient(){return {addColorStop(){}}}};
 contexts.push(ctx);return {width:0,height:0,getContext(){return ctx}};
}};
const cfg={model:{shape:"turbine"},design:{id:"test",paths:["M0 0H80V80Z"],slots:["Main body","Tail fin"]},colors:["#123456","#abcdef"],finish:"gloss",windows:["M50 50H100V100Z"]};
const aircraft=makeAircraft(cfg),shell=aircraft.group.getObjectByName("paintable-fuselage"),geo=shell.geometry,mat=shell.material;
const maps=[mat.map,mat.roughnessMap,mat.metalnessMap],versions=maps.map(m=>m.version),childCount=aircraft.group.children.length;
assert.equal(contexts.length,3);
aircraft.updatePaint({...cfg,colors:["#654321","#fedcba"]});
assert.equal(shell.geometry,geo);assert.equal(shell.material,mat);assert.equal(aircraft.group.children.length,childCount);
assert.equal(contexts.length,3);assert.equal(mat.map,maps[0]);assert(mat.map.version>versions[0]);assert.equal(mat.roughnessMap.version,versions[1]);assert.equal(mat.metalnessMap.version,versions[2]);
const colorVersion=mat.map.version;
aircraft.updatePaint({...cfg,colors:["#654321","#fedcba"],finish:"matte"});
assert.equal(mat.map.version,colorVersion);assert.equal(mat.roughnessMap,maps[1]);assert.equal(mat.metalnessMap,maps[2]);assert(mat.roughnessMap.version>versions[1]);assert(mat.metalnessMap.version>versions[2]);
assert.equal(mat.clearcoat,.05);assert.equal(contexts[1].fills.at(-1),"rgb(31,31,31)","Window roughness stays constant");
assert.equal(contexts[2].fills.at(-1),"rgb(0,0,0)","Glass is not metallic");
console.log("Aircraft mesh and texture identity preserved across paint and finish updates.");
