import test from 'node:test';
import assert from 'node:assert/strict';
import {snowSpots} from '../src/snow-data.js';
import {osmanthusSpots} from '../src/osmanthus-data.js';
import {filterThemeSpots} from '../src/themes-data.js';
import {mapLocations} from '../src/map-locations.js';
test('桂花第四期八处机位具备双语内容、出处、核对坐标，法镜寺不混淆',()=>{
 assert.deepEqual(osmanthusSpots.map(s=>s.id),['manjue','jiuxi','fan','qianwang','huapu','guibo','fajing','quyuan']);
 assert.equal(filterThemeSpots('all',osmanthusSpots).length,8);
 assert.equal(filterThemeSpots('city',osmanthusSpots).length,5);
 assert.equal(filterThemeSpots('hike',osmanthusSpots).length,2);
 assert.equal(filterThemeSpots('rural',osmanthusSpots)[0].id,'guibo');
 for(const s of osmanthusSpots){assert.ok(mapLocations[s.id]);assert.match(s.source,/^https:/);for(const lang of ['zh-CN','en'])for(const k of ['name','area','window','time','frame','phone','access'])assert.ok(s[lang][k]?.trim(),`${s.id}/${lang}/${k}`);}
 assert.match(osmanthusSpots.find(s=>s.id==='fajing')['zh-CN'].access,/法净寺/);
});

import {readFileSync} from 'node:fs';
import {ginkgoSpots} from '../src/themes-data.js';
import {persimmonSpots} from '../src/persimmon-data.js';
import {redLeafSpots} from '../src/red-leaf-data.js';
import {resolveLocale} from '../src/i18n.js';
import {navigationUrl} from '../src/catalog.js';
test('第四期入口渲染及语言切换保留桂花主题、郊野选择和桂花定位针',()=>{
 const source=readFileSync(new URL('../src/themes.js',import.meta.url),'utf8').replace(/^import .*;$/gm,'');
 const nodes=new Map(),listeners={};let mapped=[],mapOptions,url;
 const doc={body:{classList:{toggle(){}}},documentElement:{},getElementById(){return null},querySelector(id){if(!nodes.has(id))nodes.set(id,{addEventListener(event,fn){listeners[id+event]=fn;},focus(){}});return nodes.get(id);},addEventListener(event,fn){listeners[event]=fn;}};
 const run=new Function('createMapView','resolveLocale','navigationUrl','ginkgoSpots','filterThemeSpots','persimmonSpots','redLeafSpots','osmanthusSpots','snowSpots','location','document','navigator','localStorage','history',source);
 run((element,options)=>{mapOptions=options;return {update(items){mapped=items;},focus(){}};},resolveLocale,navigationUrl,ginkgoSpots,filterThemeSpots,persimmonSpots,redLeafSpots,osmanthusSpots,snowSpots,{href:'http://localhost/themes.html?theme=osmanthus&lang=zh-CN'},doc,{language:'zh-CN'},{getItem(){},setItem(){}},{replaceState(a,b,value){url=value;}});
 assert.equal(mapped.length,8);assert.equal(mapOptions.markerIcon,'osmanthus');assert.match(doc.title,/桂花地图/);
 assert.match(nodes.get('#theme-main').innerHTML,/04 \/ 桂花地图/);
 listeners.click({target:{closest(){return {dataset:{filter:'rural'}};}}});
 assert.deepEqual(mapped.map(s=>s.id),['guibo']);
 listeners['#theme-languagechange']({target:{value:'en'}});
 assert.match(doc.title,/Osmanthus map/);assert.deepEqual(mapped.map(s=>s.id),['guibo']);
 assert.equal(url.searchParams.get('theme'),'osmanthus');assert.equal(url.searchParams.get('lang'),'en');
 assert.match(nodes.get('#theme-main').innerHTML,/Guibo Garden/);
});
