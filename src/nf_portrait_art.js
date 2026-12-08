// NF01 original transparent, waist-up dialogue silhouettes. No external art.
// Illustrative production prototypes, not final hand-painted expression sheets.
const NF_BUST_PALETTES={
 raccoon:['#8d8985','#4a4241','#ede0c9','#557b65'],rabbit:['#c9aa91','#846252','#f8e9cf','#557b64'],boar:['#a77557','#643c36','#edbf9e','#946543'],otter:['#976e50','#654b3e','#f3d2ac','#58828a'],mushroom:['#e6caa8','#9c4e5c','#fff0d2','#718b54'],owl:['#927b5d','#53433b','#f2dfbb','#526c83'],red_panda:['#c66e42','#533b37','#faebce','#618459'],dwarf:['#e5b68c','#965333','#f7dfba','#587968'],deer:['#c19b73','#69523b','#f0d8ae','#69865d']
};
const nfP=(d,fill,stroke='#594737',w=2.4)=>'<path d="'+d+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round"/>';
const nfE=(x,y,rx,ry,fill,stroke='none',w=2)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+w+'"/>';
const nfC=(x,y,r,fill)=>nfE(x,y,r,r,fill);
const nfInk='#463931';
function nfEyes(y=95,x=80,spread=18){return [-1,1].map(k=>nfE(x+k*spread,y,4.1,6.4,'#39332c')+nfC(x+k*spread-1,y-2,1.5,'#fff3d7')).join('');}
function nfSmile(y=115){return nfP('M69 '+y+' Q80 '+(y+10)+' 91 '+y,'none',nfInk,2.5);}
function nfKettBust(){return [
 nfP('M11 218 Q13 164 43 153 L59 145 100 145 Q144 156 153 218Z','#35585b'),
 nfP('M11 218 Q16 171 41 165 L52 207 40 218Z','#284648'),
 nfP('M153 218 Q146 174 121 164 L108 218Z','#254648'),
 nfP('M57 136 L56 157 80 183 104 155 101 133Z','#e2af86'),
 nfP('M40 158 L59 148 80 176 60 201 35 185Z','#c0a276'),
 nfP('M120 158 L101 148 80 176 100 201 125 185Z','#ac8659'),
 nfP('M60 147 Q80 158 100 147 L103 159 80 184 53 159Z','#ad483e'),
 nfP('M74 167 L56 213 80 204 89 175Z','#cc6250'),
 nfP('M100 168 L63 218 76 218 120 171Z','#805438'),
 nfC(103,192,6,'#d3ad63'),
 nfP('M38 72 Q35 45 63 35 103 20 127 62 L125 103 Q114 136 82 142 47 137 36 103Z','#e8bb91'),
 nfP('M38 75 Q21 71 26 92 Q28 107 40 103 M124 75 Q141 71 136 92 Q134 107 122 103','#d8a77b'),
 nfP('M36 78 Q29 48 49 36 Q70 20 101 37 L126 28 116 48 146 37 126 65 141 63 126 83 109 79 107 60 Q83 76 61 61 L51 82 43 69Z','#774934'),
 nfP('M47 44 Q67 29 90 37 L79 47 57 56Z','#ac7648','none'),
 nfP('M35 52 Q25 32 40 23 Q30 8 54 5 Q77 2 83 19 Q104 9 111 29 Q108 43 94 48 Q59 58 35 52Z','#e9dfbd'),
 nfP('M37 50 Q67 60 97 47 L94 57 Q65 65 36 57Z','#c6aa7c'),
 nfP('M43 25 Q56 17 65 26 M83 22 Q94 22 96 33','none','#b9a17c',2),
 nfP('M49 84 Q59 78 68 82 M91 82 Q101 78 111 82','none','#70462f',4),
 nfEyes(96,80,20),nfE(51,110,7,3.4,'#d38e72'),nfE(109,110,7,3.4,'#d38e72'),
 nfP('M78 96 Q73 106 81 108','none','#bb825e',2),
 nfP('M66 117 Q82 127 99 114 Q96 132 82 132 Q70 130 66 117Z','#704635'),
 nfP('M68 118 Q82 123 97 116 L94 123 Q80 127 72 122Z','#fff1ce','none'),
 nfP('M22 211 L31 191 M131 196 L140 214','none','#7da097',2)
 ].join('');}
function nfMushroomBust(staff=false){return [
 nfP('M19 220 Q21 169 49 150 L111 150 Q143 169 145 220Z',staff?'#67875a':'#99614d'),
 nfP('M41 154 L55 156 67 220 48 220Z','#eed4a9'),nfP('M118 154 L106 156 96 220 113 220Z','#eed4a9'),
 nfP('M57 170 Q80 185 103 170 L110 220 51 220Z',staff?'#c8c6a1':'#d5ad74'),
 nfP('M38 79 Q28 115 47 142 Q80 166 113 142 Q132 116 122 79Z','#ead1aa'),
 nfP('M12 81 Q15 48 41 22 Q61 2 90 9 Q136 15 148 75 Q137 94 111 97 L47 97 Q21 95 12 81Z',staff?'#86604f':'#af5564'),
 nfP('M15 81 Q78 105 145 78 Q139 99 120 103 Q77 119 36 100Z','#c8927a'),
 nfE(44,43,13,8,'#f7e3b5'),nfE(84,23,15,8,'#f7e3b5'),nfE(119,49,12,9,'#f7e3b5'),nfE(75,68,11,6,'#f7e3b5'),
 nfP('M20 76 Q50 86 72 87','none','#dc9293',3),
 nfEyes(120),nfE(51,133,6,3,'#d29b80'),nfE(109,133,6,3,'#d29b80'),nfSmile(137),
 nfP('M62 197 Q79 204 99 197 L96 216 65 216Z','#f0d1a0','#a98156',2)
 ].join('');}
function nfSlimeBust(){return [
 nfP('M15 220 Q11 190 22 171 Q35 151 38 144 Q18 121 21 92 Q27 49 62 32 Q101 13 129 54 Q147 83 137 119 Q130 143 119 153 Q146 177 150 220Z','#56ad99','#335e5b',3),
 nfP('M28 202 Q28 174 54 153 Q35 121 38 92 Q44 55 78 47 Q113 41 127 70 Q105 36 65 53 Q19 82 39 124 Q51 146 58 150 Q42 174 42 213Z','#8fd1b0','none'),
 nfP('M26 199 Q82 219 137 199 L150 220 15 220Z','#428c84','none'),
 nfE(57,79,12,19,'#c3e9ca'),nfE(72,61,5,7,'#e7f4d6'),nfEyes(104,80,22),nfSmile(125),
 nfE(46,120,8,4,'#a5d8b3'),nfE(113,120,8,4,'#a5d8b3'),
 nfP('M46 157 Q80 174 114 157 L111 171 Q80 184 49 171Z','#bca574'),nfC(80,174,6,'#f0ce84')
 ].join('');}
function nfAnimalBust(kind,staff=true){const [fur,dark,cream,coat]=NF_BUST_PALETTES[kind];const a=[];
 a.push(nfP('M9 220 Q12 173 43 153 L57 145 104 145 Q142 157 151 220Z',coat),nfP('M13 220 L26 174 43 164 48 220Z',dark),nfP('M147 220 L134 174 118 164 112 220Z',dark));
 if(kind==='dwarf'){a.push(nfP('M32 76 Q25 42 54 31 Q79 16 110 33 Q135 50 128 95 L119 123 Q101 142 80 142 Q53 140 36 120Z',fur),nfP('M33 83 Q41 64 49 77 L49 107 Q61 118 72 104 L80 108 89 104 Q100 120 111 107 L113 76 Q128 66 128 84 L124 139 Q106 160 80 166 Q48 156 36 139Z',dark),nfP('M56 132 Q80 146 105 131 L96 152 80 160 64 152Z','#bf7846'),nfEyes(88,80,19),nfE(80,102,9,6,fur,dark),nfSmile(116));if(!staff)a.push(nfP('M31 63 Q32 31 80 24 Q128 31 129 63 L129 76 31 76Z','#9b9b87'),nfP('M34 55 Q20 49 14 24 Q8 46 17 66 L34 72Z',cream),nfP('M126 55 Q141 49 146 24 Q153 48 143 66 L126 72Z',cream),nfP('M73 26 L87 26 87 76 73 76Z','#d7b978'),nfP('M31 67 L129 67 129 78 31 78Z','#66584b'));}
 else {
 if(kind==='rabbit'){a.push(nfP('M46 74 Q25 13 42 6 Q59 4 67 73Z',fur),nfP('M89 72 Q96 2 115 8 Q133 17 109 76Z',fur),nfP('M47 55 Q36 19 43 17 Q53 26 58 64Z','#c58d86','none'),nfP('M102 64 Q109 17 115 19 Q120 33 109 61Z','#c58d86','none'));}
 else if(kind==='deer'){a.push(nfP('M51 59 L43 19 25 8 M43 34 L23 29 M109 59 L117 19 135 8 M117 34 L137 29','none','#80603f',7),nfP('M43 82 Q8 44 17 39 Q45 41 58 69Z',fur),nfP('M117 82 Q152 44 143 39 Q115 41 102 69Z',fur));}
 else {const r=kind==='boar'?15:19;a.push(nfE(40,65,r,r+4,fur,dark,2.5),nfE(120,65,r,r+4,fur,dark,2.5),nfE(40,65,r*.56,r*.7,dark),nfE(120,65,r*.56,r*.7,dark));}
 a.push(nfP('M31 94 Q30 56 57 49 Q83 40 109 51 Q132 64 130 104 Q126 137 99 149 Q78 158 57 148 Q30 136 31 94Z',fur));
 if(kind==='raccoon'||kind==='red_panda'){a.push(nfP('M38 83 Q60 68 78 96 Q59 116 36 108Z',dark,'none'),nfP('M122 83 Q100 68 82 96 Q101 116 124 108Z',dark,'none'));}
 if(kind==='owl'){a.push(nfE(61,95,22,27,cream),nfE(99,95,22,27,cream),nfEyes(97),nfP('M73 113 L87 113 80 128Z','#d4a353',dark));}
 else if(kind==='boar'){a.push(nfEyes(91),nfE(80,119,26,16,cream,dark),nfE(70,118,4,5,dark),nfE(90,118,4,5,dark),nfP('M54 127 Q40 111 44 104 L56 118Z','#f6e4c4'),nfP('M106 127 Q120 111 116 104 L104 118Z','#f6e4c4'));}
 else {a.push(nfE(80,120,30,22,cream),nfEyes(97),nfP('M73 111 Q80 106 87 111 L80 118Z',dark,'none'),nfSmile(124));}
 }
 if(staff){a.push(nfP('M44 160 L59 158 67 220 52 220Z',cream),nfP('M116 160 L101 158 93 220 108 220Z',cream),nfP('M55 184 Q80 194 105 184 L111 220 49 220Z','#d8c5a0'),nfP('M61 204 L99 204 97 219 63 219Z','#b59a6c','none'));}
 else {a.push(nfP('M46 159 L59 154 80 175 101 154 114 159 100 184 80 177 60 184Z','#c6a15f'),nfP('M104 168 L68 220 79 220 115 172Z','#775239'),nfC(105,182,6,'#dfb766'));}
 return a.join('');
}

function nfAppraiserBust(){return [
 nfP('M8 220 Q11 166 44 151 L57 140 H104 L120 153 Q149 170 153 220Z','#394b3c'),nfP('M12 219 L27 173 43 158 54 219Z','#29382f'),nfP('M148 219 L132 173 117 158 104 219Z','#29382f'),
 nfP('M49 149 L80 173 111 149 100 213 59 213Z','#bca879'),nfP('M45 151 L62 149 79 174 57 195 38 165Z','#677451'),nfP('M115 151 L98 149 81 174 103 195 122 165Z','#677451'),
 nfP('M31 95 Q23 69 36 47 L31 25 59 44 Q80 29 101 44 L129 25 124 47 Q139 69 130 98 L121 134 Q104 154 80 155 Q49 154 37 131Z','#80664e'),
 nfE(59,92,24,28,'#e8d6af'),nfE(101,92,24,28,'#e8d6af'),nfP('M38 75 L55 63 73 74 M122 75 L105 63 87 74','none','#544638',5),
 nfEyes(94,80,20),nfE(59,94,21,18,'none','#a8894b',3),nfE(101,94,21,18,'none','#a8894b',3),nfP('M79 94 L81 94','none','#a8894b',4),
 nfP('M73 112 L87 112 80 128Z','#c9964b'),nfP('M38 123 L48 137 61 147 M122 123 L112 137 99 147','none','#bda381',3),
 nfC(109,176,8,'#c5a361'),nfP('M109 170 L111 175 117 176 112 179 109 184 106 179 101 176 107 175Z','#f0d89b','none'),
 nfP('M23 188 L62 180 70 218 31 220Z','#755038'),nfP('M27 187 L59 183 63 212 32 218Z','#e7d4aa'),nfP('M30 192 L57 187 M32 198 L58 193 M34 204 L60 199','none','#90784e',1.5),nfE(26,207,12,8,'#80664e','#4a392e')
 ].join('');}
// NF02B: named, approved raster portraits; species alone never implies identity.
const NF02B_URLS={kett:new URL('../assets/portraits/kett_bust_neutral_v1.webp',import.meta.url).href,ami:new URL('../assets/portraits/ami_bust_neutral_v1.webp',import.meta.url).href,boro:new URL('../assets/portraits/boro_bust_neutral_v1.webp',import.meta.url).href,bobo:new URL('../assets/portraits/bobo_bust_neutral_v1.webp',import.meta.url).href,raccoon:new URL('../assets/portraits/raccoon_bust_neutral_v1.webp',import.meta.url).href,rabbit:new URL('../assets/portraits/rabbit_bust_neutral_v1.webp',import.meta.url).href,boar:new URL('../assets/portraits/boar_bust_neutral_v1.webp',import.meta.url).href,otter:new URL('../assets/portraits/otter_bust_neutral_v1.webp',import.meta.url).href,owl:new URL('../assets/portraits/owl_bust_neutral_v1.webp',import.meta.url).href,mushroom:new URL('../assets/portraits/mushroom_bust_neutral_v1.webp',import.meta.url).href,red_panda:new URL('../assets/portraits/red_panda_bust_neutral_v1.webp',import.meta.url).href,dwarf:new URL('../assets/portraits/dwarf_bust_neutral_v1.webp',import.meta.url).href,deer:new URL('../assets/portraits/deer_bust_neutral_v1.webp',import.meta.url).href,hearth_appraiser:new URL('../assets/portraits/hearth_appraiser_bust_neutral_v1.webp',import.meta.url).href};
const NF02B_IDENTITIES=Object.freeze({chef:['主厨','kett'],family:['阿米','ami'],adventurer:['伯罗','boro'],regular:['啵啵','bobo'],raccoon:['阿火','raccoon'],rabbit:['小芽','rabbit'],boar:['小炭','boar'],otter:['泡泡','otter'],owl:['咕咕','owl'],mushroom:['伞伞','mushroom'],red_panda:['栗栗','red_panda'],dwarf:['铁栗','dwarf'],deer:['苔芽','deer'],appraiser:['评鉴师','hearth_appraiser']});
export function nfPortraitAsset(kind,speaker,actorId){
 const p=Object.hasOwn(NF02B_IDENTITIES,kind)?NF02B_IDENTITIES[kind]:null;
 return p&&(actorId?actorId===p[1]:speaker===p[0])?p[1]:null;
}
export function nfPortraitMarkup(kind,speaker,actorId,managed=false){
 let art='';if(kind==='appraiser'&&speaker==='评鉴师')art=nfAppraiserBust();else if(kind==='chef')art=nfKettBust();else if(kind==='family')art=nfMushroomBust();else if(kind==='regular')art=nfSlimeBust();else if(kind==='adventurer')art=nfAnimalBust('dwarf',false);else if(kind==='mushroom')art=nfMushroomBust(true);else if(Object.hasOwn(NF_BUST_PALETTES,kind))art=nfAnimalBust(kind);else return '';
 const fallback='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 220" data-nf-portrait="'+kind+'" aria-hidden="true" focusable="false">'+art+'</svg>';
 const asset=nfPortraitAsset(kind,speaker,actorId);if(!asset)return fallback;
 if(managed)return '<span data-nf-managed="'+asset+'" data-nf-kind="'+kind+'" class="nf-raster-fallback">'+fallback+'</span>';
 return '<img data-nf-portrait="'+kind+'" data-nf-asset="'+asset+'" src="'+NF02B_URLS[asset]+'" alt="" width="768" height="1024" decoding="async" onerror="this.hidden=true;this.nextElementSibling.hidden=false"><span class="nf-raster-fallback" hidden>'+fallback+'</span>';
}

// ART21: retain decoded image elements and prioritize the actual dialogue cast.
const NF21_LIMIT=4,NF21_PARALLEL=2;
const nf21Cache=new Map(),nf21Failed=new Map(),nf21Slots=new Map();
let nf21Queue=[],nf21Busy=0;
const nf21Stats={requests:0,decoded:0,reused:0,failed:0};
function nf21Show(id){
 const record=nf21Cache.get(id),slot=nf21Slots.get(id);
 if(!record?.ready||!slot?.isConnected)return;
 const img=record.img;img.dataset.nfPortrait=slot.dataset.nfKind;img.dataset.nfAsset=id;
 img.alt='';img.width=768;img.height=1024;
 slot.replaceWith(img);nf21Slots.delete(id);
}
function nf21Drain(){
 if(globalThis.document?.hidden||typeof globalThis.Image!=='function')return;
 while(nf21Busy<NF21_PARALLEL&&nf21Queue.length){
  const id=nf21Queue.shift();
  if(nf21Cache.has(id)||Date.now()-(nf21Failed.get(id)||0)<1200)continue;
  if(nf21Cache.size>=NF21_LIMIT){
   const evict=[...nf21Cache].find(([key,v])=>v.ready&&!v.img.isConnected&&!nf21Slots.get(key)?.isConnected);
   if(!evict){nf21Queue.unshift(id);return;}nf21Cache.delete(evict[0]);
  }
  const img=new globalThis.Image(),record={img,ready:false};nf21Cache.set(id,record);nf21Busy++;nf21Stats.requests++;
  let finished=false;
  const done=ok=>{if(finished)return;finished=true;img.onload=null;img.onerror=null;nf21Busy--;
   if(ok){record.ready=true;nf21Failed.delete(id);nf21Stats.decoded++;nf21Show(id);}
   else{nf21Cache.delete(id);nf21Failed.set(id,Date.now());nf21Stats.failed++;}
   nf21Drain();
  };
  img.onerror=()=>done(false);img.onload=()=>{try{if(typeof img.decode==='function'){Promise.resolve(img.decode()).then(()=>done(true),()=>done(false));return;}}catch{}done(true);};
  img.decoding='async';img.fetchPriority=nf21Slots.get(id)?.isConnected?'high':'auto';img.src=NF02B_URLS[id];
 }
}
export function nfWarmPortraits(lines=[]){
 if(globalThis.document?.hidden||typeof globalThis.Image!=='function')return;
 nf21Queue=[...new Set(lines.map(l=>nfPortraitAsset(l.sprite,l.speaker,l.actorId)).filter(Boolean))].slice(0,NF21_LIMIT);
 for(const id of nf21Queue){if(nf21Cache.has(id)){const record=nf21Cache.get(id);nf21Cache.delete(id);nf21Cache.set(id,record);}}
 nf21Drain();
}
export function nfMountPortraits(root){
 nf21Slots.clear();const pending=[];
 for(const slot of root.querySelectorAll('[data-nf-managed]')){
  const id=slot.dataset.nfManaged;if(!Object.hasOwn(NF02B_URLS,id))continue;
  nf21Slots.set(id,slot);const record=nf21Cache.get(id);
  if(record?.ready){nf21Stats.reused++;nf21Show(id);}
  else{if(record)record.img.fetchPriority='high';pending.push(id);}
 }
 nf21Queue=[...new Set([...pending,...nf21Queue])];nf21Drain();
}
export function nfPortraitLoadStats(){return {...nf21Stats,cached:nf21Cache.size,pending:nf21Busy};}
