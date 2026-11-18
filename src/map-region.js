// Amap GCJ-02 city boundary, including every component returned for Hangzhou.
export function parseCityBoundary(data){
 const district=data?.districts?.[0];
 if(String(data?.status)!=='1'||data.districts.length!==1||district?.adcode!=='330100'||district.level!=='city'||district.name!=='杭州市'||!district.polyline)throw new Error('Invalid Hangzhou boundary');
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
