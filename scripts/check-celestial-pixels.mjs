// Assert the rendered, composited screenshot rather than a visibility flag.
// CSS-pixel screenshot includes title logo, HUD, clouds and browser canvas.
import assert from 'node:assert/strict';
export async function assertCelestialPixels(page,kind,path){
 const canvas=page.locator('canvas[data-oddpot-title="3d"]');
 await canvas.waitFor({state:'visible',timeout:45000});
 const target=await canvas.evaluate(el=>{const r=el.getBoundingClientRect(),s=JSON.parse(el.dataset.celestial||'null');return s&&{kind:s.kind,x:r.left+r.width*s.x,y:r.top+r.height*s.y,radius:r.width*.023};});
 assert.equal(target?.kind,kind,'rendered celestial identity');
 const png=await page.screenshot({scale:'css',...(path?{path}:{})});
 const stats=await page.evaluate(async({data,t,kind})=>{const image=new Image();image.src='data:image/png;base64,'+data;await image.decode();const c=document.createElement('canvas');c.width=image.width;c.height=image.height;const ctx=c.getContext('2d');ctx.drawImage(image,0,0);
  const half=Math.max(2,Math.floor(t.radius*.6)),x=Math.round(t.x),y=Math.round(t.y);const p=ctx.getImageData(x-half,y-half,2*half+1,2*half+1).data;let good=0;const average=[0,0,0];for(let i=0;i<p.length;i+=4){const [r,g,b]=p.slice(i,i+3);average[0]+=r;average[1]+=g;average[2]+=b;if(kind==='sun'?r>180&&g>125&&r>b+35:b>150&&g>135&&b>r+12)good++;}
  const n=p.length/4;return {good:good/n,mean:average.map(v=>Math.round(v/n)),width:image.width,height:image.height};},{data:png.toString('base64'),t:target,kind});
 assert.ok(stats.good>.75,'visible '+kind+' pixels '+JSON.stringify({target,stats}));return {...target,...stats};
}
