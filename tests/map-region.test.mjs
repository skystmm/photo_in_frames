import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {parseCityBoundary} from '../src/map-region.js';
import {mapLocations} from '../src/map-locations.js';
const sample={status:'1',districts:[{adcode:'330100',level:'city',name:'杭州市',polyline:'119,29;120,29;120,30;119,29|120.1,29.1;120.2,29.1;120.2,29.2;120.1,29.1'}]};
test('按杭州行政边界生成全部掩模分区与浏览范围，不用矩形冒充行政边界',()=>{
 const region=parseCityBoundary(sample);
 assert.equal(region.mask.length,2);assert.deepEqual(region.mask[0][0][0],[119,29]);
 assert.deepEqual(region.bounds,[[119,29],[120.2,30]]);
});
test('边界数据拒绝异地、空轮廓和无效坐标，避免失败时展示全国底图',()=>{
 for(const data of [{},{...sample,status:'0'},{status:'1',districts:[{...sample.districts[0],adcode:'330200'}]},{status:'1',districts:[{...sample.districts[0],polyline:''}]},{status:'1',districts:[{...sample.districts[0],polyline:'119,29;NaN,30;120,31'}]}])assert.throws(()=>parseCityBoundary(data));
});
test('正式边界包含杭州下辖区县的已收录机位，市外城市不在掩模中',()=>{
 const data=JSON.parse(readFileSync(new URL('../assets/hangzhou-boundary.json',import.meta.url)));
 const region=parseCityBoundary(data);
 const inside=([x,y],ring)=>{let hit=false;for(let i=0,j=ring.length-1;i<ring.length;j=i++){const [a,b]=ring[i],[c,d]=ring[j];if((b>y)!==(d>y)&&x<(c-a)*(y-b)/(d-b)+a)hit=!hit;}return hit;};
 for(const place of Object.values(mapLocations))assert.ok(region.mask.some(([ring])=>inside(place.position,ring)),place.name);
 for(const point of [[121.55,29.87],[120.58,30.01],[121.47,31.23]])assert.ok(!region.mask.some(([ring])=>inside(point,ring)));
});

import {parseMapRegion} from '../src/map-region.js';
test('扩展范围完整包含杭州及七个陆地接壤城市，拒绝缺城、重复与额外城市',()=>{
 const data=JSON.parse(readFileSync(new URL('../assets/hangzhou-region-boundary.json',import.meta.url)));
 const region=parseMapRegion(data);
 assert.equal(region.cities.length,8);
 assert.deepEqual(new Set(region.cities.map(c=>c.name)),new Set(['杭州市','嘉兴市','湖州市','绍兴市','金华市','衢州市','黄山市','宣城市']));
 const inside=([x,y],ring)=>{let hit=false;for(let i=0,j=ring.length-1;i<ring.length;j=i++){const [a,b]=ring[i],[c,d]=ring[j];if((b>y)!==(d>y)&&x<(c-a)*(y-b)/(d-b)+a)hit=!hit;}return hit;};
 for(const point of [[120.15,30.25],[120.75,30.75],[120.09,30.89],[120.58,30.01],[119.65,29.08],[118.87,28.97],[118.34,29.71],[118.76,30.94]])assert.ok(region.mask.some(([r])=>inside(point,r)));
 for(const point of [[121.55,29.87],[121.47,31.23],[118.80,32.06]])assert.ok(!region.mask.some(([r])=>inside(point,r)));
 for(const districts of [data.districts.slice(1),[...data.districts.slice(0,7),data.districts[0]],[...data.districts,{adcode:'330200',name:'宁波市',level:'city',polyline:'119,29;120,29;120,30;119,29'}]])assert.throws(()=>parseMapRegion({...data,districts}));
});
