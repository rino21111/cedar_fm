/* Black enamel over brass. Build the two eyecups on the actual display
   grid once per orientation. The glass never goes onto a journal print. */
window.FieldGlass=(()=>{
 'use strict'
 const {min,max,abs,round,floor,cos,sin,PI}=Math
 function mask(g,w,h){
  const gap=min(w*.185,max(0,(w-h*1.03)*.5)),rx=w*.49-gap,ry=h*.483
  const radius=min(rx,ry),cx=w*.5,cy=h*.5
  const img=g.createImageData(w,h),a=img.data
  const colors=[
   '060c16','101d29','233641','364955','5f7168','926641','d89c5c','ffe0a0',
   '09151f','0f212b','172e35','234045','071019','19333b','43595c','a57b50'
  ].map(v=>[0,2,4].map(i=>parseInt(v.slice(i,i+2),16)))
  for(let y=0;y<h;y++){
   const v=(y-cy)/ry
   for(let x=0;x<w;x++){
    const u=(x-cx+(x<cx?gap:-gap))/rx,r=Math.sqrt(u*u+v*v)
    const index=(y*w+x)*4
    const d=floor((r-1)*radius)
    const angle=-.81*v-.51*u
    let color,alpha=255
    if(d<0){
     // Two short reflected arcs on the coated edge. Leave the middle
     // of each circle clear, including the overlap at the bridge.
     const k=max(0,(r-.76)/.24)
     color=0;alpha=round(k*k*146+65*max(0,(r-.966)/.034))
     if((d===-3||d===-4&&angle>.93)&&angle>.78){
      color=14;alpha=147
     }else if(d===-5&&angle<-.88){
      color=4;alpha=112
     }
    }else if(d<13){
     const light=angle>.62?2:angle>.05?1:0
     color=[0,0,1,2+light,8,5+light,angle>.88?7:15,1,2+light,11,10,9,0][d]
    }else if(d<21){
     // The rubber grip ridges follow each barrel, even at full width.
     const rib=floor(Math.atan2(u,v)*radius)
     color=d===13?2:d===20?0:rib%4===0?8:rib%4===1&&angle>0?11:9
    }else color=d===21?13:d===24?1:d<24?8:12
    const [red,green,blue]=colors[color]
    a[index]=red;a[index+1]=green;a[index+2]=blue;a[index+3]=alpha
   }
  }
  g.putImageData(img,0,0)
  const {box,oval,dot,line}=SceneRaster.pens(g)
  for(const side of [-1,1])for(const sign of [-1,1]){
   const x=cx+side*(gap+rx*.84),y=cy+sign*ry*.83
   if(x<7||x>w-7||y<8||y>h-9)continue
   oval(x,y+1,6,6,'#050b14')
   oval(x,y,5,5,'#233642');oval(x,y,4,4,'#101b29')
   oval(x,y,3,3,'#774736');oval(x,y-1,3,2,'#c18754')
   dot(x-2,y-3,'#ffdc90',3)
   line(x-2,y-side,x+2,y+side,'#271923')
  }
  // Fine etched divisions just inside the lower outside quadrant.
  for(const side of [-1,1])for(let i=0;i<13;i++){
   const a=.31+i*.031,dx=side*cos(a),dy=sin(a)
   const x=cx+side*gap+dx*(rx-10),y=cy+dy*(ry-10),n=i%3?2:5
   line(x,y,x-dx*n,y-dy*n,'#0a1728aa',2)
   line(x,y,x-dx*n,y-dy*n,i===6?'#ffe68a':'#fff0c9ab')
  }
  if(gap>rx*.46){
   const y=min(13,round(ry*.073))
   box(cx-26,0,52,y+2,'#040913')
   box(cx-24,0,48,y,'#233a43')
   box(cx-23,y-3,46,2,'#38565c')
   box(cx-24,y,48,1,'#93714d')
   for(const x of [cx-25,cx+22]){
    box(x,0,3,y-1,'#824e39');box(x+1,1,1,y-3,'#efb16b')
   }
   g.canvas.wheel=y
  }
  return g.canvas
 }
 function barrel(g,mask,zoom){
  const h=mask.wheel
  if(!h)return
  const x=round(mask.width/2),{box,dot}=SceneRaster.pens(g)
  for(let i=-20+round(zoom*16)%4;i<20;i+=4){
   box(i+x,0,1,h-2,'#08121e')
   box(i+x+1,2,1,h-6,'#566465')
  }
  const u=x+round(32*(zoom-1.5))
  box(u-1,0,3,h-5,'#f1b36c')
  dot(u-1,h-4,'#faebbf',3)
 }
 function reticle(g,x,y,r,focus,target){
  x=round(x);y=round(y)
  const {box,line}=SceneRaster.pens(g)
  const shade='#0b1523c9',cream=focus?'#ffdd77':'#fff5d6'
  for(const dx of [-1,1])for(const dy of [-1,1]){
   const n=target?min(13,round(r*.27)):6
   const u=x+r*dx,v=y+r*dy
   g.save();g.translate(u,v);g.scale(-dx,-dy)
   box(0,-1,n+2,3,shade);box(-1,0,3,n+2,shade)
   box(1,0,n,1,cream);box(0,1,1,n,cream)
   if(n>=8){
    box(2,1,3,1,'#eda64e');box(1,2,1,3,'#eda64e')
    box(n+4,-1,4,3,shade);box(n+5,0,2,1,cream)
   }
   g.restore()
  }
  // A split ring closes clockwise as the bird comes into focus.
  if(!focus)return
  for(let k=0;k<48;k++){
   const a=PI*(k/24-.5),lit=k<focus*48
   const n=r+6,m=n+(k%6===0?5:2)
   const dx=cos(a),dy=sin(a)
   line(x+n*dx-1,y+n*dy-1,x+m*dx-1,y+m*dy-1,shade,3)
   line(x+n*dx,y+n*dy,x+m*dx,y+m*dy,lit?cream:'#acb6a6')
  }
 }
 return {mask,barrel,reticle}
})()
