const {PNG}=require("pngjs"),fs=require('fs');
fs.mkdirSync('assets/waystones/textures/item',{recursive:true});
const pn=new PNG({width:32,height:32});
let colors="1d1316 3a201a 583023 76482e 9b5d34 be8147 e4ab5c f9d78a fff1bc 0b242c 103d42 155e60 1b8580 29a59b 4ad4b6 91f9cf e0ffdc".split(" ").map(v=>Number('0x'+v));
function put(x,y,k){if(k<0)return;let c=colors[k],i=(x+32*y)*4;pn.data[i]=c>>16;pn.data[i+1]=c>>8;pn.data[i+2]=c;pn.data[i+3]=255}
for(let y=0;y<32;y++)for(let x=0;x<32;x++){
 const X=x-15.5,Y=y-15.5,a=Math.abs(X),b=Math.abs(Y),m=Math.max(a,b),n=Math.min(a,b),l=-X-Y;
 let c=-1;
 let body=m<=11.5&&m+n<=18,point=m+n<=15&&m<=14.5,pegs=m<=10.5&&n>=7.5;
 if(body||point||pegs){
  c=l>3?5:l<-4?3:4;if((x+y)%5==1)c--;
  if(m+n===18||m==11.5||m+n===15&&m>=11.5||m===14.5)c=0;
  if((m+n===17&&m>=8||m===10.5)&&c)c=l>0?6:2;
  if(m>=10.5&&m+n<=14)c=n===.5?(l>0?7:5):l>0?5:3;
  if(n>=7.5&&m<=10.5)c=m===10.5||n===7.5?0:(l>=0?6:4);
  if(m+n<=15&&m<=10.5)c=(m+n===15||m===10.5)?1:((x-y+32)%6===0?4:5);
  if(m+n<=13&&m<=9.5)c=(m+n===13||m===9.5)?l>0?7:5:1;
  if(m>=10.5&&n<=.5)c=m===11.5?14:m===10.5?11:2;
  let d=Math.sqrt(a*a+b*b);if(d<=8.6)c=0;
  if(d<=7.65){let v=Math.sqrt((X+2.5)**2+(Y+3)**2);c=v<2.2?15:v<4.2?14:v<5?13:v<7.1?12:v<8?11:10;
    if(d>=6.6)c=Y>0?12:10;
    if(d>=5.5&&Y>=3&&X>0)c=13;
    if(Y>=2.5&&X<-2)c=11;
    if(a+b<4.1)c=10;if(a+b<3.1)c=9;
    if((X===-2.5||X===-3.5)&&Y===-3.5||X===-3.5&&Y===-2.5)c=16;
    if(X===3.5&&Y===-3.5)c=15;
  }
 } put(x,y,c)
}
fs.writeFileSync('assets/waystones/textures/item/wooden_warp_stone.png',PNG.sync.write(pn));
