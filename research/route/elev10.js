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
(async()=>{const out=[];for(let d=0;d<L;d+=10){const p=at(d);out.push({d,h:await h(p,"dem1a_png",17)??(await best(p)).h})}fs.writeFileSync(P+"elevation_10m_dem1a.json",JSON.stringify(out));
const g=out.slice(1).map((x,i)=>(x.h-out[i].h)*10);
const bad=g.map((v,i)=>[i*10,+v.toFixed(0)]).filter(x=>x[1]>6||x[1]<-16);console.log("10m segs outside -16..+6 %:",JSON.stringify(bad));
const sm=out.map((x,i)=>{const w=out.slice(Math.max(0,i-3),i+4);return w.reduce((a,b)=>a+b.h,0)/w.length});const res=out.map((x,i)=>x.h-sm[i]).slice(3,-3);console.log("rms residual vs 70m average",Math.sqrt(res.reduce((a,v)=>a+v*v,0)/res.length).toFixed(2),"tiles fetched",fetched);
for(const[a,b]of[[7180,7380],[7900,8080]])console.log(out.filter(x=>x.d>=a&&x.d<=b).map(x=>x.d+":"+x.h.toFixed(1)).join(" "))})();