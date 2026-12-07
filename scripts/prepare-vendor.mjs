import {mkdir,copyFile} from "node:fs/promises";
await mkdir("vendor/addons/controls",{recursive:true});
await mkdir("vendor/addons/environments",{recursive:true});
for(const [source,dest] of [
["build/three.module.js","three.module.js"],
["build/three.core.js","three.core.js"],
["examples/jsm/controls/OrbitControls.js","addons/controls/OrbitControls.js"],
["examples/jsm/environments/RoomEnvironment.js","addons/environments/RoomEnvironment.js"],
["LICENSE","THREE-LICENSE.txt"]]){
 await copyFile("node_modules/three/"+source,"vendor/"+dest);
}
console.log("Three.js assets prepared locally.");
