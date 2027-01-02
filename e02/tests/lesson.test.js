import {test} from 'node:test';import assert from 'node:assert/strict';import {fresh,add,remove,duration,total,normalizeDraft,draftStore} from '../js/lesson.js';
test('repeat pose unique IDs',()=>{let d=add(add(fresh(),'tadasana'),'tadasana');assert.equal(d.entries.length,2);assert.notEqual(d.entries[0].id,d.entries[1].id);assert.equal(total(d),120)});
test('unknown pose ignored',()=>{let d=fresh();assert.equal(add(d,'bad'),d)});
test('duration and remove',()=>{let d=add(fresh(),'tadasana');d=duration(d,1,30);assert.equal(total(d),30);assert.equal(duration(d,1,-1),d);assert.equal(total(remove(d,1)),0)});
test('normalize malformed entries',()=>{let d=normalizeDraft({mode:'bad',entries:[null,{id:1,poseId:'bad',seconds:1},{id:2,poseId:'tadasana',seconds:20},{id:2,poseId:'tadasana',seconds:20}]});assert.equal(d.mode,'free');assert.equal(d.entries.length,1);assert.equal(d.nextId,3)});
test('storage roundtrip',()=>{let v;let s=draftStore({getItem:()=>v,setItem:(k,x)=>v=x});let d=add(fresh('theme'),'tadasana');assert.equal(s.save(d),true);assert.deepEqual(s.load(),d)});
test('blocked storage',()=>{let s=draftStore({getItem(){throw Error()},setItem(){throw Error()}});assert.deepEqual(s.load(),fresh());assert.equal(s.save(fresh()),false)});
