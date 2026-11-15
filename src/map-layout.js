// Work in screen pixels: grouping changes with zoom, never the stored coordinates.
export function groupMapPoints(points,distance=52){
 const groups=points.map(point=>[point]);
 const center=group=>({x:group.reduce((n,p)=>n+p.x,0)/group.length,y:group.reduce((n,p)=>n+p.y,0)/group.length});
 const close=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)<distance;
 let merged=true;
 while(merged){
  merged=false;
  outer:for(let i=0;i<groups.length;i++)for(let j=i+1;j<groups.length;j++){
   if(close(center(groups[i]),center(groups[j]))||groups[i].some(a=>groups[j].some(b=>close(a,b)))){
    groups[i].push(...groups[j]);groups.splice(j,1);merged=true;break outer;
   }
  }
 }
 return groups;
}
