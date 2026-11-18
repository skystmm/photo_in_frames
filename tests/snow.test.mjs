import test from 'node:test';
import assert from 'node:assert/strict';
import {snowSpots} from '../src/snow-data.js';
import {mapLocations} from '../src/map-locations.js';
import {filterThemeSpots} from '../src/themes-data.js';
test('第五期雪景雾凇包含三处市区及两处杭州山地，双语拍法与天气限制完整',()=>{
 assert.deepEqual(snowSpots.map(s=>s.id),['duanqiao','beishan','gushan','taizijian','damingshan']);
 assert.equal(filterThemeSpots('city',snowSpots).length,3);
 for(const s of snowSpots){assert.ok(mapLocations[s.id]);assert.match(s.source,/^https:/);for(const lang of ['zh-CN','en'])for(const key of ['name','area','window','time','frame','phone','access'])assert.ok(s[lang][key]?.trim());}
 assert.match(snowSpots[3]['zh-CN'].access,/预约/);
 assert.match(snowSpots[4]['zh-CN'].access,/造雪/);
});

import {osmanthusSpots} from '../src/osmanthus-data.js';
import {resolveLocale} from '../src/i18n.js';
import {readFileSync} from 'node:fs';
import {ginkgoSpots} from '../src/themes-data.js';
import {persimmonSpots} from '../src/persimmon-data.js';
import {redLeafSpots} from '../src/red-leaf-data.js';
import {navigationUrl} from '../src/catalog.js';
test('第五期入口及双语筛选保留雪景主题与雪花定位针',()=>{
 const source=readFileSync(new URL('../src/themes.js',import.meta.url),'utf8').replace(/^import .*;$/gm,'');
 const nodes=new Map(),listeners={};let mapped=[],mapOptions,url;
 const doc={body:{classList:{toggle(){}}},documentElement:{},getElementById(){return null},querySelector(id){if(!nodes.has(id))nodes.set(id,{addEventListener(event,fn){listeners[id+event]=fn;},focus(){}});return nodes.get(id);},addEventListener(event,fn){listeners[event]=fn;}};
 const run=new Function('createMapView','resolveLocale','navigationUrl','ginkgoSpots','filterThemeSpots','persimmonSpots','redLeafSpots','osmanthusSpots','snowSpots','location','document','navigator','localStorage','history',source);
 run((element,options)=>{mapOptions=options;return {update(items){mapped=items;},focus(){}};},resolveLocale,navigationUrl,ginkgoSpots,filterThemeSpots,persimmonSpots,redLeafSpots,osmanthusSpots,snowSpots,{href:'http://localhost/themes.html?theme=snow&lang=zh-CN'},doc,{language:'zh-CN'},{getItem(){},setItem(){}},{replaceState(a,b,value){url=value;}});
 assert.equal(mapped.length,5);assert.equal(mapOptions.markerIcon,'snow');assert.match(doc.title,/雪景雾凇地图/);
 assert.match(nodes.get('#theme-main').innerHTML,/05 \/ 雪景雾凇地图/);
 listeners.click({target:{closest(){return {dataset:{filter:'rural'}};}}});
 assert.deepEqual(mapped.map(s=>s.id),['damingshan']);
 listeners['#theme-languagechange']({target:{value:'en'}});
 assert.match(doc.title,/Snow & rime map/);assert.deepEqual(mapped.map(s=>s.id),['damingshan']);
 assert.equal(url.searchParams.get('theme'),'snow');assert.equal(url.searchParams.get('lang'),'en');
 assert.match(nodes.get('#theme-main').innerHTML,/Daming Mountain/);
});
