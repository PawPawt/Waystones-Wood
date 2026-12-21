const fs=require('fs'),{PNG}=require('pngjs');
const dir='assets/waystones/',md=dir+'models/',tx=dir+'textures/block/';
for(const p of [md+'block/',md+'item/',tx,dir+'blockstates/'])fs.mkdirSync(p,{recursive:true});
const write=(p,d)=>fs.writeFileSync(p,JSON.stringify(d,null,2)+'\n');
const N=256, atlas=new PNG({width:N,height:N}),maps=new Map();let X=1,Y=1,dh=0;
const cols={
 bark:['291918','38201b','4c2a1e','5d3322','764329','8c5633','a16d3e','b68049','d79c58'],
 oak:['492717','64381d','804922','9d602e','b8793b','cb8e4a','dda95e','efbd71','ffdb95'],
 dark:['201417','2c1817','39201c','48281e','573120','673e29','7c4c2e','915b36','ac7349'],
 gold:['62391d','855225','ab6e30','c38a42','e0a451','f5c36b','ffdc92','fff1af','fff6d0'],
 teal:['10292c','113f3c','145651','197368','229589','39b9a1','72d8b8','aeefcd','e1ffdd'],
};
const color=h=>parseInt(h,16),clamp=(a,b,c)=>Math.max(b,Math.min(a,c)),C=(p,i)=>color(cols[p][clamp(Math.round(i),0,8)]);
let seed=829;function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
function tile(style,W,H){
 let id=style+':'+W+':'+H;if(maps.has(id))return maps.get(id);
 let a=style.split('.'),P=a[0],pat=a[1]||'',gr=a[2]||'h';let pix=new Uint32Array(W*H);
 const set=(x,y,c)=>{if(x>=0&&x<W&&y>=0&&y<H)pix[x+y*W]=c};
 const line=(x,y,u,v,c)=>{for(let j=y;j<=v;j++)for(let i=x;i<=u;i++)set(i,j,c)};
 const rect=(x,y,u,v,c)=>{line(x,y,u,y,c);line(x,v,u,v,c);line(x,y,x,v,c);line(u,y,u,v,c)};
 const diamond=(cx,cy,r,t)=>{for(let x=0;x<W;x++)for(let y=0;y<H;y++){let dx=x-cx,dy=y-cy,d=Math.abs(dx)+Math.abs(dy);if(d<=r) set(x,y,d==r?C('dark',1):d==r-1?C('gold',dy+dx<0?5:2):C(t,Math.min(8,Math.max(2,6+(dy<0?1:-1)+(dx<0?.5:-.5)-Math.floor(d/2))))) }};
 const v=gr==='v',end=gr==='end';
 let L=v?H:W,D=v?W:H;
 for(let j=0;j<D;j++){
  let idx=(P==='dark'?3.9:P==='oak'?4.7:P==='gold'?4.8:4.2)+(rand()-.5)*2.1,delta=0;
  for(let i=0;i<L;i++){
   let x=v?j:i,y=v?i:j;if(rand()<.22)delta=(rand()-.5)*2.1;
   let f=idx+delta+0.52*(rand()-.5);if(end){let d=Math.min(x,y,W-1-x,H-1-y);f=(d%4===1?2.5:4.5)+Math.sin(x*.4)*.7+rand()*1.2}
   if(gr==='deck'){let d=Math.min(x,y,W-1-x,H-1-y);f=4.1+Math.cos(d*2.12)*1.05+Math.sin((x+y)*.58)*.7+rand()*.8;if(x===y||x===W-y-1)f-=1.55;if(d===0)f+=1.2;}
   if(pat==='face'){f=3.8+(idx-4)*.65+delta*.75+Math.cos(j*2)*.6;if(j===0||j===D-1)f=1.3;if(i<2)f-=.45;}
   else if(pat!=='plain'){
    if(H>=3&&y===0)f+=1.38;if(H>=3&&y===H-1)f-=1.65;
    if(W>2&&x===0)f+=.52;if(W>2&&x===W-1)f-=1.07;
    if(v&&j==1&&W>=4)f+=.75;
   }
   set(x,y,C(P,f))
  }
 }
 if(pat==='foot'){
  line(0,H-1,W-1,H-1,C('dark',0));for(let i of [3,W-4]){line(i,0,i,H-2,C('dark',1));line(i+1,1,i+1,H-2,C('oak',2))}
  for(let i of [1,W-3]){set(i,1,C('gold',4));set(i,2,C('gold',2))}
 }
 if(pat==='frieze'){
  let n=W/2;for(let x=0;x<W;x++){let d=Math.abs(n-.5-x);
    if(d<10&&d>4){let y=(d>7?2:3);set(x,y,C('dark',1));set(x,y+1,C('oak',6))}
    if(d===9.5||d===6.5){set(x,1,C('gold',4));set(x,2,C('gold',3))}
    if(d===5.5||d===8.5)set(x,4,C('dark',1));
  }
  for(let x of [2,W-3]){line(x,0,x,H-1,C('dark',2));set(x,1,C('gold',3))}
 }
 if(pat==='roof'){
  for(let i=0;i<W;i++){let d=Math.min(i,W-1-i);
   if(d%4===0)line(i,0,i,H-1,C('dark',1));else if(d%4===1)line(i,0,i,H-2,C('bark',6));
   if(d%4===2)set(i,H-2,C('oak',3));
  }
 }
 if(pat==='peg'){line(0,0,W-1,0,C('oak',6));if(W>=4&&H>=4){let i=W/2-1,j=H/2-1;line(i,j,i+1,j+1,C('dark',1));set(i,j,C('gold',6));set(i+1,j,C('gold',4));set(i,j+1,C('gold',3))}}
 if(pat==='braid'){for(let i=0;i<W;i++){let j=i%4;set(i,0,C('gold',j===0?2:j===1?6:5));if(H>1)set(i,1,C('oak',j===3?1:j===0?6:4));}}
 if(pat==='seal'){
  rect(0,0,W-1,H-1,C('bark',1));diamond(W/2-.5,H/2-.5,Math.floor(Math.min(W,H)/2),'teal');
  if(H>=8){line(W/2-1,H/2-1,W/2,H/2,C('teal',7));set(W/2-1,H/2-1,C('teal',8));}
 }
 if(pat==='face'){
  const glyph=['.......##.......','......#..#......','.....#....#.....','....#..##..#....','...#..#..#..#...','....#..##..#....','.....#....#.....','......#..#......','.......##.......','...#...##...#...','...##..##..##...','....##.##.##....','.....######.....','.......##.......','.......##.......','......#..#......','.....#....#.....','....#..##..#....','...#..####..#...','....#..##..#....','.....#....#.....','......#..#......','.......##.......'];
  for(let i=0;i<glyph.length;i++)for(let j=0;j<16;j++)if(glyph[i][j]==='#'){let x=j+W/2-8,y=i+Math.floor((H-glyph.length)/2);set(x,y+1,C('bark',5));set(x,y,C('dark',1));}
  for(let j of [0,W-1])for(let y=2;y<H-2;y+=7)set(j,y,C('bark',4))
 }
 if(pat==='grain'){
  let n=W/2;for(let i=0;i<W;i++){if(i%5===2)line(i,0,i,Math.max(0,H-2),C('bark',3));}
 }
 if(pat==='jewel'){for(let y=0;y<H;y++)for(let x=0;x<W;x++)set(x,y,C('teal',4.8+((x+y)%5)*.32+((x>y)?-.7:.8)+(x===1&&y===1?2:0)-(x==W-1||y==H-1?2:0)))}
 if(X+W+2>N){X=1;Y+=dh+2;dh=0}if(Y+H+2>N)throw Error('Full '+Y);
 for(let y=-1;y<=H;y++)for(let x=-1;x<=W;x++){
  let p=((Y+y)*N+X+x)*4,c=pix[clamp(y,0,H-1)*W+clamp(x,0,W-1)];atlas.data[p]=c>>16;atlas.data[p+1]=c>>8;atlas.data[p+2]=c;atlas.data[p+3]=255;
 }
 let uv=[X,Y,X+W,Y+H].map(n=>n*16/N);maps.set(id,uv);X+=W+2;dh=Math.max(dh,H);return uv;
}
const els=[],dirs=['north','east','south','west','up','down'];
function box(name,from,to,body,cap,others){
 const [x,y,z]=from,[u,v,w]=to;
 const F={};for(let i=0;i<6;i++){
  let side=dirs[i],top=i>=4,W=Math.round((i<4&&i%2?w-z:u-x)*2),H=Math.round((top?w-z:v-y)*2);
  let s=typeof body==='object'?body[side]||body.other:body;if(top)s=cap||s.split('.')[0]+'.edge.end';if(others?.[side])s=others[side];
  let uv=tile(s,W,H);
  F[side]={uv,texture:'#wood'};
 }
 els.push({name,from,to,faces:F});
}
function layer(name,y,h,p,style,cap){box(name,[p,y,p],[16-p,y+h,16-p],style,cap||style.split('.')[0]+'.edge.deck')}
function corners(name,lo,hi,y,b,s,cap){for(let x of [lo,16-hi])for(let z of [lo,16-hi])box(name,[x,y,z],[x+hi-lo,b,z+hi-lo],s,cap)}
function bands(name,y,b,width,inset,thick,s,cap){
 for(let i=0;i<4;i++){let v=i<2?inset:16-inset-thick,l=8-width/2,r=8+width/2;
 let from=(i%2==0)?[l,y,v]:[v,y,l],to=(i%2==0)?[r,b,v+thick]:[v+thick,b,r];
 box(name,from,to,typeof s==='object'?{[dirs[[0,3,2,1][i]]]:s.main,other:s.other}:s,cap)
 }}
// Low, half-lapped timber footing and relief-carved plinth.
layer('foot.shadow',0,.5,.5,'dark.plain');
layer('foot.beam',.5,2.5,0,'bark.foot','bark.edge.deck');
layer('foot.step',3,.5,.5,'oak.plain','oak.edge.deck');
layer('pedestal',3.5,3,1,'bark.frieze','bark.edge.deck');
corners('foot.tenon',.5,2.5,3.5,6.5,'oak.peg.v','oak.edge.end');
bands('foot.jade',3.5,6.5,4,.5,.5,{main:'dark.seal',other:'bark.edge'});
layer('pedestal.sill',6.5,1,1,'dark.edge','bark.edge.deck');
layer('plinth.honey',7.5,1,1.5,'oak.edge','oak.edge.deck');
layer('plinth.trim',8.5,.5,2,'dark.plain');
layer('post.shoe',9,1.5,2.5,'bark.grain.v','bark.edge.deck');
layer('post.binding',10.5,1,2.5,'gold.braid','oak.edge.deck');
// The fixed rune plane sits outside these 10 × 10 wooden faces.
layer('post',11.5,10.5,3,'dark.face.v','bark.edge.end');
corners('post.stiles',2.5,4,12.5,21,'oak.bevel.v','oak.edge.end');
corners('post.feet',2.5,4,11.5,12.5,'bark.edge','bark.edge.end');
corners('post.necks',2.5,4,21,22,'bark.edge','bark.edge.end');
layer('post.upperBinding',22,1,2.5,'gold.braid','oak.edge.deck');
layer('post.shoulder',23,1,2.5,'bark.edge','bark.edge.deck');
layer('capital',24,1.5,2,'oak.edge','oak.edge.deck');
corners('bracket',1.5,4,24.5,26,'bark.peg','bark.edge.end');
layer('eaves.underside',25.5,.5,1.5,'dark.plain');
layer('eaves',26,1.5,.5,'dark.roof','bark.edge.deck');
layer('eaves.edge',27.5,.5,.5,'oak.plain','oak.edge.deck');
corners('eaves.caps',.5,2.5,28,28.5,'bark.plain','bark.edge.end');
layer('roof.middle',28,1,2.5,'bark.edge','bark.edge.deck');
layer('roof.high',29,1,3,'bark.edge','oak.edge.deck');
layer('crown',30,1,4,'dark.edge','bark.edge.deck');
layer('crown.gold',31,.5,4.5,'gold.plain','oak.edge.deck');
layer('crown.gem',31.5,.5,5.5,'teal.jewel','teal.jewel');
bands('crest.back',24.5,28.5,4,0,.5,{main:'dark.seal',other:'bark.edge'},'oak.edge.deck');
bands('crest.trim',24,24.5,2.5,.5,1.5,'oak.plain');
const material={particle:'minecraft:block/stripped_oak_log',wood:'waystones:block/wooden_waystone'};
function half(upper){
 let data=[];for(let el of els){
  const bot=el.from[1],top=el.to[1];if((upper&&top<=16)||(!upper&&bot>=16))continue;
  let m=JSON.parse(JSON.stringify(el));
  if(bot<16&&top>16){
   for(const s of dirs.slice(0,4)){
    let uv=m.faces[s].uv;if(upper)uv[3]=uv[1]+(uv[3]-uv[1])*(top-16)/(top-bot);else uv[1]=uv[3]-(uv[3]-uv[1])*(16-bot)/(top-bot)
   }
   if(upper){m.from[1]=16;delete m.faces.down}else{m.to[1]=16;delete m.faces.up}
  }
  if(upper){m.from[1]-=16;m.to[1]-=16}data.push(m);
 }return {textures:material,elements:data};
}
write(md+'block/wooden_waystone_top.json',half(true));write(md+'block/wooden_waystone_bottom.json',half(false));
write(md+'item/waystone.json',{textures:material,elements:els});
fs.writeFileSync(tx+'wooden_waystone.png',PNG.sync.write(atlas));console.log({parts:els.length,tiles:maps.size,height:Y+dh,width:N});


