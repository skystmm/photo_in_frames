// Amap GCJ-02 administrative boundaries; retain every returned component.
function parseDistrictBoundary(data,code,name){
 const district=data?.districts?.[0];
 if(String(data?.status)!=='1'||data.districts.length!==1||district?.adcode!==code||district.level!=='city'||district.name!==name||!district.polyline)throw new Error('Invalid city boundary');
 const rings=district.polyline.split('|').map(path=>path.split(';').map(pair=>{
  const values=pair.split(',');
  const point=values.map(Number);
  if(values.length!==2||values.some(v=>!v.trim())||!point.every(Number.isFinite)||point[0]<-180||point[0]>180||point[1]<-90||point[1]>90)throw new Error('Invalid boundary coordinates');
  return point;
 }));
 if(rings.some(ring=>ring.length<4))throw new Error('Invalid boundary ring');
 let west=Infinity,south=Infinity,east=-Infinity,north=-Infinity;
 for(const ring of rings)for(const [lng,lat] of ring){west=Math.min(west,lng);south=Math.min(south,lat);east=Math.max(east,lng);north=Math.max(north,lat);}
 if(west>=east||south>=north)throw new Error('Invalid boundary bounds');
 return {mask:rings.map(ring=>[ring]),bounds:[[west,south],[east,north]]};
}

export function parseCityBoundary(data){return parseDistrictBoundary(data,'330100','杭州市');}
const regionCities={330100:'杭州市',330400:'嘉兴市',330500:'湖州市',330600:'绍兴市',330700:'金华市',330800:'衢州市',341000:'黄山市',341800:'宣城市'};
export function parseMapRegion(data){
 if(String(data?.status)!=='1'||!Array.isArray(data.districts)||data.districts.length!==8)throw new Error('Incomplete map region');
 const seen=new Set(),mask=[],cities=[];
 let west=Infinity,south=Infinity,east=-Infinity,north=-Infinity;
 for(const district of data.districts){
  const code=district?.adcode,name=regionCities[code];
  if(!name||seen.has(code))throw new Error('Unexpected or duplicate city');
  seen.add(code);
  const region=parseDistrictBoundary({status:'1',districts:[district]},code,name);
  mask.push(...region.mask);cities.push({adcode:code,name});
  west=Math.min(west,region.bounds[0][0]);south=Math.min(south,region.bounds[0][1]);east=Math.max(east,region.bounds[1][0]);north=Math.max(north,region.bounds[1][1]);
 }
 return {mask,bounds:[[west,south],[east,north]],cities};
}
