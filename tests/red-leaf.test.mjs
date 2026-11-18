import test from 'node:test';
import assert from 'node:assert/strict';
import {redLeafSpots} from '../src/red-leaf-data.js';
import {filterThemeSpots} from '../src/themes-data.js';
import {mapLocations} from '../src/map-locations.js';
test('红叶主题包含五处独立目的地、双语拍法、来源与核实坐标',()=>{
 assert.deepEqual(redLeafSpots.map(s=>s.id),['jiuxi','taiziwan','guozhuang','maojiabu','zhinan']);
 assert.equal(filterThemeSpots('city',redLeafSpots).length,3);
 assert.equal(filterThemeSpots('hike',redLeafSpots)[0].id,'jiuxi');
 assert.equal(filterThemeSpots('rural',redLeafSpots)[0].id,'zhinan');
 for(const s of redLeafSpots){assert.ok(mapLocations[s.id]);assert.match(s.source,/^https:/);for(const lang of ['zh-CN','en'])for(const k of ['name','area','window','time','frame','phone','access'])assert.ok(s[lang][k]?.trim(),`${s.id}/${lang}/${k}`);}
});
