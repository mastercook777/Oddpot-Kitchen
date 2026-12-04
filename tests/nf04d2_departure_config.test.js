
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const app=readFileSync(new URL('../src/app.js',import.meta.url),'utf8');
const code=app.slice(app.indexOf('let nf04d2Config=null;'),app.indexOf('function nfCrewLifeMarker(){'));
function fixture(){
 const game={cb3Trial:true,phase:'field',field:null,nfCompanionDraft:null,weapon:'WOK',world:'hearth',partners:['raccoon','boar'],weapons:['WOK','POT','GRILL']};
 return new Function('game', "let overlay='',ui2Back='',renders=0; const render=()=>renders++; const formalCBChapter=()=>true,activeWorld=s=>s.world,fieldWeaponChoices=s=>s.weapons.map(type=>({type,level:1})),z2c2WeaponText=type=>({name:type,flavor:''}),selectedFieldWeaponType=s=>s.weapon,nfFieldCompanionAvailable=(s,id)=>s.partners.includes(id),nfSelectedCompanion=()=>game.partners.includes(game.nfCompanionDraft)?game.nfCompanionDraft:null,selectFieldWeapon=(s,id)=>{s.weapon=id;return true};"+code+";return {game,act:nf04d2ConfigAction,options:nf04d2Options,close:()=>{nf04d2Config=null;overlay=''},state:()=>({overlay,config:nf04d2Config,renders})};")(game);
}
test('NF04D2 configuration draft is transient until confirmation',()=>{
 const f=fixture();f.act('nf04d2-party');f.act('nf04d2-pick:raccoon');assert.equal(f.game.nfCompanionDraft,null);f.close();assert.equal(f.game.nfCompanionDraft,null);
 f.act('nf04d2-party');f.act('nf04d2-pick:boar');f.act('nf04d2-confirm');assert.equal(f.game.nfCompanionDraft,'boar');assert.equal(f.state().overlay,'');const before=f.state().renders;f.act('nf04d2-confirm');assert.equal(f.state().renders,before);
 f.act('nf04d2-party');f.act('nf04d2-pick:solo');f.act('nf04d2-confirm');assert.equal(f.game.nfCompanionDraft,null);
});
test('NF04D2 checks eligibility again at confirmation and isolates old worlds',()=>{
 const f=fixture();f.act('nf04d2-weapon');f.act('nf04d2-pick:GRILL');assert.equal(f.game.weapon,'WOK');f.game.weapons.pop();f.act('nf04d2-confirm');assert.equal(f.game.weapon,'WOK');f.close();f.act('nf04d2-weapon');f.act('nf04d2-pick:POT');f.act('nf04d2-confirm');assert.equal(f.game.weapon,'POT');
 f.act('nf04d2-party');f.act('nf04d2-pick:boar');f.game.partners.pop();f.act('nf04d2-confirm');assert.equal(f.game.nfCompanionDraft,null);f.close();f.game.partners=[];assert.deepEqual(f.options('party'),[]);f.act('nf04d2-party');assert.equal(f.state().overlay,'');
 f.game.world='cloud';assert.deepEqual(f.options('weapon'),[]);f.game.world='hearth';f.game.field={};assert.deepEqual(f.options('weapon'),[]);
});
