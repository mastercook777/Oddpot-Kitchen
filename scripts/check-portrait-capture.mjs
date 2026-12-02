import assert from 'node:assert/strict';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
// Use the real public tool's download handler; no injected model, no screenshot of UI.
export async function checkPortraitCapture(browser,origin,out,{local=false}={}){
 await mkdir(out,{recursive:true});
 const page=await browser.newPage({viewport:{width:390,height:844},acceptDownloads:true}),errors=[],files=[],prompts=[];
 page.on('pageerror',e=>errors.push(e.message));
 try{
  if(local)await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/build/**',async route=>{const name=new URL(route.request().url()).pathname.split('/').at(-1);if(!/^three[.a-z]+\.js$/.test(name))return route.abort();await route.fulfill({status:200,contentType:'text/javascript',headers:{'access-control-allow-origin':'*'},body:await readFile('node_modules/three/build/'+name,'utf8')});});
  await page.goto(new URL('portrait-capture.html',origin).href,{waitUntil:'domcontentloaded'});await page.waitForFunction(()=>document.documentElement.dataset.captureReady==='1',null,{timeout:45000});
  const canvas=page.locator('#capture-image');
  const roster=['kett','ami','boro','bobo','raccoon','rabbit','boar','otter','mushroom','owl','red_panda','dwarf','deer'];
  assert.deepEqual(await page.locator('#character option').evaluateAll(options=>options.map(o=>o.value)),roster);
  const guestIds={ami:'mushroom_ami',boro:'miner_boro',bobo:'slime_popo'};
  const names={kett:'Kett',ami:'阿米',boro:'伯罗',bobo:'啵啵',raccoon:'阿火',rabbit:'小芽',boar:'小炭',otter:'泡泡',mushroom:'伞伞',owl:'咕咕',red_panda:'栗栗',dwarf:'铁栗',deer:'苔芽'};
  for(const character of roster){
   await page.locator('#character').selectOption(character);
   const identity=await canvas.getAttribute('data-identity');assert.ok(character==='kett'?identity==='signature chef':guestIds[character]?identity.includes(guestIds[character]+' / day'):identity==='LD_CREW / '+character+' / neutral');
   for(const style of ['storybook','jrpg','indie']){await page.locator('#style').selectOption(style);const prompt=await page.locator('#prompt').inputValue();assert.ok(prompt.includes('portrait of '+names[character]+'.'));if(character==='ami')assert.ok(prompt.includes('mushroom cap'));if(character==='kett')assert.ok(prompt.includes('copper badge'));if(character==='bobo')assert.ok(prompt.includes('slime silhouette'));assert.ok(prompt.includes('ACTUAL Oddpot Kitchen 3D'));prompts.push({character,style,prompt});}
   for(const view of ['front','threequarter','full']){
    await page.locator('#view').selectOption(view);await page.locator('#bg').selectOption('transparent');
    assert.equal(await canvas.getAttribute('data-angle'),view==='threequarter'?'35':'0');
    const bounds=await canvas.evaluate(c=>{const tmp=document.createElement('canvas');tmp.width=c.width;tmp.height=c.height;const ctx=tmp.getContext('2d');ctx.drawImage(c,0,0);const data=ctx.getImageData(0,0,c.width,c.height).data;let minX=c.width,minY=c.height,maxX=-1,maxY=-1,n=0;for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++)if(data[(y*c.width+x)*4+3]>32){n++;minX=Math.min(minX,x);maxX=Math.max(maxX,x);minY=Math.min(minY,y);maxY=Math.max(maxY,y);}return {minX,minY,maxX,maxY,n,width:c.width,height:c.height};});
    assert.ok(bounds.n>30000&&bounds.n<bounds.width*bounds.height*.90,'real character pixels and empty background');
    assert.ok(bounds.minX>10&&bounds.maxX<bounds.width-10&&bounds.minY>10,'head and shoulders must not clip');if(view==='full'||character==='bobo')assert.ok(bounds.maxY<bounds.height-10,'full-body feet must not clip');
    await page.locator('#bg').selectOption('gray');const downloadPromise=page.waitForEvent('download');await page.locator('#download').click();const download=await downloadPromise;
    const name=character+'_'+view+'_gray.png';assert.equal(download.suggestedFilename(),name);await download.saveAs(out+'/'+name);const bytes=await readFile(out+'/'+name);
    assert.equal(bytes.subarray(0,8).toString('hex'),'89504e470d0a1a0a');assert.equal(bytes.readUInt32BE(16),view==='full'?768:1024);assert.equal(bytes.readUInt32BE(20),view==='full'?1024:768);assert.ok(bytes.length>15000);
    files.push({name,identity,bytes:bytes.length,sha256:createHash('sha256').update(bytes).digest('hex'),bounds});
   }
  }
  assert.equal(new Set(files.map(x=>x.sha256)).size,roster.length*3,JSON.stringify(files));assert.deepEqual(await page.evaluate(()=>[localStorage.length,sessionStorage.length]),[0,0]);assert.deepEqual(errors,[]);
  await writeFile(out+'/PROMPTS.md','# Oddpot Kitchen · NF02A reference prompts\n\n'+prompts.map(x=>'## '+x.character+' / '+x.style+'\n\n'+x.prompt).join('\n\n')+'\n');
  await writeFile(out+'/capture-manifest.json',JSON.stringify({source:'actual production 3D factories',files},null,2)+'\n');
  console.log('NF02A real WebGL export: '+files.map(x=>x.name+' '+x.bytes+'B').join(', '));
  return files;
 }finally{await page.close();}
}
