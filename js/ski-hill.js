/* The way down, seen from the side. The hill is a string of waves: a long
   fall, then a shorter rise with a crest at the end of it. Everything else
   hangs from a crest, because that is where he leaves the ground. */
window.SkiHill=(()=>{
 'use strict'
 const {min,max,cos,PI,floor,abs,sin}=Math
 const clamp=(x,a=0,b=1)=>min(b,max(a,x)),mix=(a,b,u)=>a+(b-a)*u,ease=u=>{u=clamp(u);return u*u*(3-2*u)}
 const rand=(i,k=0)=>abs(sin(i*127.1+k*311.7+13.7)*43758.5453)%1
 /* fall, drop, run up, rise. What follows hangs off the crest:
    arc   bells along the path of a jump, at this speed across and up
    shelf a high line: along, up, how long, how far it falls
    gust  wind that holds him up: from, to
    rope  from along, up to along, up, both above the snow
    ice   a thin bridge in the fall before the crest: from, to
    pup   he gets out here, and back in so many waves later
    sign  something left from the climb */
 const PLACES=[
  {id:'crown',name:'Summit Ridge',high:[2846,2710],waves:[
   [520,150,300,60],
   [620,215,360,95],
   [660,250,380,120,{arc:[500,-190]}],
   [560,205,330,95,{sign:'flag'}],
   [760,300,430,150,{arc:[560,-250],gust:[260,820]}],
   [980,300,330,85,{pup:3}],
   [600,170,320,80,{arc:[430,-60,4]}],
   [560,160,320,80],
   [620,215,380,130,{sign:'cairn'}],
   [760,310,460,185,{shelf:[400,20,930,130],arc:[590,-300]}],
   [640,240,360,110],
   [780,300,430,150,{rope:[260,185,1390,120],sign:'flag'}],
   [900,330,420,120],
   [660,250,420,160,{arc:[600,-280],gust:[300,900]}]
  ]},
  {id:'windward',name:'Windward Ice',high:[2710,2560],waves:[
   [820,290,360,100],
   [700,240,360,110,{ice:[150,560]}],
   [560,190,330,100,{arc:[520,-200]}],
   [820,300,420,150,{ice:[120,760],sign:'flag'}],
   [760,300,450,170,{shelf:[390,42,1050,165],arc:[590,-290]}],
   [640,220,340,95,{ice:[60,600]}],
   [980,300,330,85,{pup:3}],
   [560,160,310,80,{arc:[430,-60,4]}],
   [580,170,330,85],
   [700,270,430,160,{gust:[240,700],arc:[600,-290]}],
   [760,280,380,120,{ice:[90,640],sign:'cairn'}],
   [820,320,460,180,{rope:[260,185,1190,190]}],
   [640,220,340,100,{ice:[40,520]}],
   [900,340,470,190,{arc:[620,-330],gust:[320,1100]}]
  ]}
 ]
 // One long run with a roll in it, not a row of hills. A rise is only a lip to
 // leave from: higher where there is something up there to reach.
 const START=260,LONG=1.3
 const keys=[[-2000,-60],[0,0],[START,0]],shelves=[],gusts=[],ropes=[],ices=[],bells=[],pups=[],signs=[]
 let x=START,y=0
 for(const p of PLACES){
  p.x=x===START?0:x
  const crest=[]
  for(const w of p.waves){
   const more=w[4]||{},kick=more.arc||more.shelf||more.rope||more.gust,[fall,drop]=w.map(n=>n*LONG),run=w[2]*.8,rise=w[3]*(kick?.42:.26),top=x
   keys.push([x+=fall,y+=drop],[x+=run,y-=rise]);crest.push([x,y])
   if(more.ice)ices.push({l:top+more.ice[0]*LONG,r:top+more.ice[1]*LONG,id:ices.length})
   if(more.pup)pups.push({l:x-60,waves:more.pup,place:p,n:crest.length})
   if(more.sign)signs.push({x:x-40,kind:more.sign})
   if(more.shelf){const [a,up,long,down]=more.shelf;shelves.push({l:x+a,r:x+a+long,y:y-up,down,id:shelves.length+1})}
   if(more.gust)gusts.push({l:x+more.gust[0],r:x+more.gust[1],y,id:gusts.length})
   if(more.rope){const [a,b,c,d]=more.rope;ropes.push({x0:x+a,up0:b,x1:x+c,up1:d,id:ropes.length})}
   if(more.arc){
    const [vx,vy,n=5]=more.arc,row={id:bells.length,place:p.id,list:[]}
    for(let i=0;i<n;i++){const t=.3+i*.2,lift=more.gust?.45:1;row.list.push({x:x+vx*t,y:y-34+vy*t+310*t*t*lift})}
    bells.push(row)
   }
  }
  p.end=x
  p.crests=crest
 }
 for(const q of pups)q.r=q.place.crests[q.n-1+q.waves][0]-80
 const LENGTH=x
 keys.push([x+1400,y+120],[x+6000,y+160])
 // The snow, and how steep it is there
 let last=1
 function span(x){
  if(!(x>=keys[last-1][0]&&x<keys[last][0])){last=1;while(last<keys.length-1&&x>=keys[last][0])last++}
  return last
 }
 function ground(x){const i=span(x),[a,p]=keys[i-1],[b,q]=keys[i];return p+(q-p)*(1-cos(PI*clamp((x-a)/(b-a))))/2}
 const slope=x=>(ground(x+3)-ground(x-3))/6
 for(const r of ropes){r.y0=ground(r.x0)-r.up0;r.y1=ground(r.x1)-r.up1}
 // A shelf rolls a little too. Its tip curls up so it throws him on.
 function shelf(s,x){const u=clamp((x-s.l)/(s.r-s.l));return s.y+s.down*ease(u*1.08)-9*sin(u*PI*4)-(u>.9?26*((u-.9)/.1)**2:0)}
 const height=(on,x)=>on?shelf(on,x):ground(x)
 const steep=(on,x)=>on?(shelf(on,min(on.r,x+3))-shelf(on,max(on.l,x-3)))/(min(on.r,x+3)-max(on.l,x-3)):slope(x)
 const place=x=>PLACES.findLast(p=>x>=p.x)||PLACES[0]
 const altitude=x=>{const p=place(x);return mix(...p.high,clamp((x-p.x)/(p.end-p.x)))}
 /* What fell in the night. The hill stays where it is, but the snow changes
    how it rides, and the bells hang a little higher or further on. */
 const SNOW=[
  {id:'fresh',name:'Fresh snow',drag:1.1,soft:1.35,lift:1,note:'Soft landings today.'},
  {id:'wind',name:'Windy',drag:1,soft:1,lift:1.3,note:'The gusts carry further today.'},
  {id:'fast',name:'Fast snow',drag:.86,soft:.88,lift:1,note:'Quick skis today.'}
 ]
 const snow=day=>SNOW[((day||1)*2+floor((day||1)/3))%SNOW.length]
 function hang(day){
  return bells.map(b=>{const u=rand(b.id+1,day||1),far=(u-.5)*90,up=(rand(b.id+1,(day||1)+40)-.35)*34;return {...b,list:b.list.map(q=>({x:q.x+far,y:q.y-up}))}})
 }
 return {PLACES,LENGTH,START,shelves,gusts,ropes,ices,bells,pups,signs,keys,ground,slope,shelf,height,steep,place,altitude,snow,hang,clamp,mix,ease,rand}
})()
