// usage: node stitch.js  -> chains ref=33 ways from Yaseone pass (bus stop) down to Ikaho
const fs=require('fs'),P=__dirname+'/../route/';
const ways=require(P+'overpass_ref33.json').elements;
const D=(a,b)=>{const k=Math.PI/180,dx=(b[1]-a[1])*k*Math.cos((a[0]+b[0])/2*k),dy=(b[0]-a[0])*k;return Math.hypot(dx,dy)*6371008.8};
// graph over node ids
const G=new Map(),C=new Map();
for(const w of ways)w.nodes.forEach((n,i)=>{C.set(n,[w.geometry[i].lat,w.geometry[i].lon]);if(i){const m=w.nodes[i-1],d=D(C.get(m),C.get(n));for(const[a,b]of[[m,n],[n,m]]){if(!G.has(a))G.set(a,[]);G.get(a).push({to:b,d,way:w})}}});
const nearest=p=>[...C.keys()].reduce((a,b)=>D(C.get(a),p)<D(C.get(b),p)?a:b);
const S=nearest([36.4829918,138.8966945]),E=nearest([36.4996088,138.9235424]); // Yaseone bus stop, Ikaho signal
const best=new Map([[S,0]]),prev=new Map(),Q=new Set([S]);
while(Q.size){let u;for(const n of Q)if(u===undefined||best.get(n)<best.get(u))u=n;Q.delete(u);
 for(const e of G.get(u)){const d=best.get(u)+e.d;if(d<(best.get(e.to)??1/0)){best.set(e.to,d);prev.set(e.to,[u,e.way]);Q.add(e.to)}}}
const ids=[E],used=new Set();while(ids[0]!==S){const[p,w]=prev.get(ids[0]);used.add(w.id);ids.unshift(p)}
const line=ids.map(i=>C.get(i));
fs.writeFileSync(P+'line_yaseone_ikaho.json',JSON.stringify(line));
const s=[0];for(let i=1;i<line.length;i++)s.push(s[i-1]+D(line[i-1],line[i]));
const L=s.at(-1),sp=line.slice(1).map((p,i)=>D(line[i],p)).sort((a,b)=>a-b);
console.log('length',L.toFixed(0),'nodes',line.length,'spacing median',sp[sp.length>>1].toFixed(1),'max',sp.at(-1).toFixed(1),'min',sp[0].toFixed(2));
console.log('ways',[...used].join(','));
// local metres, resample every 2 m
const lat0=line[0][0],k=Math.PI/180*6371008.8,xy=line.map(p=>[p[1]*k*Math.cos(lat0*Math.PI/180),p[0]*k]);
const at=d=>{let i=1;while(i<s.length-1&&s[i]<d)i++;const t=(d-s[i-1])/(s[i]-s[i-1]||1);return[0,1].map(j=>xy[i-1][j]+(xy[i][j]-xy[i-1][j])*t)};
const R=[];for(let d=0;d<=L;d+=2)R.push(at(d));
const head=R.slice(1).map((p,i)=>Math.atan2(p[1]-R[i][1],p[0]-R[i][0]));
const turn=head.slice(1).map((h,i)=>Math.atan2(Math.sin(h-head[i]),Math.cos(h-head[i])));
// radius: circle through points 8 m either side
const rad=i=>{const a=R[i-4],b=R[i],c=R[i+4];if(!a||!c)return 1e9;const A=Math.hypot(b[0]-c[0],b[1]-c[1]),B=Math.hypot(a[0]-c[0],a[1]-c[1]),Cc=Math.hypot(a[0]-b[0],a[1]-b[1]),cr=Math.abs((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]));return cr<1e-6?1e9:A*B*Cc/(2*cr)};
// corner = run of same-sign turning with radius<150 m and total >=30 deg
const corners=[];let cur=null;
for(let i=0;i<turn.length;i++){const d=(i+1)*2,sg=rad(i+1)<150?Math.sign(turn[i]):0;
 if(cur&&sg===cur.sg){cur.b=d;cur.ang+=turn[i];cur.r=Math.min(cur.r,rad(i+1))}
 else if(cur&&sg===0&&d-cur.b<=10){cur.ang+=turn[i]}
 else{if(cur)corners.push(cur);cur=sg?{sg,a:d,b:d,ang:turn[i],r:rad(i+1)}:null}}
if(cur)corners.push(cur);
const big=corners.filter(c=>Math.abs(c.ang)>=30*Math.PI/180);
const rows=big.map((c,n)=>{const m=Math.round((c.a+c.b)/2),p=at(m),deg=Math.round(c.ang*180/Math.PI);return{n:n+1,from:c.a,to:c.b,deg,dir:deg>0?'L':'R',minR:+c.r.toFixed(1),lat:+(p[1]/k).toFixed(6),lon:+(p[0]/(k*Math.cos(lat0*Math.PI/180))).toFixed(6),exitHeading:Math.round((90-head[Math.min(head.length-1,c.b/2)]*180/Math.PI+360)%360),hairpin:Math.abs(deg)>=120}});
fs.writeFileSync(P+'corners.json',JSON.stringify(rows,null,1));
console.log('corners',rows.length,'hairpins',rows.filter(r=>r.hairpin).length,'min radius',Math.min(...rows.map(r=>r.minR)));
for(const r of rows)console.log(r.n,r.from,r.to,r.deg,r.dir,r.minR,r.lat,r.lon,r.exitHeading,r.hairpin?'HP':'');
// node quality in tight corners + kinks
for(const r of rows.filter(r=>r.hairpin||r.minR<20)){const ix=s.map((v,i)=>v>=r.from-5&&v<=r.to+5?i:-1).filter(i=>i>=0);const g=ix.slice(1).map(i=>s[i]-s[i-1]);console.log('corner',r.n,'nodes',ix.length,'maxgap',Math.max(0,...g).toFixed(1))}
let kinks=[];for(let i=1;i<xy.length-1;i++){const h=(a,b)=>Math.atan2(b[1]-a[1],b[0]-a[0]);let t=h(xy[i],xy[i+1])-h(xy[i-1],xy[i]);t=Math.atan2(Math.sin(t),Math.cos(t))*180/Math.PI;if(Math.abs(t)>35)kinks.push([Math.round(s[i]),Math.round(t),+(s[i]-s[i-1]).toFixed(1),+(s[i+1]-s[i]).toFixed(1)])}
console.log('kinks>35deg [m,deg,gapBefore,gapAfter]',JSON.stringify(kinks));
