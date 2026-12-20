import test from 'node:test';
import assert from 'node:assert/strict';
import {Match,FIELD as f} from '../src/game.js';
test('Original: 60-second round, reset and result',()=>{const m=new Match();for(let i=0;i<1801;i++)m.step(1/30);while(!m.ended)m.step(1/30);assert.equal(m.time,0);assert.equal(m.ended,true);m.reset();assert.equal(m.time,60);assert.equal(m.you,0);assert.equal(m.ended,false);});
test('Move and shoot toward opponent goal',()=>{const m=new Match();let x=m.p.x;m.step(1/120,{x:1});assert.ok(m.p.x>x);m.b.x=m.p.x+45;m.b.y=m.p.y;m.step(1/120,{kick:true});assert.ok(m.b.vx>500);});
test('Goal, one-second pause and kickoff',()=>{const m=new Match();m.b.x=f.r+f.gd;m.b.y=0;m.step(1/120);assert.equal(m.you,1);for(let i=0;i<122;i++)m.step(1/120);assert.equal(m.you,1);assert.ok(Math.abs(m.b.x)<5);});
test('AI goal and sideline rebound',()=>{const m=new Match();m.b.x=f.l-f.gd;m.b.y=0;m.step(.01);assert.equal(m.aiScore,1);m.reset();m.b.y=f.t+5;m.b.vy=-200;m.step(.01);assert.ok(m.b.vy>0);});
test('Input normalized, player held within boundaries',()=>{const m=new Match();for(let i=0;i<600;i++)m.step(1/120,{x:-5,y:-5});assert.ok(m.p.x>=f.l+m.p.r);assert.ok(m.p.y>=f.t+m.p.r);});
