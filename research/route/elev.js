// usage: node elev.js  -> GSI DEM PNG tiles (cached in ../route/dem), profile, side slopes, sunset horizon
const fs=require('fs'),zlib=require('zlib'),P=__dirname+'/../route/';
const line=JSON.parse(fs.readFileSync(P+'line_yaseone_ikaho.json')),corners=require(P+'corners.json');
let fetched=0;const cache=new Map();
function png(b){let p=8,w,h,ct,idat=[];while(p<b.length){const n=b.readUInt32BE(p),t=b.toString('ascii',p+4,p+8),d=b.subarray(p+8,p+8+n);if(t==='IHDR'){w=d.readUInt32BE(0);h=d.readUInt32BE(4);ct=d[9];if(d[8]!==8||d[12])throw'png format'}if(t==='PLTE')idat.plte=d;if(t==='IDAT')idat.push(d);p+=n+12}
 const bpp={2:3,6:4,3:1}[ct],r=zlib.inflateSync(Buffer.concat(idat)),st=w*bpp,o=Buffer.alloc(st*h);
 for(let y=0;y<h;y++){const f=r[y*(st+1)];for(let x=0;x<st;x++){const a=x>=bpp?o[y*st+x-bpp]:0,u=y?o[(y-1)*st+x]:0,c=y&&x>=bpp?o[(y-1)*st+x-bpp]:0,q=a+u-c,pa=Math.abs(q-a),pb=Math.abs(q-u),pc=Math.abs(q-c);o[y*st+x]=(r[y*(st+1)+1+x]+[0,a,u,(a+u)>>1,pa<=pb&&pa<=pc?a:pb<=pc?u:c][f])&255}}
 return (x,y)=>{const i=y*st+x*bpp;return ct===3?[...idat.plte.subarray(o[i]*3,o[i]*3+3)]:[o[i],o[i+1],o[i+2]]}}
async function tile(src,z,x,y){const k=`${src}_${z}_${x}_${y}`;if(!cache.has(k)){const f=P+'dem/'+k+'.png';if(!fs.existsSync(f)){await new Promise(r=>setTimeout(r,300));const res=await fetch(`https://cyberjapandata.gsi.go.jp/xyz/${src}/${z}/${x}/${y}.png`,{headers:{'User-Agent':'route-research/1.0'}});fetched++;fs.writeFileSync(f,res.ok?Buffer.from(await res.arrayBuffer()):'')}const b=fs.readFileSync(f);cache.set(k,b.length?png(b):null)}return cache.get(k)}
async function px(src,z,X,Y){const t=await tile(src,z,X>>8,Y>>8);if(!t)return null;const[r,g,b]=t(X&255,Y&255),v=r*65536+g*256+b;return v===8388608?null:(v<8388608?v:v-16777216)*0.01}
async function h(p,src,z){const n=256*2**z,X=(p[1]+180)/360*n-.5,l=p[0]*Math.PI/180,Y=(1-Math.log(Math.tan(l)+1/Math.cos(l))/Math.PI)/2*n-.5,x=Math.floor(X),y=Math.floor(Y),fx=X-x,fy=Y-y;
 const v=[await px(src,z,x,y),await px(src,z,x+1,y),await px(src,z,x,y+1),await px(src,z,x+1,y+1)];if(v.includes(null))return null;return(v[0]*(1-fx)+v[1]*fx)*(1-fy)+(v[2]*(1-fx)+v[3]*fx)*fy}
const best=async p=>{for(const[s,z]of[['dem5a_png',15],['dem5b_png',15],['dem_png',14]]){const v=await h(p,s,z);if(v!==null)return{h:v,s}}return{h:null}};
const M=111195,cl=Math.cos(36.49*Math.PI/180),D=(a,b)=>Math.hypot((a[1]-b[1])*M*cl,(a[0]-b[0])*M);
const s=[0];for(let i=1;i<line.length;i++)s.push(s[i-1]+D(line[i-1],line[i]));const L=s.at(-1);
const at=d=>{d=Math.max(0,Math.min(L,d));let i=1;while(i<s.length-1&&s[i]<d)i++;const t=(d-s[i-1])/(s[i]-s[i-1]);return[0,1].map(j=>line[i-1][j]+(line[i][j]-line[i-1][j])*t)};
(async()=>{
 const prof=[],src={};for(let d=0;;d+=50){d=Math.min(d,L);const p=at(d),e=await best(p),e10=await h(p,'dem_png',14),e1=await h(p,'dem1a_png',17);prof.push({d:Math.round(d),lat:+p[0].toFixed(6),lon:+p[1].toFixed(6),h:+e.h.toFixed(2),src:e.s,h10:e10&&+e10.toFixed(2),h1:e1&&+e1.toFixed(2)});src[e.s]=(src[e.s]||0)+1;if(d>=L)break}
 const g=prof.slice(1).map((p,i)=>({d:prof[i].d,g:(p.h-prof[i].h)/(p.d-prof[i].d)*100})).filter((x,i)=>prof[i+1].d-prof[i].d>20);
 console.log('sources',src,'start',prof[0].h,'end',prof.at(-1).h,'drop',(prof[0].h-prof.at(-1).h).toFixed(1),'max h',Math.max(...prof.map(p=>p.h)),'avg grad',((prof.at(-1).h-prof[0].h)/L*100).toFixed(2));
 console.log('steepest down',JSON.stringify([...g].sort((a,b)=>a.g-b.g).slice(0,5).map(x=>[x.d,+x.g.toFixed(1)])),'steepest up',JSON.stringify([...g].sort((a,b)=>b.g-a.g).slice(0,4).map(x=>[x.d,+x.g.toFixed(1)])),'uphill segs',g.filter(x=>x.g>0.5).length,'/',g.length);
 const d2=g.slice(1).map((x,i)=>Math.abs(x.g-g[i].g)).sort((a,b)=>a-b);console.log('grad change between 50m segs median/95%',d2[d2.length>>1].toFixed(1),d2[d2.length*.95|0].toFixed(1));
 const rms=k=>{const a=prof.filter(p=>p[k]!=null).map(p=>p[k]-p.h);return a.length?[a.length,(Math.sqrt(a.reduce((t,v)=>t+v*v,0)/a.length)).toFixed(2),Math.max(...a.map(Math.abs)).toFixed(1)]:'none'};console.log('diff vs best: dem10',rms('h10'),'dem1a',rms('h1'));
 console.log('profile/500m',prof.filter(p=>p.d%500===0).map(p=>p.d+':'+Math.round(p.h)).join(' '));
 fs.writeFileSync(P+'elevation_50m.json',JSON.stringify(prof));
 // side drop: terrain 60 m left/right of road, heading downhill
 const off=(p,brg,r)=>[p[0]+r*Math.cos(brg)/M,p[1]+r*Math.sin(brg)/(M*cl)];
 const brg=(a,b)=>Math.atan2((b[1]-a[1])*cl,b[0]-a[0]);
 const sides=[];for(let d=250;d<L;d+=500){let l=0,r=0,n=0;const hs=[];for(let e=d-250;e<d+250&&e<L;e+=50){const p=at(e),b=brg(at(e-20),at(e+20)),c=(await best(p)).h;l+=(await best(off(p,b-Math.PI/2,60))).h-c;r+=(await best(off(p,b+Math.PI/2,60))).h-c;n++}sides.push([d,Math.round((brg(at(d-250),at(d+250))*180/Math.PI+360)%360),+(l/n).toFixed(1),+(r/n).toFixed(1)])}
 console.log('per500m [mid,travelBearing,leftDh@60m,rightDh@60m]',JSON.stringify(sides));
 // sunset: NOAA-style declination; azimuth where centre is at apparent horizon, plus terrain horizon (dem_png z12, no trees)
 const rad=Math.PI/180,sun={equinox:0,midsummer:23.44,lateNov:-20.5};
 const sunAt=(dec,ha)=>{const la=36.49*rad,d=dec*rad,H=ha*rad,el=Math.asin(Math.sin(la)*Math.sin(d)+Math.cos(la)*Math.cos(d)*Math.cos(H)),az=Math.atan2(-Math.cos(d)*Math.sin(H),Math.sin(d)*Math.cos(la)-Math.cos(d)*Math.sin(la)*Math.cos(H));return[el/rad,(az/rad+360)%360]};
 const horizon=async(p,az)=>{const z0=(await best(p)).h+1.2;let m=-9;for(let r=40;r<25000;r*=1.04){const v=await h(off(p,az*rad,r),'dem_png',12);if(v===null)continue;m=Math.max(m,Math.atan2(v-z0-r*r/2/6371000*.87,r)/rad)}return m};
 for(const[name,dec]of Object.entries(sun)){for(let ha=0;;ha+=.25){const[el,az]=sunAt(dec,ha);if(el<-.83){console.log(name,'flat-horizon sunset azimuth',az.toFixed(0));break}}
  const seen={};for(const elev of[10,3]){let ha=0;while(sunAt(dec,ha)[0]>elev)ha+=.25;const az=sunAt(dec,ha)[1],vis=[];for(let d=0;d<L;d+=100)if(await horizon(at(d),az)<elev)vis.push(d);
   const cv=[];for(const c of corners)if(await horizon([c.lat,c.lon],az)<elev)cv.push(c.n);console.log(' sun elev',elev,'az',az.toFixed(0),'road pts clear',vis.length,'/',Math.ceil(L/100),'corners',JSON.stringify(cv),'ranges',JSON.stringify(vis.reduce((a,d)=>{const x=a.at(-1);x&&d-x[1]===100?x[1]=d:a.push([d,d]);return a},[])))}}
 console.log('tiles fetched',fetched,'files',fs.readdirSync(P+'dem').length,'missing',fs.readdirSync(P+'dem').filter(f=>!fs.statSync(P+'dem/'+f).size));
})();
