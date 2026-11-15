import test from 'node:test';
import assert from 'node:assert/strict';
import {groupMapPoints} from '../src/map-layout.js';
test('密集屏幕点合为一组，远处机位保持独立，不遗漏任何机位',()=>{
 const points=[{id:'a',x:0,y:0},{id:'b',x:30,y:10},{id:'c',x:130,y:0}];
 assert.deepEqual(groupMapPoints(points).map(g=>g.map(p=>p.id)),[['a','b'],['c']]);
});
test('放大后有足够间距的机位恢复独立，相同坐标仍可组合选择',()=>{
 assert.equal(groupMapPoints([{id:'a',x:0,y:0},{id:'b',x:90,y:0}]).length,2);
 assert.equal(groupMapPoints([{id:'a',x:20,y:20},{id:'b',x:20,y:20}])[0].length,2);
});
test('链状相邻点不会在两组之间产生遮挡，空筛选返回空组',()=>{
 assert.deepEqual(groupMapPoints([{id:'a',x:0,y:0},{id:'b',x:50,y:0},{id:'c',x:100,y:0}]).map(g=>g.map(p=>p.id)),[['a','b','c']]);
 assert.deepEqual(groupMapPoints([]),[]);
});

test('聚合中心也不会盖住被周围点包围的独立机位',()=>{
 const ring=Array.from({length:24},(_,i)=>({id:String(i),x:70*Math.cos(i*Math.PI/12),y:70*Math.sin(i*Math.PI/12)}));
 assert.equal(groupMapPoints([...ring,{id:'center',x:0,y:0}]).length,1);
});
