import test from 'node:test';
import assert from 'node:assert/strict';
import {westLakeSpots,exploreSpots,exploreSources} from '../src/explore-data.js';
import {selectSpots} from '../src/catalog.js';
import {mapLocations} from '../src/map-locations.js';
import {translateText,searchSpots} from '../src/i18n.js';
test('探索地图新增六处西湖机位及推荐月份，原18处保留',()=>{
 assert.equal(exploreSpots.length,33);assert.equal(new Set(exploreSpots.map(s=>s.id)).size,33);
 assert.deepEqual(westLakeSpots.map(s=>s.id),['yuhuwan','wuguitan','huagang','liulang','jixian','sudi']);
 assert.ok(selectSpots(exploreSpots,{month:4}).some(s=>s.id==='huagang'));
 assert.ok(!selectSpots(exploreSpots,{month:1}).some(s=>s.id==='huagang'));
 assert.ok(selectSpots(exploreSpots,{month:3}).some(s=>s.id==='sudi'));
 for(const s of westLakeSpots){assert.ok(mapLocations[s.id]);assert.ok(exploreSources[s.source]);for(const k of ['name','area','subject','window','time','light','frame','phone','tip','access']){assert.ok(s[k]);assert.notEqual(translateText(s[k],'en'),s[k],s.id+'/'+k);}assert.ok(s.months.every(m=>m>=1&&m<=12));assert.equal(s.photo,undefined);}
 assert.ok(searchSpots(exploreSpots,{query:'Yuhu',locale:'en'}).some(s=>s.id==='yuhuwan'));
});

import {quyuanSpots} from '../src/explore-data.js';
test('曲院风荷增加独立建筑桥廊机位，条件景观不误写为全年保证',()=>{
 assert.deepEqual(quyuanSpots.map(s=>s.id),['quyuan-zhanbi','quyuan-liaoting','quyuan-yudai']);
 assert.ok(selectSpots(exploreSpots,{month:5}).some(s=>s.id==='quyuan-liaoting'));
 assert.ok(!selectSpots(exploreSpots,{month:1}).some(s=>s.id==='quyuan-liaoting'));
 assert.equal(new Set(quyuanSpots.map(s=>mapLocations[s.id].poiId)).size,3);
 for(const s of quyuanSpots){assert.notDeepEqual(mapLocations[s.id].position,mapLocations.quyuan.position);assert.ok(exploreSources[s.source]);for(const k of ['name','area','subject','window','time','light','frame','phone','tip','access'])assert.notEqual(translateText(s[k],'en'),s[k],s.id+'/'+k);}
 assert.match(quyuanSpots[0].access,/餐厅/);assert.match(quyuanSpots[0].tip,/人工/);
 assert.match(quyuanSpots[1].access,/不是月亮桥/);
});

import {hupaoXixiSpots} from '../src/explore-data.js';
test('虎跑与西溪六处细分机位有双语拍法、季节筛选及独立定位',()=>{
 assert.deepEqual(hupaoXixiSpots.map(s=>s.id),['hupao-spring','hupao-li','xixi-qiuxue','xixi-shentan','xixi-meizhu','xixi-hong']);
 assert.ok(selectSpots(exploreSpots,{month:12}).some(s=>s.id==='hupao-li'));
 assert.ok(!selectSpots(exploreSpots,{month:7}).some(s=>s.id==='hupao-li'));
 assert.ok(selectSpots(exploreSpots,{month:2}).some(s=>s.id==='xixi-meizhu'));
 assert.ok(!selectSpots(exploreSpots,{month:8}).some(s=>s.id==='xixi-meizhu'));
 const ids=new Set();for(const s of hupaoXixiSpots){assert.ok(exploreSources[s.source]);assert.ok(mapLocations[s.id]);ids.add(mapLocations[s.id].poiId);for(const k of ['name','area','subject','window','time','light','frame','phone','tip','access']){assert.ok(s[k]);assert.notEqual(translateText(s[k],'en'),s[k],s.id+'/'+k);}}
 assert.equal(ids.size,6);assert.match(hupaoXixiSpots.find(s=>s.id==='xixi-qiuxue').access,/船/);assert.match(hupaoXixiSpots.find(s=>s.id==='xixi-hong').access,/西区/);
});
