// Draws the game's logo and icon, pixel by pixel. Needs Playwright, like the smoke test:
//   node tools/logo.cjs [outDir]      writes logo.png (one pixel for each pixel of art) and icon.png to assets/
// The letters are shapes snapped to a pixel grid, no font. The light of the candle colors them: RAMP runs from beside the flame out into the dusk.
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const out = process.argv[2] || path.join(__dirname, '../assets');
const draw = async () => {
const SS=8;
function mask(w,h,fn){const c=new OffscreenCanvas(w*SS,h*SS),x=c.getContext('2d',{willReadFrequently:true});x.scale(SS,SS);x.fillStyle=x.strokeStyle='#fff';x.lineJoin='round';fn(x);const d=x.getImageData(0,0,w*SS,h*SS).data,m=new Uint8Array(w*h);for(let y=0;y<h;y++)for(let i=0;i<w;i++){let s=0;for(let b=0;b<SS;b++)for(let a=0;a<SS;a++)s+=d[((y*SS+b)*w*SS+i*SS+a)*4+3];m[y*w+i]=s/(SS*SS*255)>=.5?1:0}return m}
const hx=c=>[parseInt(c.slice(1,3),16),parseInt(c.slice(3,5),16),parseInt(c.slice(5,7),16)];
class Img{constructor(w,h){this.w=w;this.h=h;this.d=new Uint8ClampedArray(w*h*4)}
 set(x,y,c,a=255){x|=0;y|=0;if(x<0||y<0||x>=this.w||y>=this.h||!c)return;const i=(y*this.w+x)*4,[r,g,b]=hx(c);if(a<255&&this.d[i+3]){const k=a/255;this.d[i]=this.d[i]*(1-k)+r*k;this.d[i+1]=this.d[i+1]*(1-k)+g*k;this.d[i+2]=this.d[i+2]*(1-k)+b*k;return}this.d[i]=r;this.d[i+1]=g;this.d[i+2]=b;this.d[i+3]=a}
 rect(x,y,w,h,c){for(let j=0;j<h;j++)for(let i=0;i<w;i++)this.set(x+i,y+j,c)}
 has(x,y){return x>=0&&y>=0&&x<this.w&&y<this.h&&this.d[(y*this.w+x)*4+3]>200}
 put(m,f){for(let y=0;y<this.h;y++)for(let x=0;x<this.w;x++)if(m[y*this.w+x]){const c=typeof f=='string'?f:f(x,y,(a,b)=>x+a>=0&&y+b>=0&&x+a<this.w&&y+b<this.h&&!!m[(y+b)*this.w+x+a]);if(c)this.set(x,y,c)}}
 outline(c,diag=true){const a=[];for(let y=0;y<this.h;y++)for(let x=0;x<this.w;x++)if(!this.has(x,y)){let n=0;for(let j=-1;j<2;j++)for(let i=-1;i<2;i++)if((i||j)&&(diag||!i||!j)&&this.has(x+i,y+j))n=1;if(n)a.push([x,y])}for(const[x,y]of a){const i=(y*this.w+x)*4;this.d[i+3]=0;this.set(x,y,c)}}
 sprite(rows,pal,ox,oy){rows.forEach((r,y)=>[...r].forEach((k,x)=>pal[k]&&this.set(ox+x,oy+y,pal[k])))}
 glow(cx,cy,rs,c){ // stepped light behind everything
  for(let y=0;y<this.h;y++)for(let x=0;x<this.w;x++){const i=(y*this.w+x)*4;if(this.d[i+3])continue;const r=Math.hypot(x-cx,y-cy);for(const[R,a]of rs)if(r<R){this.set(x,y,c,a);break}}}
 async url(k=1){const c=new OffscreenCanvas(this.w,this.h);c.getContext('2d').putImageData(new ImageData(this.d,this.w,this.h),0,0);const o=new OffscreenCanvas(this.w*k,this.h*k),x=o.getContext('2d');x.imageSmoothingEnabled=false;x.drawImage(c,0,0,this.w*k,this.h*k);const b=new Uint8Array(await(await o.convertToBlob()).arrayBuffer());let s='';for(const v of b)s+=String.fromCharCode(v);return btoa(s)}}
const down=(m,w,h,n)=>{const o=new Uint8Array(w*h);for(let y=0;y<h;y++)for(let x=0;x<w;x++)for(let k=0;k<=n;k++)if(y>=k&&m[(y-k)*w+x]){o[y*w+x]=1;break}return o};
const P=(x,ox,oy,d,rule)=>{x.save();x.translate(ox,oy);x.fill(new Path2D(d),rule||'evenodd');x.restore()};
const S=(x,ox,oy,d,w)=>{x.save();x.translate(ox,oy);x.lineWidth=w;x.stroke(new Path2D(d));x.restore()};
const FL=['....o....','....oo...','...ooo...','...oyo.o.','..ooyyoo.','.ooyyyoo.','.oyywyyoo','ooywwwyoo','oyywwwyyo','oyywwwyyo','.oyywyyo.','..ooyoo..'];
const FP={o:'#f08a2c',y:'#ffc94d',w:'#fff6d0',r:'#c9502a'};
const mix=(a,b,t)=>{const A=hx(a),B=hx(b);return'#'+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,'0')).join('')};
const bay=[[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]],dith=(x,y)=>(bay[y&3][x&3]+.5)/16;
function logo(){const W=216,H=84,B=38,g=new Img(W,H);
 const D='M0 0H13C22 0 27 6 27 17S22 34 13 34H0ZM9 8V26H12C16 26 18 23 18 17S16 8 12 8Z',u='M0 11H8.5V24C8.5 27 9.5 28 11.5 28S14.5 27 14.5 24V11H23V34H15V32C13 34 10.5 35 8 35C3 35 0 32 0 27Z',k='M0 0H8.5V20L14 11H24L15.5 21.5L25 34H14.5L8.5 25.5V34H0Z',w='M0 11H8.5L11.5 25L15 11H21L24.5 25L27.5 11H36L30 34H21L18 22L15 34H6Z';
 const s='M23 11V17.5H11C9.4 17.5 8.6 17.9 8.6 18.7S9.4 19.8 11 19.8H14.5C21 19.8 24 22 24 26.6S20.5 34 14 34H1V27.5H13.5C15 27.5 15.8 27 15.8 26.2S15 25.2 13.5 25.2H10C3.5 25.2 .4 22.8 .4 18.4S4 11 10.5 11Z',c='M20 18C17.5 15.5 15 14.9 12.5 14.9C7.5 14.9 4.3 17.6 4.3 22.7S7.5 30.6 12.5 30.6C15 30.6 17.5 30 20 27.4';
 let X=6;const at={};const m=mask(W,H,x=>{for(const[n,d,wd,st]of[['D',D,27],['u',u,23],['s',s,24],['k',k,25],['w',w,36],['i',null,10],['c',c,21.5,8.2],['k2',k,25]]){at[n]=X;if(d)st?S(x,X,B,d,st):P(x,X,B,d);X+=wd+(n=='k'?1:2.6)}});
 const ix=Math.round(at.i),cx=ix+4,cy=B+1;const im=mask(W,H,x=>x.fillRect(ix,B+13,9,21));
 const RAMP=['#fff0b8','#ffd873','#f7b64c','#e08c42','#cc7452','#ab6276','#8a60a0','#7357a6'];
 const lit=(x,y)=>{const d=Math.hypot((x-cx)*.9,(y-cy)*1.1)/15.5-.35;const f=Math.floor(d),r=d-f;return Math.max(0,Math.min(7,f+(r>dith(x,y)?1:0)))};
 const all=m.map((v,i)=>v||im[i]);const ex=down(all,W,H,5);g.put(ex,(x,y)=>mix(RAMP[lit(x,y)],'#160d22',.74));
 g.put(m,(x,y,n)=>{const l=lit(x,y);const toward=x<cx?1:-1;if(!n(0,-1)||(!n(toward,0)&&l<6))return mix(RAMP[Math.max(0,l-1)],'#ffffff',.35);if(!n(0,1))return mix(RAMP[l],'#2a1430',.3);return RAMP[l]});
 g.put(im,(x,y)=>{const t=x-ix;const drip=[3,6,4,2,2,3,7,5,2][t];return y-B-13<drip?'#fffbe6':t<2?'#d9b98a':t>6?'#d9b98a':'#f6e2b4'});
 g.rect(cx,B+10,1,3,'#3a2030');g.sprite(FL,FP,ix,B-2);
 g.outline('#120b1c');g.glow(cx,cy+3,[[13,150],[20,95],[29,50],[40,24]],'#ff9d3c');return g}

const bg=(g,f)=>{for(let y=0;y<32;y++)for(let x=0;x<32;x++)g.set(x,y,f(x,y))};
const disc=(cx,cy,cols,R)=>(x,y)=>{const r=Math.hypot(x-cx,y-cy)/R,f=Math.floor(r);return cols[Math.min(cols.length-1,f+(r-f>dith(x,y)?1:0))]};
function flameBig(g,cx,by,s){const m=mask(32,32,x=>{x.translate(cx,by);x.scale(s,s);x.fill(new Path2D('M0 0C-6 0-8-4-7.5-8C-7-12-3-14-2-20C3-17 3.5-13 4.5-11C5.5-12 5.5-13 5.4-14.5C8-11 8.4-8 7.8-5C7-1.5 4 0 0 0Z'))}),n=mask(32,32,x=>{x.translate(cx,by-1);x.scale(s*.66,s*.66);x.fill(new Path2D('M0 0C-6 0-8-4-7.5-8C-7-12-3-13-1-18C3-14 7-11 7.4-7C7.8-2 4 0 0 0Z'))}),o=mask(32,32,x=>{x.translate(cx,by-1);x.scale(s*.36,s*.36);x.fill(new Path2D('M0 0C-6 0-8-4-7.5-8C-7-12-3-13 0-18C3-13 7-11 7.4-7C7.8-2 4 0 0 0Z'))});g.put(m,'#f08a2c');g.put(n,'#ffc94d');g.put(o,'#fff6d0')}
function icon() {const g=new Img(32,32);bg(g,disc(16,11,['#b4603e','#7a3d52','#4a2c58','#2f2048','#21163a'],5.2));g.rect(11,20,10,12,'#f6e2b4');g.rect(11,20,2,12,'#d9b98a');g.rect(19,20,2,12,'#d9b98a');[3,6,4,2,2,3,2,7,5,2].forEach((d,i)=>g.rect(11+i,20,1,d,'#fffbe6'));g.rect(15,17,2,3,'#3a2030');flameBig(g,16,18,.8);return g}
return { logo: await logo().url(1), icon: await icon().url(8) };
};
(async () => { const b = await chromium.launch(), p = await b.newPage(); const o = await p.evaluate(draw); for (const n in o) fs.writeFileSync(path.join(out, n + '.png'), Buffer.from(o[n], 'base64')); await b.close(); })();
