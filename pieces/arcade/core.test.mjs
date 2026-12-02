import assert from 'node:assert/strict';
import {Game} from './core.mjs';
const g=new Game(()=>.5);assert.equal(g.enemies.length,28);const e=g.enemies[0];g.shots.push({x:e.x+5,y:e.y+10,w:4,h:14});g.update(.001);assert.equal(g.score,40);assert.equal(g.enemies.length,27);
g.bombs.push({...g.ship});g.update(.001);assert.equal(g.lives,2);g.bombs.push({...g.ship});g.update(.001);assert.equal(g.lives,2);
g.invulnerable=0;g.lives=1;g.bombs.push({...g.ship});g.update(.001);assert.equal(g.over,true);g.reset();assert.equal(g.lives,3);assert.equal(g.score,0);
g.enemies=[];g.update(.01);assert.equal(g.score,100);for(let i=0;i<40;i++)g.update(.05);assert.equal(g.wave,2);assert.equal(g.enemies.length,28);
g.enemies[0].y=550;g.update(.01);assert.equal(g.over,true);console.log('Combat, invulnerability, game over, reset, wave progression and invasion checks passed.');
