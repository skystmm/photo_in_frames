import {mapLocations} from '../src/map-locations.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { ginkgoSpots, filterThemeSpots } from '../src/themes-data.js';
import {navigationUrl} from '../src/catalog.js';
test('银杏主题包含十五处有来源和双语拍摄攻略的独立地点',()=>{
 assert.equal(ginkgoSpots.length,15);assert.equal(new Set(ginkgoSpots.map(s=>s.id)).size,15);
 for(const s of ginkgoSpots){for(const lang of ['zh-CN','en'])for(const key of ['name','area','window','time','frame','phone','access'])assert.ok(s[lang][key]?.trim().length>0, `${s.id}/${lang}/${key}`);assert.match(s.source,/^https:\/\//);assert.equal(new URL(navigationUrl({name:s['zh-CN'].name,navName:s.navName})).searchParams.get('keyword'),'杭州 '+s.navName);}
});
test('主题分类筛选只返回对应机位，全部恢复所有机位',()=>{
 assert.equal(filterThemeSpots('all').length,15);assert.equal(filterThemeSpots('city').length,10);assert.equal(filterThemeSpots('hike')[0].id,'wuyun');assert.equal(filterThemeSpots('rural')[0].id,'yangjia');assert.deepEqual(filterThemeSpots('invalid'),[]);
});

test('新增六处保留来源日期和具体机位提示',()=>{
 for(const id of ['qingyin','hangzhou-tower','daguan','jingyi','dafo','jingshan']){const s=ginkgoSpots.find(s=>s.id===id);assert.ok(s,id);assert.match(s.sourceDate,/^\d{4}-\d{2}-\d{2}$/);assert.ok(mapLocations[s.id]);}
 assert.match(ginkgoSpots.find(s=>s.id==='jingyi')['zh-CN'].frame,/西南角/);
 assert.match(ginkgoSpots.find(s=>s.id==='hangzhou-tower')['zh-CN'].access,/扶手/);
});

test('用户提供的11个目的地均已收录，已有地点不重复',()=>{
 for(const id of ['houshi','qingyin','qianwang','confucius','jingyi','dafo','shisanjian','hangzhou-tower','jingshan','baita','yangjia'])assert.equal(ginkgoSpots.filter(s=>s.id===id).length,1,id);
 assert.match(ginkgoSpots.find(s=>s.id==='qingyin')['zh-CN'].frame,/新世纪外国语学校/);
 assert.match(ginkgoSpots.find(s=>s.id==='shisanjian')['zh-CN'].access,/经营/);
 assert.ok(!JSON.stringify(ginkgoSpots).includes('1200岁'));
});
