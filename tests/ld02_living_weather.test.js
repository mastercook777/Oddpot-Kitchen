import test from 'node:test';
import assert from 'node:assert/strict';
import {newGame,newCB3Trial,ensureDailyMarket,purchase,enterField,completeFieldSegment,chooseFieldBranch,createService,serviceDayPlan,selectArrivalDish,advanceDay,buildFieldMap} from '../src/engine.js';
import {LD_WEATHER,ldWeatherId,ldWeatherActive,ldWeatherNodes,ldWeatherStock,ldWeatherFit,dinerWeather} from '../src/restaurant_scene_v075.js';
import {RECIPES} from '../src/data.js';
const start=(seed=15740,day=2)=>{const s=newCB3Trial(seed);s.day=day;s.phase='forecast';s.market=null;s.coins=500;return s;};
test('LD02 one weather per day, first day neutral, legacy and cloud unaffected',()=>{
 const s=start();assert.equal(ldWeatherId(s),'rain');assert.equal(dinerWeather(s),'rain');assert.equal(ldWeatherActive(s),true);
 const ids=new Set();for(let i=1;i<=4;i++){const t={...s,cycle:Math.floor(i/3)+1,day:i%3+1};const id=ldWeatherId(t);ids.add(id);assert.equal(ldWeatherId(JSON.parse(JSON.stringify({...t,reputation:97,phase:'menu'}))),id);}
 assert.equal(ids.size,4);assert.equal(ldWeatherId(start(15740,1)),'clear');assert.equal(ldWeatherActive(start(15740,1)),false);
 assert.equal(ldWeatherId(newGame()),null);assert.equal(ldWeatherId({...s,activeWorld:'cloud'}),null);
 assert.equal(ldWeatherId({...s,field:{}}),'clear');assert.equal(ldWeatherActive({...s,field:{}}),false);
 assert.equal(ldWeatherActive({...s,service:{}}),false);assert.equal(ldWeatherId({...s,service:{weatherId:'mist',weatherActive:true}}),'mist');
});
test('LD02 bounded idempotent bonus on unclaimed ordinary gather nodes only',()=>{
 const map={nodes:[{key:'a',id:'mushroom',n:1,type:'gather'},{key:'b',id:'mushroom',n:3,type:'gather'},{key:'c',id:'mushroom',n:1,type:'danger'},{key:'d',id:'mushroom',n:1,type:'event'},{key:'e',id:'mushroom',n:1,type:'gather',claimed:true},{key:'f',id:'mushroom_heart',n:1,type:'gather'}]};
 const out=ldWeatherNodes(map,'rain',true);assert.equal(out.nodes[0].n,2);assert.equal(out.nodes[0].weatherBonus,1);assert.deepEqual(out.nodes.slice(1),map.nodes.slice(1));assert.deepEqual(ldWeatherNodes(out,'rain',true),out);assert.equal(map.nodes[0].n,1);assert.equal(ldWeatherNodes(map,'rain',false),map);
 for(const p of Object.values(LD_WEATHER))assert.equal(ldWeatherNodes({nodes:[{id:p.ingredient,type:'gather',n:2}]},p.id,true).nodes[0].n,3);
});
test('LD02 actual expedition snapshots weather through branches and reloads',()=>{
 const s=start();s.phase='field';assert.ok(enterField(s,'safe'));assert.equal(s.field.weatherId,'rain');assert.equal(s.field.weatherActive,true);
 const before=buildFieldMap({...s,fieldZoneId:s.field.zoneId},s.field.route,s.field.target);const base=new Map(before.nodes.map(n=>[n.key,n]));
 for(const n of s.field.nodes){const original=base.get(n.key);if(!original)continue;assert.equal(n.n,original.n+(n.weatherBonus||0));if(n.weatherBonus)assert.equal(n.id,'mushroom');}
 assert.equal(ldWeatherId(JSON.parse(JSON.stringify(s))),'rain');s.field.nodes.find(n=>n.key==='target').claimed=true;
 assert.ok(completeFieldSegment(s));assert.ok(chooseFieldBranch(s,s.field.choices[0].choiceId));assert.equal(s.field.weatherId,'rain');assert.ok(s.field.nodes.every(n=>!n.weatherBonus||n.id==='mushroom'&&n.n<=3));
});
test('LD02 real market preserves prices, prior purchases and capacity cap',()=>{
 let found=false;
 for(let seed=0;seed<80;seed++){const s=start(seed),baseline=ensureDailyMarket({...s,cb3Trial:false,market:null}),m=ensureDailyMarket(s),id=LD_WEATHER[ldWeatherId(s)].ingredient;assert.deepEqual(Object.keys(m.goods),Object.keys(baseline.goods));
 for(const [k,g] of Object.entries(m.goods)){assert.equal(g.price,baseline.goods[k].price);assert.equal(g.initialStock,k===id?Math.min(10,baseline.goods[k].initialStock+1):baseline.goods[k].initialStock);if(g.weatherBonus){found=true;assert.equal(k,id);assert.ok(purchase(s,k,1));const remaining=g.stock;assert.equal(ensureDailyMarket(s).goods[k].stock,remaining);assert.equal(ensureDailyMarket(JSON.parse(JSON.stringify(s))).goods[k].stock,remaining);}}
 }
 assert.ok(found);
});
test('LD02 actual service keeps guests and freeze, applies real food fit only on ordinary evenings',()=>{
 const s=start();const plan=serviceDayPlan(s),neutral=serviceDayPlan({...s,cb3Trial:false});assert.equal(plan.weatherId,'rain');assert.equal(plan.count,neutral.count);assert.deepEqual(plan.guests,neutral.guests);
 s.phase='service';assert.ok(createService(s));assert.equal(s.service.weatherId,'rain');assert.equal(s.service.weatherActive,true);
 const simple=newGame(15740);simple.day=2;simple.cb3Trial=true;simple.menu=['chicken_stew'];simple.service={orders:[],events:[],scenarioSeed:99,weatherId:'rain',weatherActive:true};
 const base=JSON.parse(JSON.stringify(simple));base.service.weatherActive=false;
 const a=selectArrivalDish(simple,{id:'test',segment:'adventurer'}),b=selectArrivalDish(base,{id:'test',segment:'adventurer'});assert.equal(a.id,'chicken_stew');assert.equal(a.score,Math.min(100,b.score+8));assert.ok(a.score>b.score);
 simple.service.ratingAttempt=true;assert.equal(selectArrivalDish(simple,{id:'test',segment:'adventurer'}).score,b.score);
 assert.equal(ldWeatherFit('rain',RECIPES.chicken_stew),8);assert.equal(ldWeatherFit('rain',RECIPES.veg_stir),0);assert.equal(ldWeatherFit('clear',RECIPES.veg_stir),8);
});
