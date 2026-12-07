// Stamp the assembled release, not the development source files.
import {readFile,writeFile,copyFile} from "node:fs/promises";
import {createHash} from "node:crypto";
import {join} from "node:path";
const root="_site",files=["index.html","studio.css","studio.js","showroom3d.mjs"];
const contents=Object.fromEntries(await Promise.all(files.map(async name=>[name,await readFile(join(root,name),"utf8")])));
const hash=createHash("sha256");
for(const name of files)hash.update(name).update("\0").update(contents[name]).update("\0");
const version=hash.digest("hex").slice(0,12);
const names={css:"studio."+version+".css",js:"studio."+version+".js",module:"showroom3d."+version+".mjs"};
function replaceOnce(source,needle,value){
 if(source.split(needle).length!==2)throw Error("Expected one reference: "+needle);
 return source.replace(needle,value);
}
let html=replaceOnce(contents["index.html"],'href="studio.css"','href="'+names.css+'"');
html=replaceOnce(html,'src="studio.js"','src="'+names.js+'"');
html=replaceOnce(html,'<meta name="theme-color"','<meta name="paintshop-release" content="'+version+'"><meta name="theme-color"');
const js=replaceOnce(contents["studio.js"],'import("./showroom3d.mjs")','import("./'+names.module+'")');
await writeFile(join(root,"index.html"),html);
await writeFile(join(root,names.js),js);
await copyFile(join(root,"studio.css"),join(root,names.css));
await copyFile(join(root,"showroom3d.mjs"),join(root,names.module));
// Retain unversioned files for older cached HTML; new HTML always selects matching release assets.
console.log("Paintshop release "+version+" uses content-versioned application assets.");
