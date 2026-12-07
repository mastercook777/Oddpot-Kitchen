// Single art-directed chapter clock for both renderers. A full cycle is
// continuous, periodic and independent of scene name or transition progress.
// A stylized equinoctial sky: east (left) rise, west (right) set, 12h apart.
export function oddpotCelestialAt(hour){
 const h=((hour%24)+24)%24,angle=(h-6)*Math.PI/12;
 const smooth=v=>{v=Math.max(0,Math.min(1,v));return v*v*(3-2*v);};
 const body=a=>{const raw=Math.sin(a),altitude=Math.abs(raw)<1e-12?0:raw;
  return {x:-.84*Math.cos(a),y:.76+.19*altitude,altitude,opacity:smooth(altitude/.16)};};
 const sun=body(angle),moon=body(angle+Math.PI),day=smooth((sun.altitude+.12)/.32),evening=(1-smooth(Math.abs(sun.altitude)/.48))*day;
 return {hour:h,sun,moon,day,evening};
}
// These are presentation times, not additional economic/gameplay ticks.
export function oddpotPhaseHour(phase,state){
 if(state?.cb3Trial){
  if(phase==='research'||phase==='menu')return state.prepReachedDay===`${state.cycle}-${state.day}`?17.5:14;
  if(phase==='prep')return 17.5;
  // Derive the visual night from persisted simulation seconds; no wall clock or extra save state.
  if(phase==='service'){
   const elapsed=Number.isFinite(state.service?.time)?Math.max(0,Math.min(100,state.service.time)):0;
   return (19+7*elapsed/100)%24;
  }
 }
 return ({forecast:7.2,field:7.2,research:12,menu:12,prep:16.5,service:20.5,report:2,upgrade:2})[phase]??7.2;
}

// ART14: presentation only; lighting is independent of table count and economic ticks.
export function oddpotRoomLight(state){
 const hour=oddpotPhaseHour(state.phase,state);
 const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);};
 if(hour<6)return {hour,night:1,lamps:state.phase==='service'?1:.82};
 if(hour<=14)return {hour,night:0,lamps:0};
 if(hour<=17.5){const p=smooth((hour-14)/3.5);return {hour,night:.48*p,lamps:.60*p};}
 if(hour<19){const p=smooth((hour-17.5)/1.5);return {hour,night:.48+.52*p,lamps:.60+.40*p};}
 return {hour,night:1,lamps:1};
}
// Interpolate the visual profile, not a clock wrapping through midday after closing.
export function oddpotLightFrame(previous,target,now,reduced=false){
 const same=previous&&previous.target.night===target.night&&previous.target.lamps===target.lamps;
 const sample=p=>{const x=Math.max(0,Math.min(1,(now-p.start)/1400)),k=x*x*(3-2*x);return {night:p.from.night+(p.target.night-p.from.night)*k,lamps:p.from.lamps+(p.target.lamps-p.from.lamps)*k};};
 if(!previous||reduced)return {target,from:target,start:now,night:target.night,lamps:target.lamps};
 const frame=same?{...previous,target}:{target,from:sample(previous),start:now};
 return {...frame,...sample(frame)};
}
