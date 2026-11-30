import {sharedThree,createRecovery,visibleHost} from './three_y6a_recovery.js?v=y6a';
import {roundedFactory} from './three_y1_models.js?v=y1';
import {makeChefY2} from './three_y2b_chef.js?v=z2c12';
// T1 read-only miniature exterior. No dependency on the simulation or save.
export function makeT1World(T){
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-4,4,5,-5,.1,100),rounded=roundedFactory(T);
 const material=(color,extra={})=>new T.MeshStandardMaterial({color,roughness:.82,...extra});
 const mesh=(g,m,x,y,z,p=scene)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);p.add(o);o.castShadow=true;o.receiveShadow=true;return o;};
 const box=(m,x,y,z,w,h,d,p=scene)=>mesh(rounded(w,h,d,.045),m,x,y,z,p);
 const sphere=new T.SphereGeometry(1,18,12),ell=(m,x,y,z,a,b,c,p=scene)=>{const o=mesh(sphere,m,x,y,z,p);o.scale.set(a,b,c);return o;};
 const grass=material('#819f60'),darkGrass=material('#577a4a'),leaf=material('#6e985b'),leaf2=material('#93ad62'),bark=material('#78583d'),stone=material('#a69b80'),plaster=material('#e0c59b'),wood=material('#795038'),roof=material('#a85b40'),roofDark=material('#764332'),path=material('#cbb083'),glass=material('#c9c9a2',{emissive:'#ffb34c',emissiveIntensity:.06}),metal=material('#4d4b3e');
 box(grass,0,-.29,0,23,.55,20);box(stone,0,.17,-.6,4.9,.34,3.8);
 box(plaster,0,1.35,-.6,4.65,2.35,3.55);
 // Timber framing, deep pitched roof and individual overlapping clay tiles.
 const front=1.21,back=-2.41;
 for(const x of [-2.25,0,2.25])for(const z of [front,back])box(wood,x,1.35,z,.17,2.38,.18);
 for(const y of [.42,2.38])for(const z of [front,back])box(wood,0,y,z,4.8,.17,.16);
 for(const x of [-2.36,2.36]){box(wood,x,.43,-.6,.15,.16,3.65);box(wood,x,2.37,-.6,.15,.16,3.65);}
 const shape=new T.Shape();shape.moveTo(-2.5,0);shape.lineTo(2.5,0);shape.lineTo(0,1.55);shape.closePath();
 mesh(new T.ExtrudeGeometry(shape,{depth:3.85,bevelEnabled:false}),plaster,0,2.43,-2.53);
 for(const side of [-1,1]){
  const panel=box(roof,side*1.28,3.19,-.6,3.0,.19,4.25);panel.rotation.z=-side*.55;
  for(let row=0;row<5;row++)for(let j=0;j<8;j++){const x=side*(.23+row*.54),y=3.98-.62*Math.abs(x);const tile=box((row+j)%5===0?roofDark:roof,x,y,-2.53+j*.55,.59,.13,.59);tile.rotation.z=-side*.55;}
 }
 box(roofDark,0,4.02,-.6,.24,.22,4.36);
 box(stone,1.43,3.79,-1.52,.63,1.38,.65);box(roofDark,1.43,4.51,-1.52,.77,.18,.78);
 box(wood,.0,1.05,1.28,.88,1.65,.13);box(roofDark,0,1.84,1.36,1.06,.14,.19);ell(metal,.28,1.05,1.38,.07,.07,.05);
 function window(x,z,side=false){const g=new T.Group();g.position.set(x,1.50,z);if(side)g.rotation.y=Math.PI/2;scene.add(g);box(wood,0,0,0,1.06,.93,.16,g);box(glass,0,0,.09,.84,.72,.06,g);box(wood,0,0,.14,.06,.77,.06,g);box(wood,0,0,.14,.88,.06,.06,g);box(wood,0,-.49,.12,1.19,.12,.31,g);}
 window(-1.48,1.25);window(1.48,1.25);window(2.39,-.7,true);
 box(wood,0,2.17,1.43,1.6,.41,.18);box(material('#c49b59'),0,2.17,1.54,1.42,.29,.04);
 // Pot symbol on the sign; wordmark remains a separate 2D layer.
 ell(roofDark,0,2.13,1.57,.27,.10,.025);box(roofDark,0,2.24,1.59,.49,.06,.045);
 for(const x of [-.69,.69]){box(metal,x,1.94,1.40,.08,.25,.08);box(glass,x,1.79,1.49,.18,.28,.18);box(wood,x,1.94,1.49,.23,.08,.23);}
 for(let i=0;i<7;i++){let z=1.6+i*.7;let x=Math.sin(i*.39)*.40;box(path,x,.02,z,1.45,.06,.77);}
 for(const x of [-3.2,3.2])for(let i=0;i<3;i++){box(wood,x,.36,1.9+i*.75,.13,.75,.13);box(wood,x,.44,2.25+i*.75,.10,.14,.78);}
 for(const [x,z,h] of [[-3.5,-2,2.8],[3.9,-2.7,3.8],[-4.7,.8,3.3],[4.4,2.2,2.5],[-5.9,-5,4.2],[5.7,-6,4.7],[-1,-6,3.8]]){
  box(bark,x,h*.32,z,.30,h*.64,.30);ell(leaf,x,h*.83,z,h*.31,h*.46,h*.29);ell(leaf2,x-.34,h*.9,z+.17,h*.22,h*.28,h*.22);
 }
 for(let i=0;i<38;i++){let x=Math.sin(i*47.21)*8,z=Math.cos(i*32.1)*7;if(Math.abs(x)<3.0&&z>-3&&z<6)continue;ell(i%2?darkGrass:leaf2,x,.12,z,.24+(i%3)*.12,.13,.26);}
 for(const [x,z] of [[-3.2,.5],[3.0,1.1],[-4.0,2.5],[4.4,-.2]]){box(stone,x,.16,z,.52,.32,.49);for(let k=0;k<3;k++)ell(material(k===1?'#f5ce79':'#e3b1a0'),x+(k-1)*.14,.38,z,.065,.07,.065);}
 for(const x of [-2.9,2.9]){box(wood,x,.31,1.2,.57,.62,.55);box(roofDark,x,.61,1.2,.61,.08,.59);}
 const chef=makeChefY2(T,rounded,true);chef.root.scale.setScalar(.79);scene.add(chef.root);
 const slime=new T.Group();scene.add(slime);const slimeBody=ell(material('#83c7a2'),0,.27,0,.32,.31,.29,slime);for(const x of [-.10,.1])ell(wood,x,.33,.25,.035,.04,.025,slime);
 const mushroom=new T.Group();scene.add(mushroom);ell(plaster,0,.19,0,.12,.23,.12,mushroom);ell(material('#b96c51'),0,.40,0,.27,.15,.26,mushroom);for(const x of [-.10,.10])ell(plaster,x,.51,.04,.055,.035,.06,mushroom);
 const cloudMat=material('#fff0d5'),clouds=[];for(let i=0;i<3;i++){const g=new T.Group();scene.add(g);for(let k=0;k<4;k++)ell(cloudMat,(k-1.5)*.48,Math.sin(k*2)*.12,0,.55,.27,.35,g);clouds.push(g);}
 const smokeMat=new T.MeshBasicMaterial({color:'#f6e7cb',transparent:true,opacity:.38,depthWrite:false}),smoke=[];for(let i=0;i<4;i++)smoke.push(ell(smokeMat,1.43,4.65,-1.52,.15,.15,.15));
 const sky=new T.HemisphereLight('#f8e5c5','#647a53',2.3),sun=new T.DirectionalLight('#ffe0a5',2.1);sun.position.set(-5,9,4);scene.add(sky,sun);const warm=new T.PointLight('#ffbb63',0,5,1.5);warm.position.set(0,1.8,2);scene.add(warm);
 const orbMat=new T.MeshBasicMaterial({color:'#ffe6a1'}),orb=ell(orbMat,-3.8,5.4,-4,.43,.43,.43);
 function update(t,night,reduced=false){const time=reduced?0:t,cycle=time%16,walk=cycle<5||cycle>=8&&cycle<13,p=cycle<5?cycle/5:cycle<8?1:cycle<13?1-(cycle-8)/5:0;
  chef.root.position.set(-1.8+3.6*p,.03,2.15);chef.update(time*.62,{moving:walk&&!reduced,facing:cycle<8?'right':'left',working:false,carrying:false});
  slime.position.set(2.9+Math.sin(time*.38)*.7,.03,3.3+Math.cos(time*.38)*.38);slimeBody.scale.y=.30+Math.sin(time*3.1)*.045;
  mushroom.position.set(-2.8+Math.sin(time*.27)*.65,.03,3.2+Math.cos(time*.27)*.38);mushroom.rotation.z=Math.sin(time*2)*.07;
  clouds.forEach((c,i)=>c.position.set(-6+i*5.5+Math.sin(time*.06+i)*1.3,5.7+i*.35,-5-i*.8));
  smoke.forEach((o,i)=>{const p=(time*.35+i*.25)%1;o.position.set(1.43+p*.65,4.65+p*1.05,-1.52);o.scale.setScalar(.13+p*.23);});
  sky.color.set('#f8e5c5').lerp(new T.Color('#a0b9ed'),night);sky.intensity=2.3-night*1.46;sun.color.set('#ffe0a5').lerp(new T.Color('#a4b7ec'),night);sun.intensity=2.1-night*1.82;sun.position.set(-5+night*9,9-night*2,4);glass.emissiveIntensity=.06+night*1.45;warm.intensity=night*2.8;orbMat.color.set('#ffe6a1').lerp(new T.Color('#e1e9fa'),night);orb.position.set(-3.8+night*7.6,5.4+Math.sin(night*Math.PI)*1.4,-4);
 }
 function resize(w,h){const aspect=w/Math.max(1,h),v=Math.max(7.6,8.2/aspect);camera.left=-v*aspect/2;camera.right=v*aspect/2;camera.top=v/2;camera.bottom=-v/2;camera.position.set(7.4,6.3,11);camera.lookAt(0,2.0,.2);camera.updateProjectionMatrix();}
 return {scene,camera,update,resize};
}
export function enableT1(){
 let state=null,pending=false;const recovery=createRecovery();
 function leave(){if(!state)return;const {renderer,world,host}=state;state=null;const gs=new Set(),ms=new Set();world.scene.traverse(o=>{if(o.geometry)gs.add(o.geometry);for(const m of [].concat(o.material||[]))ms.add(m)});gs.forEach(g=>g.dispose());ms.forEach(m=>m.dispose());renderer.dispose();renderer.forceContextLoss();renderer.domElement.remove();host.dataset.t1Renderer='2d';}
 function draw(host,night,now,reduced){
  if(!visibleHost(host))return;if(state&&state.host!==host)leave();
  if(!state){if(!recovery.canTry())return;const T=sharedThree.value;if(!T){if(!pending){pending=true;sharedThree.tryLoad().finally(()=>{pending=false});}return;}
   let renderer;try{renderer=new T.WebGLRenderer({alpha:true,antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.6));renderer.setClearColor(0,0);renderer.domElement.dataset.oddpotTitle='3d';renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();if(state?.renderer===renderer){leave();recovery.fail();}});const world=makeT1World(T);host.append(renderer.domElement);state={renderer,world,host,w:0,h:0,start:now};}catch(e){renderer?.dispose();recovery.fail();console.warn('T1 exterior fallback',e);return;}
  }
  try{const {renderer,world}=state,w=host.clientWidth,h=host.clientHeight;if(w!==state.w||h!==state.h){renderer.setSize(w,h,false);world.resize(w,h);state.w=w;state.h=h;}world.update((now-state.start)/1000,night,reduced);renderer.render(world.scene,world.camera);host.dataset.t1Renderer='3d';recovery.success();}catch(e){leave();recovery.fail();console.warn('T1 exterior fallback',e);}
 }
 globalThis.__oddpotTitleRenderer={draw,leave,retry(){recovery.reset();sharedThree.reset();}};
}
