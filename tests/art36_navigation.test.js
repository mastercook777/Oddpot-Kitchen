import test from 'node:test';
import assert from 'node:assert/strict';
import {mazeRoom} from '../src/kiln_maze.js';
import {mazeJournal,miniMaze} from '../src/maze_ui.js';
import {finalPage} from '../src/finale_ui.js';
import {newCB3Trial} from '../src/engine.js';

const start=()=>({...mazeRoom(),enemies:[],pos:{x:9,y:12}});
test('ART36 • atlas shows only discovered rooms and their neighbours',()=>{
 const f=start(),copy=structuredClone(f);
 assert.match(miniMaze(f),/data-cook/);
 const route=mazeJournal(f,'route');
 assert.match(route,/山涧古渡/);
 assert.match(route,/data-act="fin-route-hub"[^>]*disabled/);
 assert.doesNotMatch(route,/fin-route-forge|fin-route-boss|分火中庭/);
 assert.deepEqual(f,copy);
});
test('ART36 • journal routes home along explored passages and changes after the bolt is pulled',()=>{
 const f=start();
 Object.assign(f.maze.visited,{hub:true,mill:true,forge:true,gallery:true});
 Object.assign(f.maze.flags,{bridge:true,coal:true,sun:true});
 f.maze.id='gallery';
 assert.match(mazeJournal(f,'route-entry'),/回廊 › 地窖 › 工坊 › 中庭 › 古渡/);
 f.maze.flags.shortcut=true;
 assert.match(mazeJournal(f,'route-entry'),/回廊 › 中庭 › 古渡/);
});
test('ART36 • the new and old repeat routes offer an explicit choice. Scenes have no illustration dependencies',()=>{
 const game=newCB3Trial();game.encore35=true;
 assert.match(finalPage(game,'legacy'),/fin-fresh/);
 assert.match(finalPage(game,'legacy'),/fin-back/);
 for(const page of ['desk','ink','chart','hammer','ladle','twin','beast','rest','sky','home']){
  const view=finalPage(game,page);
  assert.doesNotMatch(view,/\.webp|\.jpg|fin-plate|art35-map/);
  assert.equal(view.includes('id="fin-world"'),['rest','sky','home'].includes(page));
 }
});
