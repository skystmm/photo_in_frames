import {mapLocations} from '../src/map-locations.js';
import {spots} from '../src/data.js';
import {ginkgoSpots} from '../src/themes-data.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {handleAmapRequest} from '../server/amap.mjs';
import {pickPlace} from '../src/map-places.js';
function response(){return {headers:{},setHeader(k,v){this.headers[k]=v;},end(body){this.body=body;}};}
const env={AMAP_JS_KEY:'test-public-key',AMAP_SECURITY_CODE:'test-secret'};
test('地图配置只返回公开JS Key，安全密钥不会下发',async()=>{
 const res=response();await handleAmapRequest({url:'/api/amap-config',method:'GET'},res,{env});
 assert.equal(res.statusCode,200);assert.equal(JSON.parse(res.body).key,'test-public-key');assert.ok(!res.body.includes('test-secret'));assert.equal(res.headers['Cache-Control'],'no-store');
 const missing=response();await handleAmapRequest({url:'/api/amap-config',method:'GET'},missing,{env:{}});assert.equal(missing.statusCode,503);
});
test('代理只允许固定高德路径，密钥在服务端注入且覆盖外部参数',async()=>{
 let received;const fetcher=async url=>{received=new URL(url);return new Response('callback({"status":"1"})',{headers:{'content-type':'application/javascript'}});};
 const res=response();await handleAmapRequest({url:'/_AMapService/v3/place/text?keywords=清吟街&jscode=bad&key=bad&callback=callback',method:'GET'},res,{env,fetcher});
 const rewritten=response();await handleAmapRequest({url:'/api/amap-proxy?path=v3/place/text&keywords=清吟街',method:'GET'},rewritten,{env,fetcher});assert.equal(rewritten.statusCode,200);assert.equal(received.pathname,'/v3/place/text');
 assert.equal(res.statusCode,200);assert.equal(received.origin,'https://restapi.amap.com');assert.equal(received.searchParams.get('jscode'),'test-secret');assert.equal(received.searchParams.get('key'),'test-public-key');assert.ok(!res.body.includes('test-secret'));
 for(const url of ['/_AMapService/https://evil.test','/api/amap-proxy?path=../etc/passwd','/api/amap-proxy?path=unknown']){const denied=response();await handleAmapRequest({url,method:'GET'},denied,{env,fetcher});assert.equal(denied.statusCode,404);}
 const post=response();await handleAmapRequest({url:'/api/amap-config',method:'POST'},post,{env});assert.equal(post.statusCode,405);
});
test('代理超时或上游失败返回通用提示，不泄漏包含密钥的异常',async()=>{
 const res=response();await handleAmapRequest({url:'/_AMapService/v3/place/text',method:'GET'},res,{env,fetcher:async()=>{throw new Error('URL contains test-secret');}});assert.equal(res.statusCode,502);assert.ok(!res.body.includes('test-secret'));
});
test('地点匹配拒绝外市同名和附属商店，不使用旧示意坐标',()=>{
 const profile={aliases:['清吟街']};const good={name:'清吟街',adcode:'330102',location:{lng:120.17,lat:30.25}};
 assert.equal(pickPlace([good],profile),good);
 const raw={...good,location:'120.17,30.25'};assert.equal(pickPlace([raw],profile),raw);
 assert.equal(pickPlace([{...good,adcode:'310101'}],profile),null);
 assert.equal(pickPlace([{...good,name:'清吟街便利店'}],profile),null);
 assert.equal(pickPlace([{...good,location:{lng:0,lat:0}}],profile),null);
});

test('全部41处使用核对过的高德POI，不再使用示意坐标',()=>{
 assert.equal(Object.keys(mapLocations).length,41);
 for(const spot of [...spots,...ginkgoSpots]){const place=mapLocations[spot.id];assert.ok(place);assert.match(place.poiId,/^B/);assert.match(place.adcode,/^3301/);assert.ok(place.position[0]>118&&place.position[0]<121&&place.position[1]>29&&place.position[1]<31);assert.ok(place.name&&place.address&&place.checkedAt);assert.equal(spot.lat,undefined);assert.equal(spot.x,undefined);}
 assert.equal(mapLocations.daguan.name,'上塘银杏林');assert.match(mapLocations.daguan.address,/大关/);
 assert.equal(mapLocations.jingyi.name,'中山公园-敬一书院');
});
