// The aggregate command is the compatibility baseline. Every shard is explicit and fail-closed.
export const webglGroups = Object.freeze(["geometry","boot","title","diner","cooking","field","recovery","journey"]);
export function selectWebglGroup(args){
 if(args.length===0)return 'all';
 if(args.length===2&&args[0]==='--group'&&webglGroups.includes(args[1]))return args[1];
 throw new Error('Expected no arguments or --group '+webglGroups.join('|'));
}
export function includesWebglGroup(selected,group){
 if(!webglGroups.includes(group))throw new Error('Unknown WebGL coverage group: '+group);
 return selected==='all'||selected===group;
}
