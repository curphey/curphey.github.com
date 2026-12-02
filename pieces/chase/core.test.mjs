import assert from 'node:assert/strict';
import {Game,MAP,distances,walk,position} from './core.mjs';
assert(MAP.every(row=>row.length===19));assert.equal(distances(9,15).size,MAP.join('').replaceAll('#','').length);
const g=new Game(()=>.5);g.command('right');for(let i=0;i<5;i++)g.update(.04);assert.equal(g.player.x,10);assert.equal(g.score,10);assert(walk(g.player.x,g.player.y));
g.reset();g.player.x=1;g.player.y=1;g.command('left');for(let i=0;i<5;i++)g.update(.04);assert.equal(g.player.x,1); // Wall blocks movement; queued direction stays available.
g.reset();g.command('right');g.ghosts.forEach(e=>e.rest=100);g.dots=new Map([['10,15','o'],['11,15','.']]);for(let i=0;i<5;i++)g.update(.04);assert(g.power>6);assert.equal(g.score,50);
let ghost=g.ghosts[0];Object.assign(ghost,{x:g.player.x,y:g.player.y,next:g.player.next,progress:g.player.progress,rest:0});g.update(.001);assert.equal(g.score,250);assert.equal(g.lives,3);assert(ghost.rest>0);
g.reset();g.command('right');Object.assign(g.ghosts[0],{x:9,y:15,rest:0});g.update(.001);assert.equal(g.lives,2);assert.equal(g.moving,false);assert(g.delay>0);
g.delay=0;g.lives=1;g.command('right');Object.assign(g.ghosts[0],{x:9,y:15,rest:0});g.update(.001);assert(g.over);g.reset();assert.equal(g.lives,3);assert.equal(g.score,0);
g.ghosts.forEach(e=>e.rest=100);g.dots=new Map([['10,15','.']]);g.command('right');for(let i=0;i<5;i++)g.update(.04);assert(g.clear);assert.equal(g.score,510);for(let i=0;i<40;i++)g.update(.04);assert.equal(g.level,2);assert(g.dots.size>100);
console.log('Maze connectivity, movement, walls, pellets, power-ups, ghost capture, life loss, game over, restart and level progression passed.');
