// The rings run from the foot to the crown. Each radius belongs to the
// silhouette in model space. The optional warp also supplies a cloth tint.
export function profile(T,rings,steps,warp){
 const xyz=[],tint=[],index=[],v=new T.Vector3(),tone=new T.Color();
 for(const [j,[y,w,d=w,x=0,z=0]] of rings.entries()){
  for(let i=0;i<steps;i++){
   // All samples of a pole must collapse to a single point even when
   // the warping callback uses angular ripples.
   const a=w?Math.PI*2*i/steps:0,k=j*steps+i,l=j*steps+(i+1)%steps;
   v.set(x+w*Math.sin(a),y,z+d*Math.cos(a));
   tone.setRGB(1,1,1);
   if(warp)warp(v,tone,j,a);
   xyz.push(v.x,v.y,v.z);
   tint.push(tone.r,tone.g,tone.b);
   if(j){
    if(rings[j-1][1])index.push(k-steps,l-steps,k);
    if(w)index.push(l-steps,l,k);
   }
  }
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
 g.setAttribute('color',new T.Float32BufferAttribute(tint,3));
 g.setIndex(index);g.computeVertexNormals();
 // Keep normals continuous at closed poles.
 const n=g.attributes.normal;
 for(const j of [0,rings.length-1])if(!rings[j][1]){
  for(let i=0;i<steps;i++)n.setXYZ(j*steps+i,0,j?1:-1,0);
 }
 return g;
}

// Track the shortest arc in seconds. The rest of the pose can lead a turn
// without influencing simulation, weapon aim or the actual route on the floor.
const yaw={front:0,right:Math.PI/2,back:Math.PI,left:-Math.PI/2};
export function makeBodyTurn(){
 let last,heading,id;
 return (t,s)=>{
  const target=yaw[s.facing]??0,dt=t-last;
  if(last==null||t<last||dt>.35||s.calm||id!==s.id)heading=target;
  else{
   const a=target-heading;
   heading+=Math.atan2(Math.sin(a),Math.cos(a))*(1-Math.exp(-dt*16));
  }
  last=t;id=s.id;
  return heading;
 };
}
