// Visual idle choreography only. Positions are normalized restaurant floor
// coordinates; the real service actors take over as soon as a shift starts.
export function homeKitchenActors(s,time,reducedMotion=false){
 const crew=s.crew||{};
 const moving=!reducedMotion;
 const sway=(phase,span)=>moving?Math.sin(time*.68+phase)*span:0;
 if(s.cb3Trial&&s.activeWorld!=='cloud'){
  const evening=['report','upgrade'].includes(s.phase),prep=['menu','prep','research'].includes(s.phase),day=s.cycle*3+s.day;
  // Central walkway and stove-front corridor remain clear in all table layouts.
  // No switching between absolute and swaying positions (previously teleported).
  const drift=(phase,amplitude)=>sway(phase+day*.37,amplitude);
  const actors=[{id:'home-chef',kind:'chef',x:.5+drift(0,.025),y:.337,walk:moving&&!evening,working:moving&&prep}];
  for(const [role,p] of [['helper',1.9],['helper2',3.5],['waiter',5.1]]){
   const person=crew[role];if(!person?.hired||role==='helper2'&&!s.kitchen?.thirdUnlocked)continue;
   const service=role==='waiter',slot=Math.min(2,person.station??(role==='helper2'?2:0)),base=[.245,.755,.50][slot];
   const x=evening?(service?.50:role==='helper2'?.56:.44):service?.50:base;
   const y=evening?(service?.805:.65):service?.51:.337;
   const span=evening?.018:service?.022:.025;
   actors.push({id:'home-'+role,kind:role,level:person.level||1,x:x+drift(p,span),y:y+(service&&!evening?drift(p+1,.035):0),walk:moving,working:!service&&prep&&!evening});
  }
  return actors;
 }
 const actors=[{id:'home-chef',kind:'chef',x:.50+sway(0,.095),y:.314+sway(1,.018),walk:moving,working:moving&&Math.sin(time*.68)>0}];
 if(crew.helper?.hired){
  const station=Math.min(2,crew.helper.station||0),base=[.16,.84,.42][station];
  actors.push({id:'home-helper',kind:'helper',level:crew.helper.level||1,x:base+sway(1.9,.037),y:.332+sway(2.4,.012),walk:moving,working:moving});
 }
 if(crew.helper2?.hired&&s.kitchen?.thirdUnlocked){
  const station=Math.min(2,crew.helper2.station??2),base=[.16,.84,.42][station];
  actors.push({id:'home-helper2',kind:'helper2',level:crew.helper2.level||1,x:base+sway(3.5,.032),y:.32+sway(4,.012),walk:moving,working:moving});
 }
 if(crew.waiter?.hired)actors.push({id:'home-waiter',kind:'waiter',level:crew.waiter.level||1,x:.5+sway(4.3,.105),y:.57+sway(5,.02),walk:moving});
 if(s.activeWorld==='cloud'&&crew.waiter2?.hired)actors.push({id:'home-waiter2',kind:'waiter2',level:crew.waiter2.level||1,x:.60+sway(2.7,.065),y:.62+sway(3.1,.015),walk:moving});
 return actors;
}

export function homeKitchenChatter(s,time,reducedMotion=false){
 if(reducedMotion)return null;
 const seconds=time%19;
 if(seconds>2.4)return null;
 if(seconds<1.2)return s.crew?.helper?.hired?
  {actor:'home-helper',text:'今晚试试新味道？'}:{actor:'home-chef',text:'今天会遇见谁呢？'};
 if(s.crew?.waiter?.hired)return {actor:'home-waiter',text:'我把餐桌收拾好啦！'};
 if(s.crew?.helper2?.hired&&s.kitchen?.thirdUnlocked)return {actor:'home-helper2',text:'中间这锅交给我！'};
 return {actor:'home-chef',text:'锅已经热起来啦！'};
}
