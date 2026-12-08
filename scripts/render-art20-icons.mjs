// ART20 offline pre-renderer. Same real Three.js factory as the game; no runtime WebGL per icon.
import {mkdir,writeFile} from 'node:fs/promises';
import {join} from 'node:path';
import {spawn} from 'node:child_process';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {ING} from '../src/data.js';
export async function renderArt20Icons(browser,url,out,{emit=false}={}){
 await mkdir(out,{recursive:true});const page=await browser.newPage({viewport:{width:256,height:256},deviceScaleFactor:1});
 try{
  const target=new URL('__art20-icon-render.html',url).href;
  await page.route(target,route=>route.fulfill({contentType:'text/html',body:'<!doctype html><html><body></body></html>'}));
  await page.goto(target);
  const rendered=await page.evaluate(async ids=>{
   const T=await import('/node_modules/three/build/three.module.js');
   const {makeIngredientArt,ART20_INGREDIENT_IDS}=await import('/src/ingredient_art_art20.js');
   if(JSON.stringify([...ids].sort())!==JSON.stringify([...ART20_INGREDIENT_IDS].sort()))throw Error('ART20 ingredient registry mismatch');
   const renderer=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true});
   renderer.setSize(256,256,false);renderer.setClearColor(0x000000,0);renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;
   renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
   const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.01,20);
   const sun=new T.DirectionalLight('#fff0d9',2.35);sun.position.set(-1.4,5,2);sun.castShadow=true;sun.shadow.mapSize.set(512,512);Object.assign(sun.shadow.camera,{left:-.65,right:.65,top:.65,bottom:-.65,near:.1,far:9});sun.shadow.normalBias=.004;sun.shadow.camera.updateProjectionMatrix();scene.add(sun);
   scene.add(new T.HemisphereLight('#eef3ff','#857455',1.45));const fill=new T.DirectionalLight('#d4e9f7',.95);fill.position.set(4,2,-3);scene.add(fill);
   const floor=new T.Mesh(new T.PlaneGeometry(3,3),new T.ShadowMaterial({opacity:.075}));floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;scene.add(floor);
   const assets=[];
   for(const id of ids){
    const item=makeIngredientArt(T,id);scene.add(item.root);scene.updateMatrixWorld(true);
    const bounds=new T.Box3().setFromObject(item.root),center=bounds.getCenter(new T.Vector3()),size=bounds.getSize(new T.Vector3());
    if(![...size.toArray(),...center.toArray()].every(Number.isFinite)||Math.min(...size.toArray())<=0)throw Error('Invalid mesh '+id);
    floor.position.y=bounds.min.y-.003;camera.position.copy(center).add(new T.Vector3(3.2,4.8,5.8));camera.lookAt(center);camera.updateMatrixWorld(true);
    const pt=new T.Vector3(),min=new T.Vector2(Infinity,Infinity),max=new T.Vector2(-Infinity,-Infinity);
    item.root.traverse(o=>{if(!o.isMesh)return;const verts=o.geometry.attributes.position;for(let k=0;k<verts.count;k++){pt.fromBufferAttribute(verts,k).applyMatrix4(o.matrixWorld).applyMatrix4(camera.matrixWorldInverse);min.x=Math.min(min.x,pt.x);min.y=Math.min(min.y,pt.y);max.x=Math.max(max.x,pt.x);max.y=Math.max(max.y,pt.y);}});
    const half=Math.max(max.x-min.x,max.y-min.y)/2/.84,cx=(min.x+max.x)/2,cy=(min.y+max.y)/2-.012;
    Object.assign(camera,{left:cx-half,right:cx+half,top:cy+half,bottom:cy-half});camera.updateProjectionMatrix();renderer.render(scene,camera);
    const png=renderer.domElement.toDataURL('image/png'),small=document.createElement('canvas');small.width=small.height=128;const ctx=small.getContext('2d');ctx.imageSmoothingQuality='high';ctx.drawImage(renderer.domElement,0,0,128,128);
    const alpha=ctx.getImageData(0,0,128,128).data;let opaque=0;for(let i=3;i<alpha.length;i+=4)if(alpha[i]>220)opaque++;
    if(opaque<300||opaque>128*128*.85||alpha[3]!==0)throw Error('Invalid transparent icon '+id+' '+opaque);
    let asset=small.toDataURL('image/webp',.92);if(!asset.startsWith('data:image/webp;'))asset=small.toDataURL('image/png');
    assets.push({id,png,asset,opaque,meshBounds:size.toArray()});
    scene.remove(item.root);for(const m of item.materials)m.dispose();for(const g of item.geometries)g.dispose();
   }
   floor.geometry.dispose();floor.material.dispose();renderer.dispose();return assets;
  },Object.keys(ING));
  assert.equal(rendered.length,Object.keys(ING).length);const manifest={};let bytes=0;
  for(const a of rendered){
   const raw=Buffer.from(a.png.split(',')[1],'base64'),asset=Buffer.from(a.asset.split(',')[1],'base64'),ext=a.asset.startsWith('data:image/webp')?'webp':'png';
   await writeFile(join(out,a.id+'-256.png'),raw);await writeFile(join(out,a.id+'-128.'+ext),asset);
   manifest[a.id]=a.asset;bytes+=asset.length;
   if(emit)console.log('ART20_ICON_DATA '+a.id+' '+a.asset);
  }
  const sheet=await page.evaluate(async manifest=>{
   const entries=Object.entries(manifest),cols=4,cellW=190,cellH=102,canvas=document.createElement('canvas');canvas.width=cols*cellW;canvas.height=Math.ceil(entries.length/cols)*cellH;
   const ctx=canvas.getContext('2d');ctx.fillStyle='#e8d7b8';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.font='11px sans-serif';ctx.textBaseline='top';
   for(const [i,[id,src]] of entries.entries()){const img=new Image();img.src=src;await img.decode();const x=i%cols*cellW,y=Math.floor(i/cols)*cellH;ctx.fillStyle='#f5e5c7';ctx.fillRect(x+3,y+3,cellW-6,cellH-6);ctx.fillStyle='#3c3026';ctx.fillText(id,x+9,y+7);let left=x+8;for(const size of [24,32,48,64]){ctx.drawImage(img,left,y+24+(64-size)/2,size,size);left+=size+4;}}
   return canvas.toDataURL('image/png');
  },manifest);
  await writeFile(join(out,'contact-sheet.png'),Buffer.from(sheet.split(',')[1],'base64'));
  if(emit)console.log('ART20_ICON_SHEET '+sheet);
  await writeFile(join(out,'ingredient-icon-manifest.json'),JSON.stringify(manifest));
  console.log('ART20_ICON_EVIDENCE '+JSON.stringify({count:rendered.length,bytes,meshes:rendered.map(({id,opaque,meshBounds})=>({id,opaque,meshBounds}))}));
  return {count:rendered.length,bytes,manifest};
 }finally{await page.close();}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const url='http://127.0.0.1:5191/',server=spawn(process.execPath,['node_modules/vite/bin/vite.js','--host','127.0.0.1','--port','5191','--strictPort'],{stdio:'ignore'});let browser;
 try{
  let ready=false;for(let i=0;i<100;i++){try{if((await fetch(url)).ok){ready=true;break;}}catch{}await new Promise(r=>setTimeout(r,100));}assert.ok(ready,'Vite startup');
  browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_PATH||'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
  await renderArt20Icons(browser,url,process.argv[2]||'candidate-evidence/art20-icons',{emit:process.env.ART20_EMIT==='1'});
 }finally{await browser?.close();server.kill();}
}
