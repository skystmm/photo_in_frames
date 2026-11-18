import test from 'node:test';
import assert from 'node:assert/strict';
import {persimmonSpots} from '../src/persimmon-data.js';
import {filterThemeSpots} from '../src/themes-data.js';
import {mapPlaces} from '../src/map-places.js';
import {mapLocations} from '../src/map-locations.js';
test('柿子主题三处资料完整，分类隔离银杏主题且具备真实定位来源',()=>{
 assert.deepEqual(persimmonSpots.map(s=>s.id),['xixi','manjue','meili']);
 assert.equal(filterThemeSpots('all',persimmonSpots).length,3);
 assert.deepEqual(filterThemeSpots('rural',persimmonSpots).map(s=>s.id),['meili']);
 assert.equal(filterThemeSpots('all').length,15);
 for(const s of persimmonSpots){
  assert.ok(mapLocations[s.id]||mapPlaces[s.id]);assert.match(s.source,/^https:/);
  for(const lang of ['zh-CN','en'])for(const k of ['name','area','window','time','frame','phone','access'])assert.ok(s[lang][k]?.trim(),`${s.id}/${lang}/${k}`);
 }
 assert.match(persimmonSpots[0]['zh-CN'].window,/9月/);
 assert.match(persimmonSpots[2]['zh-CN'].access,/临浦/);
});
