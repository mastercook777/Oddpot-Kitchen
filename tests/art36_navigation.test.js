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
 assert.match(route,/林间古渡/);
 assert.match(route,/data-act="fin-route-hub"[^>]*disabled/);
 assert.doesNotMatch(route,/fin-route-forge|fin-route-boss|候行大厅/);
 assert.deepEqual(f,copy);
});
test('ART36 • journal routes home along explored passages and changes after the bolt is pulled',()=>{
 const f=start();
 Object.assign(f.maze.visited,{hub:true,mill:true,forge:true,gallery:true});
 Object.assign(f.maze.flags,{bridge:true,coal:true,sun:true});
 f.maze.id='gallery';
 assert.match(mazeJournal(f,'route-entry'),/回廊 › 机房 › 工坊 › 大厅 › 古渡/);
 f.maze.flags.shortcut=true;
 assert.match(mazeJournal(f,'route-entry'),/回廊 › 大厅 › 古渡/);
});
test('ART36 • the new and old repeat routes offer an explicit choice. Scenes have no illustration dependencies',()=>{
 const game=newCB3Trial();game.encore35=true;
 assert.match(finalPage(game,'legacy'),/fin-fresh/);
 assert.match(finalPage(game,'legacy'),/fin-back/);
 for(const page of ['desk','ink','chart','hammer','ladle','twin','beast','rest','sky','home']){
  const view=finalPage(game,page);
  // The small speaking bust is the only allowed raster in these shots.
  assert.doesNotMatch(view.replace(/src="[^"]*\/assets\/portraits\/[a-z0-9_]+\.webp"/g,''),/\.webp|\.jpg|fin-plate|art35-map/);
  assert.equal(view.includes('id="fin-world"'),['rest','sky','home'].includes(page));
 }
});
