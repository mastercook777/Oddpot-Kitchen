// NF10A: rendering policy is presentation-only; it must never drive simulation time.
export function nf10DinerDrawRequired(previous,current){
 if(!current.frozen||!current.ready)return true;
 return !previous||!previous.frozen||!previous.ready||previous.canvas!==current.canvas||previous.width!==current.width||previous.height!==current.height||previous.dpr!==current.dpr||previous.step!==current.step||previous.renderer!==current.renderer;
}
export function nf10FrameSummary(intervals,work,draws,span){
 const sorted=intervals.slice().sort((a,b)=>a-b),p=(v,q)=>v.length?v[Math.min(v.length-1,Math.ceil(v.length*q)-1)]:0;
 const total=sorted.reduce((a,b)=>a+b,0),tail=sorted.slice(-Math.max(1,Math.ceil(sorted.length*.01)));
 return {rafFPS:total?1000*sorted.length/total:0,p50:p(sorted,.5),p95:p(sorted,.95),low1:tail.length?1000/(tail.reduce((a,b)=>a+b,0)/tail.length):0,longFrames:sorted.filter(x=>x>25).length,jsP95:p(work.slice().sort((a,b)=>a-b),.95),sceneDrawsPerSecond:span>0?draws*1000/span:0,samples:sorted.length};
}

// Freeze presentation time alongside the frozen dialogue backdrop, not simulation state.
export function nf10SceneClock(time,delta,dialogue){return dialogue?time:time+Math.max(0,delta);}
