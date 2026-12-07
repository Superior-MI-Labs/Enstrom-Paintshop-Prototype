import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

// Concept geometry only. Profile coordinates use the same 820 x 385 space as the paint masks.
const sections={
 turbine:[[72,232,232,1],[83,210,273,20],[118,177,291,39],[167,137,301,51],[221,132,303,56],[290,133,302,55],[335,145,292,49],[356,162,286,43],[405,188,259,25],[460,190,252,15],[610,195,234,10],[724,198,221,5],[738,207,215,1]],
 piston:[[76,233,233,1],[90,191,277,21],[137,157,298,39],[170,141,305,48],[210,145,309,52],[284,157,306,48],[352,179,281,38],[400,197,262,24],[460,198,251,14],[610,198,234,10],[724,198,221,5],[738,207,215,1]],
 streamlined:[[71,239,239,1],[91,205,279,21],[131,169,299,40],[171,140,306,51],[221,137,308,54],[280,145,306,51],[335,146,294,45],[364,178,283,36],[405,194,260,24],[460,195,252,15],[610,198,234,10],[724,198,221,5],[738,207,215,1]]
};
const point=(x,y,z=0)=>new THREE.Vector3((x-410)/60,(342-y)/60,z/60);
export function buildFuselage(shape){
 const rows=sections[shape]||sections.turbine, positions=[],uvs=[],indices=[],sides=48;
 const rings=[];
 for(let i=0;i<rows.length-1;i++){
  const a=rows[i],b=rows[i+1];
  for(let k=0;k<8;k++){
   const t=k/8, x=a[0]+(b[0]-a[0])*t;
   // Monotone cubic interpolation retains the authored station envelope.
   const values=[x];
   for(let n=1;n<4;n++){
    const left=rows[Math.max(0,i-1)],right=rows[Math.min(rows.length-1,i+2)];
    const delta=(b[n]-a[n])/(b[0]-a[0]);
    const d0=i===0?delta:(a[n]-left[n])/(a[0]-left[0]);
    const d1=i===rows.length-2?delta:(right[n]-b[n])/(right[0]-b[0]);
    const tangent=(p,q)=>p*q<=0?0:2*p*q/(p+q);
    const h=b[0]-a[0],m0=tangent(d0,delta)*h,m1=tangent(delta,d1)*h;
    values.push((2*t*t*t-3*t*t+1)*a[n]+(t*t*t-2*t*t+t)*m0+(-2*t*t*t+3*t*t)*b[n]+(t*t*t-t*t)*m1);
   }
   rings.push(values);
  }
 }
 rings.push(rows.at(-1));
 for(const [x,top,bottom,width] of rings){
  const cy=(top+bottom)/2,ry=Math.max(.3,(bottom-top)/2);
  for(let j=0;j<=sides;j++){
   const angle=2*Math.PI*j/sides, y=cy-ry*Math.cos(angle), z=Math.max(.3,width)*Math.sign(Math.sin(angle))*Math.pow(Math.abs(Math.sin(angle)),x<390?.78:1);
   const p=point(x,y,z);positions.push(p.x,p.y,p.z);uvs.push(x/820,1-y/385);
  }
 }
 for(let i=0;i<rings.length-1;i++)for(let j=0;j<sides;j++){
  const a=i*(sides+1)+j,b=a+sides+1;indices.push(a,a+1,b,a+1,b+1,b);
 }
 // Close tiny nose and tail apertures.
 for(const ring of [0,rings.length-1]){
  const [x,top,bottom]=rings[ring],p=point(x,(top+bottom)/2),center=positions.length/3;
  positions.push(p.x,p.y,p.z);uvs.push(x/820,1-(top+bottom)/2/385);
  for(let j=0;j<sides;j++){const a=ring*(sides+1)+j;indices.push(center,...(ring===0?[a+1,a]:[a,a+1]));}
 }
 const geo=new THREE.BufferGeometry();geo.setAttribute("position",new THREE.Float32BufferAttribute(positions,3));geo.setAttribute("uv",new THREE.Float32BufferAttribute(uvs,2));geo.setIndex(indices);geo.computeVertexNormals();
 // Weld the lighting normals at the duplicated UV seam without changing UVs.
 const normals=geo.getAttribute("normal"),v=new THREE.Vector3(),w=new THREE.Vector3();
 for(let i=0;i<rings.length;i++){const a=i*(sides+1),b=a+sides;v.fromBufferAttribute(normals,a);w.fromBufferAttribute(normals,b);v.add(w).normalize();normals.setXYZ(a,v.x,v.y,v.z);normals.setXYZ(b,v.x,v.y,v.z)}
 normals.needsUpdate=true;return geo;
}
function material(color,extra={}){return new THREE.MeshStandardMaterial({color,roughness:.45,metalness:.2,...extra})}
function rod(group,a,b,r,mat){
 const delta=new THREE.Vector3().subVectors(b,a),mesh=new THREE.Mesh(new THREE.CylinderGeometry(r,r,delta.length(),10),mat);
 mesh.position.copy(a).addScaledVector(delta,.5);mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),delta.normalize());group.add(mesh);return mesh;
}
function ball(group,p,scale,mat){const mesh=new THREE.Mesh(new THREE.SphereGeometry(1,24,16),mat);mesh.position.copy(p);mesh.scale.set(...scale);group.add(mesh);return mesh}
function blade(group,center,angle,length,width,mat,tipMat,axis="y"){
 const pivot=new THREE.Group();pivot.position.copy(center);if(axis==="y")pivot.rotation.y=angle;else pivot.rotation.z=angle;
 const geometry=new THREE.BoxGeometry(length,.035,width),positions=geometry.getAttribute("position");
 for(let i=0;i<positions.count;i++){const x=positions.getX(i);positions.setZ(i,positions.getZ(i)*(x>0?.78:1))}
 geometry.computeVertexNormals();
 const mesh=new THREE.Mesh(geometry,mat);mesh.position.x=length*.5+.18;
 if(axis==="z")mesh.rotation.x=Math.PI/2;
 pivot.add(mesh);
 const tip=new THREE.Mesh(new THREE.BoxGeometry(Math.min(.12,length*.15),.036,width*.79),tipMat);tip.position.x=length+.18-.06;if(axis==="z")tip.rotation.x=Math.PI/2;pivot.add(tip);group.add(pivot);
}
const finishValues={gloss:[.22,.18,1],metallic:[.27,.55,.82],satin:[.5,.14,.35],matte:[.84,.03,.05]};
function coatFor(id){return finishValues[id]||finishValues.gloss}
function canvasMap(colorSpace=false){
 const canvas=document.createElement("canvas");canvas.width=1640;canvas.height=770;
 const texture=new THREE.CanvasTexture(canvas);if(colorSpace)texture.colorSpace=THREE.SRGBColorSpace;texture.anisotropy=4;
 return {canvas,texture};
}
function paintMaps(){
 const color=canvasMap(true),roughness=canvasMap(),metalness=canvasMap();
 let colorKey="",finishKey="";
 const prepare=map=>{const ctx=map.canvas.getContext("2d");ctx.setTransform(2,0,0,2,0,0);return ctx};
 const gray=n=>{const x=Math.round(n*255);return "rgb("+x+","+x+","+x+")"};
 function mask(map,body,glass,windows){const ctx=prepare(map);ctx.fillStyle=gray(body);ctx.fillRect(0,0,820,385);ctx.fillStyle=gray(glass);for(const p of windows)ctx.fill(new Path2D(p));map.texture.needsUpdate=true}
 return {color:color.texture,roughness:roughness.texture,metalness:metalness.texture,update(config){
  const ck=JSON.stringify([config.design.id,config.design.paths,config.colors,config.windows]),fk=JSON.stringify([config.finish,config.windows]);
  if(ck!==colorKey){
   const ctx=prepare(color);ctx.fillStyle=config.colors[0];ctx.fillRect(0,0,820,385);
   config.design.paths.forEach((p,i)=>{ctx.fillStyle=config.colors[i+1];ctx.fill(new Path2D(p))});
   const glass=ctx.createLinearGradient(0,140,0,245);glass.addColorStop(0,"#526e82");glass.addColorStop(.45,"#1f3549");glass.addColorStop(1,"#102131");
   ctx.fillStyle=glass;ctx.strokeStyle="#182733";ctx.lineWidth=2.6;
   for(const p of config.windows){const path=new Path2D(p);ctx.fill(path);ctx.stroke(path)}
   ctx.strokeStyle="#14202b";ctx.globalAlpha=.5;ctx.lineWidth=1.1;ctx.stroke(new Path2D("M180 145L155 286Q210 298 265 289L267 147M400 195L410 258"));ctx.globalAlpha=1;
   ctx.fillStyle="#bcc9d4";ctx.fillRect(230,240,15,3);
   color.texture.needsUpdate=true;colorKey=ck;
  }
  if(fk!==finishKey){const coat=coatFor(config.finish);mask(roughness,coat[0],.12,config.windows);mask(metalness,coat[1],0,config.windows);finishKey=fk}
 }};
}
export function makeAircraft(config){
 const group=new THREE.Group(),metal=material("#465766",{metalness:.65,roughness:.35}),dark=material("#1b2530",{metalness:.35,roughness:.44}),tip=material("#b8c5ce",{metalness:.3,roughness:.45});
 const maps=paintMaps();
 const paint=new THREE.MeshPhysicalMaterial({map:maps.color,roughnessMap:maps.roughness,metalnessMap:maps.metalness,roughness:1,metalness:1});
 const primary=new THREE.MeshPhysicalMaterial(),fin=new THREE.MeshPhysicalMaterial();
 const shell=new THREE.Mesh(buildFuselage(config.model.shape),paint);shell.name="paintable-fuselage";group.add(shell);
 function updatePaint(next){
  const coat=coatFor(next.finish),finIndex=next.design.slots.indexOf("Tail fin");maps.update(next);
  paint.clearcoat=coat[2];paint.clearcoatRoughness=coat[0]*.5;
  for(const [m,c] of [[primary,next.colors[0]],[fin,finIndex>=0?next.colors[finIndex]:next.colors[0]]]){
   m.color.set(c);m.roughness=coat[0];m.metalness=coat[1];m.clearcoat=coat[2];m.clearcoatRoughness=coat[0]*.5;
  }
  // Clearcoat changes can cross a shader-feature boundary.
  for(const m of [paint,primary,fin])if(m.userData.coated!==(coat[2]>0)){m.userData.coated=coat[2]>0;m.needsUpdate=true}
 }
 updatePaint(config);
 const turbine=config.model.shape==="turbine";
 ball(group,point(272,turbine?130:151),[.77,.42,.55],primary);
 const hub=point(256,75);rod(group,point(256,turbine?129:145),hub,.075,metal);ball(group,hub,[.21,.12,.21],metal);
 for(let i=0;i<3;i++){
  const angle=i*Math.PI*2/3+.16,radial=new THREE.Vector3(Math.cos(angle),0,-Math.sin(angle));
  rod(group,hub.clone().addScaledVector(radial,.12),hub.clone().addScaledVector(radial,.42),.065,metal);
  ball(group,hub.clone().addScaledVector(radial,.22),[.095,.08,.095],metal);
  blade(group,hub,angle,6.25,.19,dark,tip);
 }
 const collar=point(256,92);ball(group,collar,[.18,.065,.18],metal);
 for(const z of [-.13,.13])rod(group,point(258,111).add(new THREE.Vector3(0,0,z)),hub.clone().add(new THREE.Vector3(.12,-.03,z)),.023,tip);
 if(turbine){
  for(const z of [-.55,.55]){
   const exhaust=new THREE.Mesh(new THREE.CylinderGeometry(.105,.12,.25,16,1,true),metal);exhaust.rotation.x=Math.PI/2;exhaust.position.copy(point(310,139)).add(new THREE.Vector3(0,0,z));group.add(exhaust);
   const inside=new THREE.Mesh(new THREE.CircleGeometry(.085,16),dark);inside.position.copy(exhaust.position);inside.position.z+=Math.sign(z)*.08;inside.rotation.y=z>0?0:Math.PI;group.add(inside);
  }
 }
 for(const z of [-57,57]){
  const skidCurve=new THREE.CatmullRomCurve3([point(86,326,z),point(97,335,z),point(115,341,z),point(330,341,z),point(353,338,z)]);
  const skid=new THREE.Mesh(new THREE.TubeGeometry(skidCurve,32,.066,10,false),metal);group.add(skid);
  rod(group,point(160,294,z*.63),point(137,341,z),.058,metal);rod(group,point(295,295,z*.63),point(316,341,z),.058,metal);
  rod(group,point(143,337,z),point(287,298,z*.63),.023,metal);
 }
 for(const x of [137,316])rod(group,point(x,338,-57),point(x,338,57),.044,metal);
 const stabilizer=new THREE.Mesh(new THREE.BoxGeometry(.52,.075,1.46),fin);stabilizer.position.copy(point(647,215));stabilizer.rotation.y=.15;group.add(stabilizer);
 const tail=new THREE.Mesh(new THREE.BoxGeometry(.16,.65,.095),fin);tail.position.copy(point(728,205));tail.rotation.z=-.16;group.add(tail);
 const tailHub=point(754,216,8);rod(group,point(735,216),tailHub,.045,metal);ball(group,tailHub,[.1,.1,.08],metal);
 for(let i=0;i<2;i++)blade(group,tailHub,i*Math.PI+.7,.73,.07,dark,tip,"z");
 const guard=new THREE.Mesh(new THREE.TorusGeometry(.56,.035,8,32,Math.PI*1.3),metal);guard.position.copy(point(754,239));guard.rotation.z=Math.PI*.8;group.add(guard);
 group.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});return {group,updatePaint};
}
function release(group){const geometries=new Set(),materials=new Set(),textures=new Set();group.traverse(o=>{if(!o.isMesh)return;geometries.add(o.geometry);for(const m of Array.isArray(o.material)?o.material:[o.material]){materials.add(m);for(const key of ["map","roughnessMap","metalnessMap"])if(m[key])textures.add(m[key])}});geometries.forEach(g=>g.dispose());textures.forEach(t=>t.dispose());materials.forEach(m=>m.dispose())}
export function createShowroom(host,onFailure){
 const renderer=new THREE.WebGLRenderer({alpha:true,antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.75));renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;
 const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(38,1,.1,100);
 const controls=new OrbitControls(camera,renderer.domElement);controls.enableDamping=false;controls.enablePan=false;controls.minDistance=9;controls.maxDistance=42;controls.minPolarAngle=.15;controls.maxPolarAngle=Math.PI*.495;controls.target.set(0,2.1,0);
 const pmrem=new THREE.PMREMGenerator(renderer),room=new RoomEnvironment(),env=pmrem.fromScene(room,.04);room.dispose();pmrem.dispose();scene.environment=env.texture;
 const hemi=new THREE.HemisphereLight("#e8f5ff","#334253",1.8);scene.add(hemi);const key=new THREE.DirectionalLight("#f2f7ff",2.6);key.position.set(-7,12,9);scene.add(key);const rim=new THREE.DirectionalLight("#91caff",1.5);rim.position.set(7,8,-10);scene.add(rim);
 const ground=new THREE.Mesh(new THREE.CircleGeometry(9,64),new THREE.MeshStandardMaterial({color:"#263748",transparent:true,opacity:.28,roughness:.8}));ground.rotation.x=-Math.PI/2;ground.position.y=-.09;scene.add(ground);
 const shadowCanvas=document.createElement("canvas");shadowCanvas.width=256;shadowCanvas.height=256;const sc=shadowCanvas.getContext("2d"),sg=sc.createRadialGradient(128,128,0,128,128,128);sg.addColorStop(0,"rgba(0,0,0,.55)");sg.addColorStop(.45,"rgba(0,0,0,.3)");sg.addColorStop(1,"rgba(0,0,0,0)");sc.fillStyle=sg;sc.fillRect(0,0,256,256);const shadowTexture=new THREE.CanvasTexture(shadowCanvas),shadow=new THREE.Mesh(new THREE.PlaneGeometry(13,4.6),new THREE.MeshBasicMaterial({map:shadowTexture,transparent:true,depthWrite:false}));shadow.rotation.x=-Math.PI/2;shadow.position.set(-.3,-.075,0);scene.add(shadow);
 host.append(renderer.domElement);renderer.domElement.setAttribute("aria-label","Interactive conceptual helicopter model");renderer.domElement.setAttribute("role","img");
 let current=null,currentShape="",signature="",active=true,initialized=false,zoom=1,baseDistance=20;
 const draw=()=>{if(active)renderer.render(scene,camera)};
 const cameraAngles={hero:[-.36,.26,.90],side:[0,.08,1],rear:[.65,.28,.78],top:[-.12,1,.15]};
 function setCamera(name){const dir=cameraAngles[name];if(!dir)return;camera.position.set(...dir).normalize().multiplyScalar(baseDistance/zoom).add(controls.target);controls.update();draw()}
 // Capture synchronously after drawing; no permanent preserved drawing buffer.
 function capture({width=0,height=0}={}){
  if(!active||!current)return null;
  const originalSize=renderer.getSize(new THREE.Vector2()),ratio=renderer.getPixelRatio();
  try{
   if(width>0&&height>0){
    const scale=Math.min(width/originalSize.x,height/originalSize.y);
    const w=Math.max(1,Math.round(originalSize.x*scale)),h=Math.max(1,Math.round(originalSize.y*scale));
    renderer.setPixelRatio(1);renderer.setSize(w,h,false);
   }
   draw();return renderer.domElement.toDataURL("image/png");
  }finally{
   if(width>0&&height>0){renderer.setPixelRatio(ratio);renderer.setSize(originalSize.x,originalSize.y,false);draw()}
  }
 }

 const resize=()=>{if(!active)return;const w=host.clientWidth,h=host.clientHeight;if(w<2||h<2)return;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();const previous=baseDistance;const vertical=THREE.MathUtils.degToRad(camera.fov/2),horizontal=Math.atan(Math.tan(vertical)*camera.aspect);baseDistance=Math.max(17,7.1/Math.sin(Math.min(vertical,horizontal)));controls.minDistance=Math.max(7,baseDistance*.44);controls.maxDistance=Math.max(42,baseDistance*2.4);if(!initialized){camera.position.set(-.36,.26,.90).normalize().multiplyScalar(baseDistance/zoom).add(controls.target);initialized=true}else if(Math.abs(previous-baseDistance)>.1){camera.position.sub(controls.target).multiplyScalar(baseDistance/previous).add(controls.target)}controls.update();draw()};
 controls.addEventListener("change",draw);const observer=new ResizeObserver(resize);observer.observe(host);
 renderer.domElement.addEventListener("webglcontextlost",e=>{e.preventDefault();active=false;onFailure?.()});
 return {setCamera,capture,update(config){const key=JSON.stringify([config.model.id,config.design.id,config.colors,config.finish]);if(key!==signature){
 if(!current||currentShape!==config.model.shape){const next=makeAircraft(config);if(current){scene.remove(current.group);release(current.group)}current=next;currentShape=config.model.shape;scene.add(current.group)}
 else current.updatePaint(config);
 signature=key
 }draw()},
 setLighting(mode){hemi.intensity=mode==="daylight"?2.7:1.8;key.intensity=mode==="daylight"?2.1:2.6;rim.intensity=mode==="daylight"?.5:1.5;ground.material.color.set(mode==="daylight"?"#9daebc":"#263748");draw()},
 setZoom(value){if(value===zoom)return;const delta=camera.position.clone().sub(controls.target);delta.multiplyScalar(zoom/value);camera.position.copy(controls.target).add(delta);zoom=value;controls.update();draw()},
 activate(){active=true;resize()},deactivate(){active=false},dispose(){active=false;observer.disconnect();controls.dispose();if(current)release(current.group);ground.geometry.dispose();ground.material.dispose();shadow.geometry.dispose();shadow.material.dispose();shadowTexture.dispose();env.dispose();renderer.dispose();renderer.domElement.remove()}};
}
