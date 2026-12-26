// Does the real line fit the plan? Resamples to 2 m, smooths, and measures radius, room between hairpin legs, and heading against the sun.
import fs from 'node:fs';
const raw=JSON.parse(fs.readFileSync(new URL('line_yaseone_ikaho.json',import.meta.url))),a=raw.line||raw.points||raw,R=Math.PI/180,k=Math.cos(36.49*R)*111320;
const P=a.map(([u,v])=>[(v-a[0][1])*k,(u-a[0][0])*110950]);
const spl=[];for(let i=0;i<P.length-1;i++){const p0=P[Math.max(0,i-1)],p1=P[i],p2=P[i+1],p3=P[Math.min(P.length-1,i+2)];const d=(a,b)=>Math.max(1e-6,Math.sqrt(Math.hypot(a[0]-b[0],a[1]-b[1])));const t0=0,t1=t0+d(p0,p1),t2=t1+d(p1,p2),t3=t2+d(p2,p3);const n=Math.max(2,Math.ceil(Math.hypot(p2[0]-p1[0],p2[1]-p1[1])/.5));
 for(let j=0;j<n;j++){const t=t1+(t2-t1)*j/n,L=(A,B,x,y)=>[0,1].map(c=>((y-t)*A[c]+(t-x)*B[c])/(y-x));const A1=i?L(p0,p1,t0,t1):p1,A2=L(p1,p2,t1,t2),A3=i<P.length-2?L(p2,p3,t2,t3):p2,B1=i?L(A1,A2,t0,t2):A2,B2=i<P.length-2?L(A2,A3,t1,t3):A2;spl.push(L(B1,B2,t1,t2));}}
const res=(p,st)=>{const o=[p[0]];let acc=0;for(let i=1;i<p.length;i++){let[x,y]=p[i-1],[u,v]=p[i],l=Math.hypot(u-x,v-y);while(acc+l>=st){const f=(st-acc)/l;x+=(u-x)*f;y+=(v-y)*f;o.push([x,y]);l=Math.hypot(u-x,v-y);acc=0}acc+=l}return o};
let q=res(spl,2);for(const sm of [0,2,4]){let s=q;for(let r=0;r<sm;r++)s=s.map((p,i)=>i&&i<s.length-1?[0,1].map(c=>.25*s[i-1][c]+.5*p[c]+.25*s[i+1][c]):p);
 const cur=s.map((p,i)=>{if(i<2||i>s.length-3)return 0;const A=s[i-2],B=s[i+2],x=(p[0]-A[0])*(B[1]-A[1])-(p[1]-A[1])*(B[0]-A[0]),h=(m,n)=>Math.hypot(m[0]-n[0],m[1]-n[1]);return 2*x/(h(A,p)*h(p,B)*h(A,B))});
 const tight=[];cur.forEach((c,i)=>{if(Math.abs(c)>1/14&&(!tight.length||i-tight.at(-1).i>15))tight.push({i,r:1/Math.abs(c)});else if(tight.length&&i-tight.at(-1).i<=15&&1/Math.abs(c)<tight.at(-1).r)tight.at(-1).r=1/Math.abs(c)});
 console.log('smooth',sm,'len',(s.length-1)*2,'min R',Math.min(...cur.map(c=>1/Math.abs(c))).toFixed(1),'under 14 m:',tight.map(t=>`${t.i*2}m R${t.r.toFixed(1)}`).join(', '));if(sm===4)globalThis.S=s}
let near=[];for(let i=0;i<S.length;i++)for(let j=i+30;j<S.length;j++){const d=Math.hypot(S[i][0]-S[j][0],S[i][1]-S[j][1]);if(d<45)near.push([d,i*2,j*2])}near.sort((a,b)=>a[0]-b[0]);console.log('closest legs',near.filter((n,i)=>near.findIndex(m=>Math.abs(m[1]-n[1])<150)===i).slice(0,6).map(n=>`${n[0].toFixed(0)}m between ${n[1]} and ${n[2]}`).join('; '));
const hd=S.slice(1).map((p,i)=>(Math.atan2(p[0]-S[i][0],p[1]-S[i][1])/R+360)%360);const seg=(f,t,z)=>{const h=hd.slice(f/2,t/2);return (100*h.filter(x=>Math.abs((x-z+540)%360-180)<50).length/h.length).toFixed(0)};
for(const z of [245,271,300,320,340,0,30,60,90])console.log('sun az',z,'in view % whole',seg(0,7700,z),'hairpins',seg(4900,5800,z));
console.log('bbox m',Math.max(...S.map(p=>p[0]))-Math.min(...S.map(p=>p[0]))|0,Math.max(...S.map(p=>p[1]))-Math.min(...S.map(p=>p[1]))|0);
