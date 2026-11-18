import {parseMapRegion} from './map-region.js';
import {groupMapPoints} from './map-layout.js';
import {mapLocations} from './map-locations.js';
import {mapPlaces,pickPlace} from './map-places.js';
let sdkPromise,regionPromise;
function loadRegion(){
 if(!regionPromise)regionPromise=fetch('assets/hangzhou-region-boundary.json').then(response=>{
  if(!response.ok)throw new Error('boundary');return response.json();
 }).then(parseMapRegion).catch(error=>{regionPromise=null;throw error;});
 return regionPromise;
}
const placeCache=new Map();
async function loadSDK(){
 if(!sdkPromise)sdkPromise=(async()=>{
  const response=await fetch('/api/amap-config',{cache:'no-store'});
  if(!response.ok)throw new Error('configuration');
  const config=await response.json();
  window._AMapSecurityConfig={serviceHost:location.origin+config.servicePath};
  if(!window.AMap)await new Promise((resolve,reject)=>{
   const script=document.createElement('script');
   const timer=setTimeout(()=>{script.remove();reject(new Error('timeout'));},20000);
   script.src=`https://webapi.amap.com/maps?v=2.0&key=${encodeURIComponent(config.key)}&plugin=AMap.ToolBar,AMap.Scale`;
   script.onload=()=>{clearTimeout(timer);window.AMap?resolve():reject(new Error('SDK'));};
   script.onerror=()=>{clearTimeout(timer);script.remove();reject(new Error('network'));};document.head.append(script);
  });
  return window.AMap;
 })().catch(error=>{sdkPromise=null;throw error;});
 return sdkPromise;
}
async function locate(id){
 if(mapLocations[id])return {...mapLocations[id],location:mapLocations[id].position};
 if(!mapPlaces[id])return null;
 if(!placeCache.has(id))placeCache.set(id,(async()=>{
  const profile=mapPlaces[id];
  const params=new URLSearchParams({keywords:profile.query,city:'330100',citylimit:'true',offset:'20',page:'1',extensions:'all',output:'json',s:'rsv3',platform:'JS'});
  try {
   const response=await fetch('/_AMapService/v3/place/text?'+params,{signal:AbortSignal.timeout(12000)});
   if(!response.ok)return null;
   const data=await response.json();
   return data.status==='1'?pickPlace(data.pois,profile):null;
  } catch {return null;}
 })());
 return placeCache.get(id);
}
export function createMapView(element,{onSelect,label,markerIcon='camera'}={}){
 element.classList.add('real-map-shell');element.setAttribute('data-i18n-skip','');
 const canvas=document.createElement('div');canvas.className='real-map-canvas';
 const status=document.createElement('div');status.className='real-map-status';status.setAttribute('role','status');
 const note=document.createElement('div');note.className='real-map-note';
 const selection=document.createElement('div');selection.className='real-map-selection';selection.hidden=true;
 const controls=document.createElement('div');controls.className='real-map-actions';
 const picker=document.createElement('div');picker.className='real-map-picker';picker.hidden=true;picker.setAttribute('role','group');
 const regionButton=document.createElement('button'),fitButton=document.createElement('button'),retryButton=document.createElement('button');
 controls.append(regionButton,fitButton,retryButton);element.replaceChildren(canvas,status,note,selection,controls,picker);
 let map,AMap,regionBounds,points=[],overlays=[],items=[],selected=null,locale='zh-CN',revision=0,dead=false,failed=false,progress='',missing=[],signature='',frame=0;
 const text=(zh,en)=>locale==='en'?en:zh;
 function paintStatus(){
  note.textContent=text('杭州及七个接壤城市 · 地点级定位','Hangzhou + 7 neighboring cities · Place-level locations');
  regionButton.textContent=text('查看周边城市','View neighboring cities');fitButton.textContent=text('显示全部机位','Show all spots');retryButton.textContent=text('重新加载','Retry map');
  const current=items.find(item=>item.id===selected);selection.hidden=!current;
  selection.textContent=current?'📷 '+label(current,locale):'';
  status.textContent=failed?text('地图暂不可用，请检查网络或地图配置。攻略与导航仍可使用。','Map unavailable. Check the connection or map configuration. Guides and navigation remain available.'):
   progress||(!items.length?text('当前筛选下暂无机位','No spots match these filters'):missing.length?text(`${missing.length} 处地点未定位：${missing.join('、')}。可从攻略打开导航。`,`${missing.length} places could not be located: ${missing.join(', ')}. Use navigation in the guide.`):'');
  status.hidden=!status.textContent;retryButton.hidden=!failed&&!missing.length;
 }
 function fit(){if(map&&points.length){picker.hidden=true;map.setFitView(points.map(p=>new AMap.Marker({position:p.position})),false,[70,70,95,70],15);}}
 function closePicker(){picker.hidden=true;}
 function choose(id){closePicker();focus(id);onSelect(id);}
 function showPicker(group){
  picker.replaceChildren();picker.setAttribute('aria-label',text('选择拍摄机位','Choose a photo spot'));
  const heading=document.createElement('strong');heading.textContent=text(`📷 附近 ${group.length} 个机位`,`📷 ${group.length} nearby spots`);
  const close=document.createElement('button');close.className='map-picker-close';close.textContent='×';close.setAttribute('aria-label',text('关闭机位选择','Close spot choices'));close.addEventListener('click',closePicker);
  picker.append(heading,close);
  for(const point of group){const button=document.createElement('button');button.className='map-picker-item';button.textContent=point.name;button.setAttribute('aria-pressed',String(point.id===selected));button.addEventListener('click',()=>choose(point.id));picker.append(button);}
  picker.hidden=false;picker.querySelector('.map-picker-item')?.focus({preventScroll:true});
 }
 function draw(){
  if(!map||dead)return;
  for(const marker of overlays)marker.setMap(null);overlays=[];
  const projected=points.map(point=>{const pixel=map.lngLatToContainer(point.position);return {...point,x:pixel.x,y:pixel.y};});
  for(const group of groupMapPoints(projected)){
   const clustered=group.length>1,active=group.some(p=>p.id===selected);
   const button=document.createElement('button');button.type='button';button.className='real-map-pin'+(clustered?' clustered':'')+(active?' active':'');
   button.innerHTML='<svg class="map-pin-outline" viewBox="0 0 32 40" aria-hidden="true"><path d="M16 38C13 33 2 22 2 16a14 14 0 1 1 28 0c0 6-11 17-14 22Z"/></svg>';
   const symbol=document.createElement('span');symbol.className='map-pin-symbol';symbol.setAttribute('aria-hidden','true');
   if(['ginkgo','persimmon','red-leaf','osmanthus','snow'].includes(markerIcon)){const icon=document.createElement('img');icon.src=`assets/map-${markerIcon}.svg`;icon.alt='';symbol.append(icon);}else symbol.textContent='📷';
   button.append(symbol);
   const action=clustered?text(`${group.length} 个拍摄机位，点击放大或选择`,`${group.length} photo spots; zoom in or choose`):group[0].name;
   button.setAttribute('aria-label',action);button.title=action;button.setAttribute('aria-pressed',String(active));
   if(clustered){const count=document.createElement('b');count.className='map-cluster-count';count.textContent=group.length;count.setAttribute('aria-hidden','true');button.append(count);}
   const position=clustered?map.containerToLngLat(new AMap.Pixel(group.reduce((v,p)=>v+p.x,0)/group.length,group.reduce((v,p)=>v+p.y,0)/group.length)):group[0].position;
   button.addEventListener('click',()=>{
    if(!clustered){choose(group[0].id);return;}
    const coincident=group.every(p=>Math.hypot(p.x-group[0].x,p.y-group[0].y)<2);
    if(map.getZoom()>=19||coincident)showPicker(group);
    else{closePicker();map.setZoomAndCenter(Math.min(20,map.getZoom()+2),position);}
   });
   overlays.push(new AMap.Marker({position,content:button,anchor:'bottom-center',zIndex:active?300:120,map}));
  }
 }
 function scheduleDraw(){cancelAnimationFrame(frame);frame=requestAnimationFrame(draw);}
 function focus(id){selected=id;paintStatus();scheduleDraw();const point=points.find(p=>p.id===id);if(point)map?.setZoomAndCenter(Math.max(map.getZoom(),16),point.position);}
 async function update(next,nextSelected=selected,nextLocale=locale){
  items=next;selected=nextSelected;locale=nextLocale;paintStatus();
  const nextSignature=items.map(i=>i.id).join('|')+'|'+locale;
  if(map&&signature===nextSignature){scheduleDraw();return;}
  closePicker();const run=++revision;signature=nextSignature;failed=false;missing=[];progress=text('正在加载高德地图与机位…','Loading Amap and photo spots…');paintStatus();
  try{
   const [sdk,region]=await Promise.all([loadSDK(),loadRegion()]);AMap=sdk;if(dead||run!==revision)return;
   if(!map){
    map=new AMap.Map(canvas,{viewMode:'3D',pitch:0,pitchEnable:false,rotateEnable:false,mask:region.mask,zoom:11,zooms:[6,20],center:[120.15,30.25],resizeEnable:true});
    regionBounds=region.bounds;
    map.setLabelRejectMask(false);
    map.setLimitBounds(new AMap.Bounds(region.bounds[0],region.bounds[1]));
    for(const [path] of region.mask)new AMap.Polyline({map,path,strokeColor:'#819276',strokeWeight:2,strokeOpacity:.7,zIndex:50});map.addControl(new AMap.ToolBar({position:'RB'}));map.addControl(new AMap.Scale());
    for(const event of ['zoomend','moveend','resize'])map.on(event,scheduleDraw);
    map.on('movestart',closePicker);
   }
   for(const marker of overlays)marker.setMap(null);overlays=[];points=[];
   let completed=0;
   for(const item of items){
    const poi=await locate(item.id);if(dead||run!==revision)return;
    const name=label(item,locale);
    if(poi)points.push({id:item.id,name,position:typeof poi.location==='string'?poi.location.split(',').map(Number):poi.location});
    else missing.push(name);
    completed++;progress=text(`正在定位 ${completed}/${items.length}…`,`Locating ${completed}/${items.length}…`);paintStatus();
   }
   progress='';paintStatus();draw();fit();
  }catch{if(dead||run!==revision)return;failed=true;progress='';signature='';paintStatus();}
 }
 regionButton.addEventListener('click',()=>{if(map&&regionBounds){closePicker();map.setFitView(regionBounds.map(position=>new AMap.Marker({position})),false,[50,50,80,50],11);}});
 fitButton.addEventListener('click',fit);
 retryButton.addEventListener('click',()=>{placeCache.clear();signature='';void update(items,selected,locale);});
 element.addEventListener('keydown',event=>{if(event.key==='Escape'&&!picker.hidden){closePicker();element.querySelector('.real-map-pin.clustered')?.focus({preventScroll:true});}});
 paintStatus();
 return {update,focus,setLocale(next){if(next!==locale)void update(items,selected,next);},destroy(){dead=true;++revision;cancelAnimationFrame(frame);map?.destroy();}};
}
