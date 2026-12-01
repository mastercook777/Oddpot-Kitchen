// Single art-directed chapter clock for both renderers. A full cycle is
// continuous, periodic and independent of scene name or transition progress.
// A stylized equinoctial sky: east (left) rise, west (right) set, 12h apart.
export function oddpotCelestialAt(hour){
 const h=((hour%24)+24)%24,angle=(h-6)*Math.PI/12;
 const smooth=v=>{v=Math.max(0,Math.min(1,v));return v*v*(3-2*v);};
 const body=a=>{const raw=Math.sin(a),altitude=Math.abs(raw)<1e-12?0:raw;
  return {x:-.84*Math.cos(a),y:.40+.16*altitude,altitude,opacity:smooth(altitude/.16)};};
 const sun=body(angle),moon=body(angle+Math.PI),day=smooth((sun.altitude+.12)/.32),evening=(1-smooth(Math.abs(sun.altitude)/.48))*day;
 return {hour:h,sun,moon,day,evening};
}
// These are presentation times, not additional economic/gameplay ticks.
export function oddpotPhaseHour(phase){
 return ({forecast:7.2,field:7.2,research:12,menu:12,prep:16.5,service:20.5,report:2,upgrade:2})[phase]??7.2;
}
