/* A step-touch on the music room floor. All dimensions here refer to the
   1280 x 720 room raster, where a standing cel is 172 pixels tall. */
window.CedarDance=(()=>{
 'use strict'
 const {sin,cos,PI,round,floor,max,min,atan2,hypot}=Math
 const grid=SceneRaster.scale,tau=2*PI
 const clamp=x=>max(0,min(1,x)),smooth=t=>(t=clamp(t),t*t*(3-2*t))
 const turns=[10,25]
 const jump=t=>max(0,4*t*(1-t))
 function step(state,song,dt,calm){
  // A tape or a loop can cross zero several times within a phrase.
  // Keep counting bars while following the *fraction* of the live beat.
  const rate=song.bpm<61?2:song.bpm>136?.5:1
  const phase=song.beats*rate
  // The audio clock can advance by several frames on a slower phone.
  // Follow it directly. Rebase only if a loop wraps or the meter changes.
  const prev=state.beat??(phase-floor(phase))
  const elapsed=phase-state.phase
  const b=state.beat=state.phase==null?prev:state.rate===rate&&elapsed>=0?
   prev+elapsed:max(prev,phase+round(prev+song.bpm*rate*dt/60-phase))
  state.phase=phase;state.rate=rate
  const q=b%32
  const turnAt=turns.find(at=>q>=at&&q<at+1.55)
  const turn=!calm&&turnAt!=null?q-turnAt:-1
  const hello=!calm&&q>=5.3&&q<8.6
  const facing=b<1.25||hello?'left':turn<0?'down':turn<.44?'right':turn<1.04?'up':'left'
  const meet=calm?0:smooth((q-4.6)/1.3)-smooth((q-8.25)/1.5)
  const orbit=calm?0:clamp((q-13.2)/4.4)
  const lap=orbit>0&&orbit<1
  const radius=91
  const x=round(-96+8*meet+radius*(1-cos(tau*orbit)))/grid
  const y=round(4+27*sin(tau*orbit))/grid
  let pose='stand',dir='right',lift=0,t=b%1,stride=b*1.4%1,poised=true
  if(calm){
   pose=q%8<3?'tilt':'happy';t=1
  }else if(b<1.18){
   pose='tilt';t=1
  }else if(lap){
   pose='walk'
   dir=orbit<.09?'down':orbit<.43?'right':orbit<.58?'up':orbit<.94?'left':'down'
   stride=orbit*7%1
  }else if(hello){
   // Fold into a play bow before the paw touches his palm on six.
   const rise=jump((q-5.68)/.87)
   lift=round(91*rise)
   pose=q<6.86?'happy':'tilt'
   t=rise>0?2.68:pose==='tilt'?1:2.02
  }else if(turn>=0){
   pose='walk'
   dir=turn<.44?'down':turn<1.04?'left':'up'
  }else if(q>=8.6&&q<9.3||q>29.6&&q<31.75){
   pose='tilt';t=2.1
  }else if(q>17.60&&q<19.5||q>27&&q<29.6){
   poised=false;t=q/1.5
  }else if(b%4>3.40&&q<31.8){
   pose='happy';t=2.01
  }else{
   const accent=b%4<1
   // A light prance for three counts and a higher leap on the downbeat.
   lift=round((accent?23:7)*jump((b%1-.02)/(accent?.72:.5)))
   if(lift>0){pose=accent?'happy':'walk';t=2.68}
  }
  return {b,q,facing,turn,hello,x,y,dog:{pose,dir,t,stride,lift:lift/grid,poised}}
 }

 // Clip from the same jacket or t-shirt and bare-footed frames used
 // while walking. Each part stays on the room grid all the way through
 // Daylight.actor, including the shadow and thin rim of window light.
 const poses=[{},{}]
 function cel(coat,name,pose='stand',dir='left',stride=0,t=0){
  const set=poses[+!!coat]
  if(!set[name]){
   const c=document.createElement('canvas')
   c.width=180;c.height=218
   const g=c.getContext('2d')
   g.scale(grid,grid)
   Sprites.person(g,90/grid,200/grid,{pose,dir,stride,t,jacket:coat})
   set[name]=c
  }
  return set[name]
 }
 function cut(g,img,path){
  g.save()
  if(path)g.clip(path)
  g.drawImage(img,-90,-200)
  g.restore()
 }
 const head=new Path2D('M-34 -181H34V-129L18 -124L9 -123L5 -120H-5L-10 -123L-18 -124L-34 -129Z')
 const shirt=new Path2D('M-19 -121H19L18 -116L15 -108V-87L17 -80V-69L9 -67H-9L-18 -69L-17 -80L-14 -104L-17 -111Z')
 const jacket=new Path2D('M-24 -125H24V-115L14 -101L15 -86L18 -74L17 -66H-18L-17 -74L-15 -85L-14 -101L-19 -109L-24 -112Z')
 const armCoat=new Path2D('M16 -115L24 -116L35 -104V-82L16 -81L13 -93V-104L10 -107Z')
 const armTee=new Path2D('M12 -114L22 -115L31 -100V-92L14 -90L12 -103Z')
 const fist=new Path2D('M-47 -84L-38 -90L-30 -87L-28 -85L-29 -71L-34 -66L-47 -65Z')
 function stroke(g,x,y,u,v,width,color){
  g.beginPath();g.moveTo(x,y);g.lineTo(u,v)
  g.lineCap='round';g.lineWidth=width;g.strokeStyle=color;g.stroke()
 }
 function leg(g,front,d,shift,drop,weight){
  const foot=d*(11+round(weight*6)),lift=round(9*weight*weight)
  const hip=shift+d*9,hy=-67+drop
  const knee=round(.5*(hip+foot)+d*(.48*drop+.25*lift)),ky=round(-46+.57*drop-.46*lift)
  const left=d<0
  g.save()
  g.translate(foot,-lift-9)
  g.rotate(atan2(knee-foot,-ky-lift-9))
  g.scale(1,hypot(knee-foot,-ky-lift-9)/37)
  g.drawImage(front,left?64:90,153,26,48,left?-15:-11,-38,26,48)
  g.restore()
  shorts(g,front,hip,hy,knee,ky,left)
 }
 function shorts(g,front,hip,hy,knee,ky,left){
  g.save()
  g.translate(knee,ky)
  g.rotate(atan2(hip-knee,ky-hy))
  g.scale(1,hypot(ky-hy,hip-knee)/21)
  // Standing poses have both hands beside the pockets. Use the inner
  // fabric up to the hem so none of the thumb travels with the leg.
  const edge=left?-10:9
  g.drawImage(front,left?76:90,132,14,16,-9,-22,18,16)
  stroke(g,edge*.83,-21,edge,-7,2,'#281b1b')
  g.drawImage(front,left?71:90,147,19,9,left?-10:-9,-7,19,9)
  g.restore()
 }
 function arm(g,front,coat,d,weight,up,cross,b,low){
  const sx=16,sy=-106
  const ex=round(28+up*9+5*cross-6*low),ey=round(-80-26*up+weight+4*low)
  const elbow=atan2(-18-8*up+3*sin(b*PI),12+up*3-27*cross)
  const angle=elbow+(1.45-1.5*up-elbow)*low
  const hx=round(ex+24*cos(angle)),hy=round(ey+24*sin(angle))
  g.save()
  if(d<0)g.scale(-1,1)
  // Crease of the shoulder. The upper arm rotates under the cuff.
  stroke(g,sx,sy,ex,ey,13,'#281b1b')
  stroke(g,sx,sy,ex,ey,10,'#ed9e67')
  g.save()
  g.translate(sx,sy)
  g.rotate(atan2(ey-sy,ex-sx)-1.31)
  g.scale(1,hypot(ey-sy,ex-sx)/25)
  g.translate(-sx,-sy)
  cut(g,front,coat?armCoat:armTee)
  g.restore()
  // The original curled fingers from the passing stride close over the wrist.
  g.save()
  g.translate(ex,ey)
  g.rotate(atan2(hy-ey,hx-ex)-PI/2)
  g.drawImage(front,105,coat?117:111,14,coat?14:19,-7,0,14,hypot(hx-ex,hy-ey))
  g.restore()
  g.translate(hx,hy)
  g.rotate(atan2(hy-ey,hx-ex))
  g.scale(-1,1);g.translate(35,78)
  cut(g,cel(coat,'grip','walk','left',.065),fist)
  g.restore()
 }
 function grin(g,blink){
  g.fillStyle='#512021';g.fillRect(-5,-130,9,3)
  g.fillRect(-6,-131,1,2);g.fillRect(4,-131,1,2)
  g.fillStyle='#ffe5cb';g.fillRect(-4,-130,7,1)
  g.fillStyle='#d5785c';g.fillRect(-3,-128,5,1)
  if(!blink)return
  for(const x of [-9,7]){
   g.fillStyle='#e69d6b';g.fillRect(x-4,-143,9,7)
   g.fillStyle='#f4b379';g.fillRect(x-4,-140,9,4)
   g.fillStyle='#471e1d';g.fillRect(x-3,-140,7,1)
   g.fillStyle='#421b1b';g.fillRect(x-2,-141,5,1)
  }
 }
 function shuffle(g,b,calm,coat){
  const sway=sin((b-.19)*PI),pulse=cos((b-.08)*tau)
  const shift=round(sway*(calm?3:7))
  const drop=round((pulse+1)*(calm?1:3))
  const front=cel(coat,'front','stand','down')
  for(const d of [-1,1])leg(g,front,d,shift,drop,calm?0:max(0,-d*sway))
  g.save();g.translate(shift,drop)
  g.drawImage(front,76,132,28,10,-15,-69,30,10)
  const lean=sin((b-.25)*PI)*(calm?.018:.068)
  g.translate(0,-67);g.rotate(lean);g.translate(0,67)
  const accent=.5+.5*cos((b-.48)*tau)
  // Alternate a quiet heel-toe with the high pumps. Ease the forearms
  // down over the phrase so they stay loose between the bigger gestures.
  const q=b%32
  const low=calm?.92:max(1-smooth((q-2)/1.9),smooth((q-11)/2)-smooth((q-18)/2),smooth((q-27)/1.7))
  for(const d of [-1,1]){
   const high=floor(b/8)%2?accent:(.5+.5*d*sway)
   const up=calm?.23:high*(.63+.37*accent)
   const cross=calm?.35:(1-high)*(.48+.52*accent)
   arm(g,front,coat,d,d*3*sway,up,cross,b,low)
  }
  cut(g,front,coat?jacket:shirt)
  g.translate(0,-121)
  g.rotate(sin(PI*(b-.12))*(calm?.04:.098))
  g.translate(0,121-round(accent))
  cut(g,front,head)
  grin(g,(b+.68)%7<.24)
  g.restore()
 }
 // The palm follows the dog down. Pivot at the hip, step the front foot
 // out and let the back heel lift before dropping to the petting pose.
 function kneel(g,coat,u){
  const reach=cel(coat,'palm','reach')
  const front=cel(coat,'front','stand','down')
  u=smooth(u)
  const x=round(16*u),y=round(27*u-63)
  function calf(kx,ky,ax,ay,angle){
   stroke(g,kx,ky,ax,ay,16,'#2b1715')
   stroke(g,kx,ky,ax,ay,13,'#d4875b')
   stroke(g,kx,ky-2,kx,ky+1,9,'#f6b47f')
   g.save();g.translate(ax,ay)
   g.rotate(atan2(kx-ax,ay-ky))
   const h=hypot(ay-ky,kx-ax)
   g.drawImage(front,91,156,17,24,-8,-h+1,17,h-1)
   g.restore()
   g.save();g.translate(ax,ay)
   g.rotate(angle)
   g.beginPath();g.moveTo(-23,0);g.lineTo(-6,-1);g.lineTo(2,-5)
   g.lineTo(13,-2);g.lineTo(13,14);g.lineTo(-23,14);g.closePath();g.clip()
   g.drawImage(reach,68,182,37,18,-23,-7,37,18)
   g.restore()
  }
  // Far shin, cuff, and flat foot.
  const far=-5-15*u
  calf(far,-43+7*u,-4-11*u,-10,0)
  shorts(g,front,x-4,y-2,far,-43+7*u,true)
  const nx=-8*sin(PI*u),ny=-44+27*u
  calf(nx,ny+3,4+21*u,-10-12*u,-1.07*u)
  shorts(g,front,x+4,y-2,nx,ny,false)
  g.save()
  g.translate(x,y);g.rotate(-.46*u)
  g.beginPath();g.moveTo(-70,-140);g.lineTo(40,-140);g.lineTo(40,-9)
  g.lineTo(14,-7);g.lineTo(9,4);g.lineTo(-70,4);g.closePath();g.clip()
  g.drawImage(reach,0,0,180,143,-90,-138,180,143)
  g.restore()
 }
 function person(g,x,y,o){
  const {dance:{q,b,turn,facing,hello},calm,jacket:coat}=o
  g.save();g.translate(x,y);g.scale(1/grid,1/grid)
  g.imageSmoothingEnabled=false
  if(b<1.25)cut(g,cel(coat,'look'))
  else if(turn>=0){
   const back=facing==='up'
   cut(g,cel(coat,'step-'+facing,back?'reach':'walk',facing,.89))
  }else if(hello){
   if(q<6.52)cut(g,cel(coat,'palm','reach'))
   else if(q<7.06)kneel(g,coat,(q-6.52)/.54)
   else if(q<7.98){
    const pats=q>7.25&&q<7.67
    cut(g,cel(coat,pats?'pat2':'pat','pet','left',0,pats?.62:0))
   }else if(q<8.47)kneel(g,coat,(8.47-q)/.49)
   else cut(g,cel(coat,'look'))
  }else shuffle(g,b,calm,coat)
  g.restore()
 }
 return {person,step}
})()
