// Shared by the local preview and Vercel functions. Never return upstream errors or credentials.
const allowedPaths = new Map([
 ['/v3/place/text','https://restapi.amap.com'],
 ['/v3/place/detail','https://restapi.amap.com'],
 ['/v3/config/district','https://restapi.amap.com'],
 ['/v4/map/styles','https://webapi.amap.com'],
 ['/v3/vectormap','https://fmap01.amap.com']
]);
export async function handleAmapRequest(req,res,{env=process.env,fetcher=fetch}={}) {
 const requestURL=new URL(req.url,'http://localhost');
 if(!['/api/amap-config','/api/amap-proxy'].includes(requestURL.pathname)&&!requestURL.pathname.startsWith('/_AMapService/'))return false;
 res.setHeader('Cache-Control','no-store');res.setHeader('X-Content-Type-Options','nosniff');
 const json=(code,value)=>{res.statusCode=code;res.setHeader('Content-Type','application/json; charset=utf-8');res.end(JSON.stringify(value));return true;};
 if(req.method!=='GET')return json(405,{error:'Method not allowed'});
 const key=env.AMAP_JS_KEY?.trim(),securityCode=env.AMAP_SECURITY_CODE?.trim();
 if(!key||!securityCode)return json(503,{error:'Map configuration unavailable'});
 if(requestURL.pathname==='/api/amap-config')return json(200,{key,servicePath:'/_AMapService'});
 const path=requestURL.pathname==='/api/amap-proxy'?'/'+(requestURL.searchParams.get('path')||'').replace(/^\//,''):requestURL.pathname.slice('/_AMapService'.length);
 if(!allowedPaths.has(path))return json(404,{error:'Not found'});
 const upstream=new URL(path,allowedPaths.get(path));
 upstream.search=requestURL.search;upstream.searchParams.delete('path');upstream.searchParams.set('key',key);upstream.searchParams.set('jscode',securityCode);
 try {
  const result=await fetcher(upstream,{signal:AbortSignal.timeout(12000),redirect:'error'});
  if(!result.ok)return json(502,{error:'Map service unavailable'});
  const body=await result.text();
  if(body.includes(securityCode)||body.length>2_000_000)return json(502,{error:'Map service unavailable'});
  res.statusCode=200;res.setHeader('Content-Type',result.headers.get('content-type')||'application/json; charset=utf-8');res.end(body);return true;
 } catch {return json(502,{error:'Map service unavailable'});}
}
