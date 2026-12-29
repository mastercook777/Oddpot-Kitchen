// The reel is gap-padded, so every gesture below is relative to its own
// decoded cue. Capital vowels include a brief closed lip before release.
// A group ends at a breath, where the actor returns to the current expression.
const beats={
 mushroom:[[390,760,'aA'],[1110,2030,'iauaia'],[2370,2960,'aaoE'],[3540,4200,'oaaa'],[4720,6120,'uAeOueAoa']],
 pack:[[520,1030,'aa'],[1430,2680,'eaiiai'],[3020,4000,'aaoiio'],[4730,5660,'iaaoa'],[5950,6880,'oeeiiu']],
 pan:[[620,1610,'iaaiai'],[2060,2920,'ooeEiuo'],[3580,4100,'aaA'],[4320,5100,'auoao']],
 knock:[[750,1120,'ie'],[1690,2280,'aaeA'],[2980,3880,'oAeiea'],[4240,4850,'aaia'],[5200,6100,'uaaEie']],
 recognize:[[490,1090,'ia'],[1540,1720,'e'],[2240,3870,'aeooeaeaaa'],[4080,5150,'eoiaaeioa']],
 parcel:[[490,670,'i'],[1150,1870,'ieio'],[2310,3380,'aoaeoia'],[3820,4480,'oeaa'],[4740,5390,'eeae'],[5590,6360,'iiAae']],
 rest:[[650,1630,'aoaaEeue'],[1880,2050,'a'],[2490,2810,'oee'],[3720,4590,'uiAao']],
 warm:[[570,1850,'aaoa'],[2300,3610,'aIaoaeaaA']],
 tomorrow:[[850,1340,'aaa'],[1760,2320,'Iaa'],[2600,3030,'aa']],
 early:[[620,1070,'aA'],[1610,2050,'a'],[2520,3720,'iEeeaeeA']],
 delivery:[[490,1000,'eEa'],[1670,2900,'iaUuooa']],
 home:[[700,1380,'AaAu'],[1680,2340,'oeai'],[2950,3870,'oiea'],[4430,5580,'oeeuaeia']],
 roles:[[370,1200,'aaAoEA'],[1730,2270,'ioa'],[2550,3060,'oao'],[3670,4050,'aA'],[4570,5580,'AUoaoae'],[5840,6190,'aa']],
 carry:[[450,1040,'ieoA'],[1270,2010,'aiuo'],[2300,3080,'oioaoa'],[3350,4220,'Aeaiee']],
 welcome:[[710,1200,'aii'],[1510,1930,'ia'],[2920,3390,'ao'],[4230,4670,'ua'],[4880,5820,'ioiaii'],[6350,7430,'Ieuoei'],[8080,8620,'ieo'],[8960,9610,'ieo']],
 'early-new':[[490,1020,'aAa'],[1290,1920,'oaaa'],[2140,3300,'aeaAaUoo'],[3680,4670,'ioiEaeia']],
 'delivery-new':[[1040,1680,'ia'],[2370,4560,'eaAeiaaaaiiia']],
 'roles-alone':[[1120,2510,'aiaUaiiaa'],[2840,4650,'AoAeaoaeeoa']],
 'welcome-alone':[[650,2050,'aiauueia'],[2420,2890,'ia'],[3300,4480,'iaiiiii']]
};

export function friendMouth(shot,spokenAt,page){
 if(!Number.isFinite(spokenAt)||spokenAt<0)return '';
 const cue=page?.variant||shot;
 if(cue!==shot&&!cue.startsWith(shot+'-'))return '';
 // Reuse only the spoken portion of the two returning phrases.
 const track=cue==='promise'?beats.tomorrow:cue==='sunup'&&spokenAt<2.26?beats.early:beats[cue];
 if(!Array.isArray(track))return '';
 const ms=spokenAt*1000;
 for(const [from,to,shapes] of track){
  if(ms<from)break;
  if(ms>=to)continue;
  const unit=(ms-from)*shapes.length/(to-from),index=Math.floor(unit);
  const letter=shapes[index],vowel=letter.toLowerCase();
  if(letter!==vowel&&unit-index<.29)return 'm';
  return vowel;
 }
 return '';
}
