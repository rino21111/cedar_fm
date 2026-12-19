/* Eight cane pipes under the worklamp. The warp, the wool nap and the
   longitudinal grain are baked once. Only the played lip changes. */
window.CedarPipes=(()=>{
 'use strict'
 const {PI,sin,cos,abs,round,floor}=Math
 const keys=Array.from({length:8},(_,i)=>({x:136+i*64,y:36}))
 const tips=[298,270,256,232,211,192,183,168],radii=[31,31,30,31,29,30,29,28]
 const ink='#341520',umber='#6f301d',honey='#ffca63',wax='#fff4b0'
 let board,seed=461
 const rand=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
 function grad(g,x,y,u,v,...colors){
   const f=g.createLinearGradient(x,y,u,v)
   colors.forEach((c,i)=>f.addColorStop(i/(colors.length-1),c))
   return f
 }
 function paint(g,c,w){
   if(w){g.strokeStyle=c;g.lineWidth=w;g.stroke()}
   else{g.fillStyle=c;g.fill()}
 }
 function oval(g,x,y,r,h,c,w){
   g.beginPath();g.ellipse(x,y,r,h,0,0,2*PI);paint(g,c,w)
 }
 function arc(g,x,y,r,h,a,b,c,w){
   g.beginPath();g.ellipse(x,y,r,h,0,a,b);paint(g,c,w)
 }
 function line(g,x,y,u,v,c,w){
   g.beginPath();g.moveTo(x,y);g.lineTo(u,v);paint(g,c,w)
 }
 function body(g,r,last){
   g.beginPath()
   g.ellipse(0,36,r,14,0,PI,2*PI)
   g.ellipse(0,last-11,r-1,11,0,0,PI)
   g.closePath()
 }
 function tube(g,i){
   const r=radii[i],last=tips[i],y=last-11
   const cross=(...colors)=>grad(g,-r,0,r,0,...colors)
   g.save()
   g.translate(keys[i].x,0)
   body(g,r,last)
   paint(g,cross('#632620','#cd6c29','#ffca62','#ffe28c','#ffcd6c','#eaa144','#d8822f','#b25722','#81351e','#60201c','#843819','#3f181e'))
   paint(g,ink,2.5)
   g.save();g.clip()
   // Uneven sun curing, fine straw striations, and a few darker fibres.
   g.fillStyle=grad(g,0,38,0,last,'#ffdb790d','#ffd78200','#9e451813','#73132945')
   g.fillRect(-r,20,r*2,last)
   g.fillStyle=['#db711509','#ffaa3c15','#943f1417','#ffe98d0d'][i%4]
   g.fillRect(-r,20,r*2,last)
   for(let j=0;j<220;j++){
     const x=cos(rand()*PI)*(r-1),a=rand()*last
     const d=rand()*rand()*last*.76+2
     line(g,x,a,x+rand()*1.5-.75,a+d,j%3?'#73301e25':'#fff7be40',.5+rand()*1.4)
   }
   for(let j=0;j<14;j++){
     const x=rand()*r*1.8-r*.9,a=rand()*last
     line(g,x,a,x-.2,a+rand()*4,'#56201466',1.3)
   }
   // The maker’s small mountain stamp on the bass cane.
   if(i===0){
     for(const dy of [1,0]){
       const mark=dy?'#ffda8199':'#743319cc'
       g.save();g.translate(-2,244+dy)
       oval(g,5,-11,2.8,2.8,mark)
       for(const [x,m] of [[-15,10],[0,7]]){
         line(g,x,3,x+m,3-m*1.4,mark,1.8)
         line(g,x+m,3-m*1.4,x+m*2,3,mark,1.8)
       }
       arc(g,0,2,15,5,.38,2.76,mark,1.3)
       g.restore()
     }
   }
   // Nodes, the dark edge of the sealed end and twin burnt rings.
   const ring=(a,c,w)=>arc(g,0,a,r-.55,11,0,PI,c,w)
   ring(y,'#471627',4);ring(y-3,'#ae5919',3)
   ring(y-3,cross(umber,honey,'#ffbb52','#75331c',umber),1.4)
   ring(y-6,'#632019be',1.4)
   ring(y-12,'#88401d77',1.8);ring(y-13,'#fff0a67a',1)
   ring(56,'#65231ca6',1.6);ring(59,'#77291caf',2.1)
   ring(61,'#fff2a055',1)
   g.fillStyle=grad(g,0,116,0,151,'#300819f8','#3d101bad','#4110181a','#3f131400')
   g.fillRect(-r,116,r*2,35)
   g.restore()
   // Sanded bevels on the open lip, end grain and amber reflected
   // light just inside the bore.
   oval(g,0,38,r,14,cross(umber,honey,'#b65b24','#6b1e17',ink))
   oval(g,0,38,r,14,'#561d17',1.3)
   oval(g,0,36,r,14,grad(g,-r,24,r,51,honey,wax,'#ffd778','#c16925','#f6b349'))
   oval(g,0,36,r,14,umber,1.6)
   for(let j=0;j<130;j++){
     const a=rand()*2*PI,t=rand()
     line(g,(r-1-4*t)*cos(a),36+(13-3*t)*sin(a),(r-3-4*t)*cos(a),36+(12-3*t)*sin(a),j%3?'#9d451e4f':'#fffad57e',.8)
   }
   oval(g,0,36,r-6,10,grad(g,0,26,0,46,'#100c18','#2d0f18','#79301c','#c0732d'))
   oval(g,0,36,r-6,10,umber,1.2)
   oval(g,-2,34,r-9,8,grad(g,0,26,0,42,'#150a14','#1d0f15','#481516'))
   arc(g,0,36,r-6,10,2.74,5.05,'#4f181a',2.3)
   arc(g,0,36,r-5,11,.32,2.85,'#fff1a6',1.6)
   arc(g,0,36,r-.5,14,3.53,4.92,'#fff8d1',2.1)
   arc(g,0,36,r-1,14,1.83,2.59,'#fff8bd',1.3)
   g.restore()
 }
 // A woven band with interlocking stepped lozenges. Row colours are
 // sampled in the cloth's coordinates, including the dip over each cane.
 const bow=x=>1.1*cos((x-136)*PI/32)+.55*sin(x/22)+.8*cos(x/57)
 const yarn=[[38,16,31],[114,25,31],[210,52,32],[246,129,40],[255,208,121],[248,232,171],[23,58,63],[24,112,112],[65,172,147]]
 function swatch(c,r){
   const a=abs(c%32-15.5),b=abs(r-11),p=floor(c/32)%2
   if(b>=8)return [2,1,4,0][b-8]
   if(b===7)return c%6<3?7:6
   const d=floor(a/2)+b
   if(d>7)return [4,0,1,2,3,2,1][d-8]
   if(d===7)return 0
   if(!d)return 0
   return (p?[0,5,3,2,1,4,6]:[0,4,8,7,6,5,1])[d]
 }
 function cloth(g){
   const img=g.createImageData(522,54),d=img.data
   for(let x=0;x<522;x++){
     const u=x+99,dip=round(bow(u)),c=floor((x+123)/2)
     const shade=.93+.07*cos((u-120)*PI/32)+.07*cos(x/180)
     const edge=Math.min(1,.35+Math.min(x,521-x)*.08)
     for(let y=0;y<46;y++){
       const row=floor(y/2),id=swatch(c,row)
       const k=4*((y+4+dip)*522+x),w=.88+.11*((c+y)%2)+.06*(x%2)+.19*(rand()-.5)
       for(let a=0;a<3;a++)d[k+a]=yarn[id][a]*shade*w*edge
       d[k+3]=255
     }
   }
   // putImageData ignores transparency. Transfer the irregular selvage
   // through a small canvas to preserve the cane below.
   const strip=document.createElement('canvas')
   strip.width=img.width;strip.height=img.height
   strip.getContext('2d').putImageData(img,0,0)
   g.drawImage(strip,99,77)
   for(const y of [82,126]){
     for(let x=99;x<621;x+=4){
       const q=y+bow(x)
       line(g,x,q+1,x+4,q-1,ink,5)
       line(g,x,q,x+4,q-2,'#903719',3.5)
       line(g,x,q,x+3,q-2,x%8===3?honey:'#e48a35',2)
       line(g,x+1,q-1,x+2,q-2,wax,1)
     }
   }
 }
 function fringe(g){
   // A braided side tie and a pair of cut wool tassels.
   for(let i=0;i<2;i++){
     const len=i?30:62
     for(let j=0;j<len;j++){
       const x=616+(i?31:14)*sin(j/len*1.86),y=92+j
       oval(g,x,y,4,3,ink)
       line(g,x-2,y,x+2,y-2,[umber,honey,'#cb461d',ink][j%4],2)
     }
     g.save();g.translate(i?646:630,92+len);g.rotate(i?-.2:.09)
     const ramp=i?[ink,'#902521','#ff602a','#ffa234','#ce3020',umber,ink]:[ink,'#094447','#2c918c','#68b8a8','#267878','#143638',ink]
     for(let j=0;j<2;j++)for(let k=0;k<34;k++){
       const u=(k-17)/17
       line(g,u*4,2,11*u+rand()*2,27+rand()*7-u*u*4,j?ramp[Math.min(6,floor((u+1)*3+rand()))]:ink,j?1.8:5)
     }
     oval(g,0,-1,6,5,ink)
     oval(g,0,-2,5,4,grad(g,-5,0,5,0,...ramp))
     for(let j=0;j<3;j++){
       line(g,-5,3+j*2,5,2+j*2,umber,2.6)
       line(g,-4,2+j*2,3,1+j*2,honey,1.1)
     }
     g.restore()
   }
 }
 function bake(){
   const c=document.createElement('canvas')
   c.width=720;c.height=330
   const g=c.getContext('2d',{willReadFrequently:true})
   g.lineCap='round'
   for(let i=0;i<8;i++)tube(g,i)
   cloth(g);fringe(g)
   const pic=g.getImageData(0,0,c.width,c.height),a=pic.data
   for(let j=0;j<a.length;j+=4){
     if(!a[j+3])continue
     const grit=(rand()-.5)*15
     for(let k=0;k<3;k++)a[j+k]=round((a[j+k]+grit)/6)*6
   }
   g.putImageData(pic,0,0)
   const tile=document.createElement('canvas')
   tile.width=c.width;tile.height=c.height
   const t=tile.getContext('2d')
   t.shadowColor='#170716d9';t.shadowBlur=12;t.shadowOffsetX=11;t.shadowOffsetY=13
   t.drawImage(c,0,0)
   t.shadowBlur=3;t.shadowOffsetX=3;t.shadowOffsetY=5
   t.drawImage(c,0,0)
   return tile
 }
 function draw(g,active=-1,breath=0){
   if(!board)board=bake()
   g.drawImage(board,0,0)
   if(!keys[active])return
   const r=radii[active]
   g.save();g.translate(keys[active].x,36)
   g.globalAlpha*=.64+.36*Math.min(1,Math.max(0,breath))
   arc(g,0,0,r-1,14,0,2*PI,wax,3)
   arc(g,0,0,r-6,10,0,2*PI,honey,2)
   oval(g,0,0,r-6,10,grad(g,0,-10,0,10,'#da361637','#ec6415a6','#ffed8a'))
   const shine=g.createRadialGradient(-5,10,1,-4,10,r-3)
   shine.addColorStop(0,'#fff9acc7');shine.addColorStop(1,'#ffb73900')
   oval(g,0,13,r-1,24,shine)
   g.restore()
 }
 return {keys,draw}
})()
