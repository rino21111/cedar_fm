/* At the bottom he looks back up. The whole run stands in front of him the way
   a trail map draws a mountain: wide at the foot, narrow at the top, built from
   the same hill the skis ran on, with his line drawn down it. */
window.SkiCard=(()=>{
 'use strict'
 const {min,max,round,floor,abs,hypot,exp}=Math
 const M=window.SkiMountain,{clamp,mix,rand}=M
 const END=2930
 const hex=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16))
 const SNOW=['#4f6fc8','#6f90e2','#93b0f5','#b8cafb','#dbdef9','#f3ebf0','#fffaf0'].map(hex)
 const ROCK=['#1f2850','#364270','#56628f','#848ca8','#c2b9b2'].map(hex)
 const WOOD=['#12344a','#184a50','#22604f','#37764a','#5d8f46'].map(hex)
 const ICE=['#2f7fbd','#58a8d8','#8fd0ec','#d0f1fa'].map(hex)
 const BARE=['#54442f','#7a6a35','#99923f','#c1b552'].map(hex)
 const maps=new Map()
 // Where a point on the hill lands on the map, from the middle of the run
 function plan(w,h){
  const total=M.row(M.LENGTH).d,foot=h*1.005,head=h*.13,lift=h/430
  const wide=z=>w/mix(330,150,(z/END)**.8)
  const y=(z,d,rise)=>mix(head,foot,.35*z/END+.65*min(1.03,d/total))-rise*lift
  return {wide,y,x:(z,u)=>w/2+(u+M.centre(z)*.5)*wide(z)}
 }
 function relief(w,h){
  const key=w+'/'+h
  if(maps.has(key))return maps.get(key)
  const c=document.createElement('canvas');c.width=w;c.height=h
  const g=c.getContext('2d'),im=g.createImageData(w,h),d=im.data,at=plan(w,h)
  const top=new Int16Array(w).fill(h),far=new Float32Array(w*h),steps=round(h*1.6)
  let last=null
  // From the foot up, so whatever is nearer hides what is behind it.
  for(let i=steps;i>=0;i--){
   const z=i/steps*END,p=M.row(z),k=at.wide(z),mid=at.x(z,0),now=new Float32Array(w)
   for(let j=0;j<w;j++){
    const u=(j+.5-mid)/k,x=p.cx+u;now[j]=M.height(x,z,p)
    if(!last||!j)continue
    const rise=now[j]+p.d,y=max(0,round(at.y(z,p.d,rise)))
    if(y>=top[j])continue
    const gx=(now[j]-now[j-1])*k,gz=(last[j]-now[j])/(END/steps),out=abs(u)-p.w
    const steep=hypot(gx,gz)
    const kind=out>45?steep>1.3?2:0:M.ground(x,z,steep,p)
    const light=kind===2?clamp(.42+.42*gx/(1+abs(gx))+(M.noise(x/5+z/9,now[j]/5)-.5)*.75):clamp(.56+gx*.5-(gz+p.slope)*.5)
    const set=kind===2?ROCK:kind===3||kind===1||kind===6?ICE:kind===4?BARE:out>4&&p.flank>.55?WOOD:SNOW
    const t=set[min(set.length-1,floor(light*set.length))]
    for(let q=y;q<top[j];q++){const o=q*w+j;d[o*4]=t[0];d[o*4+1]=t[1];d[o*4+2]=t[2];d[o*4+3]=255;far[o]=z}
    top[j]=y
   }
   last=now
  }
  for(let q=0;q<h;q++)d.copyWithin(q*w*4,(q*w+1)*4,(q*w+2)*4)
  g.putImageData(im,0,0)
  // Every wood on the hill, a few firs standing for the many
  const size=max(4,h/46)
  for(let z=1000;z<END;z+=END/h*2.1){
   const p=M.row(z),k=at.wide(z)
   for(let j=0;j<w/size*2.4;j++){
    const id=round(z)*31+j,x=(j+rand(id,3))*size/2.4,u=(x-at.x(z,0))/k,out=abs(u)-p.w
    if(rand(id,1)>(out>1?p.flank*.62:out>-8?p.trees*.7:p.trees*.12))continue
    const y=round(at.y(z,p.d,M.height(p.cx+u,z,p)+p.d)),xi=round(x)
    if(xi<0||xi>=w||y<1||y>=h||abs(far[(y+1<h?y+1:y)*w+xi]-z)>60)continue
    const tall=size*(.8+.55*rand(id,2))*mix(.6,1.1,z/END),snow=z<2350
    for(let r=0;r<tall;r++){
     const half=max(0,round((r/tall*.42+((r&3)>1?.08:0))*tall*.8)),yy=y-round(tall)+r
     g.fillStyle='#0f2f45';g.fillRect(xi-half,yy,half*2+1,1)
     g.fillStyle=snow&&r%4===1?'#dfe6fb':z>1900?'#3b7d4c':'#2c6a5c';g.fillRect(xi-half,yy,max(1,half),1)
    }
   }
  }
  // The platform and its red roof
  const fy=round(at.y(M.LENGTH-20,M.row(M.LENGTH).d,0)-h*.012),fx=round(w/2),q=max(2,round(h/90))
  g.fillStyle='#2a1720';g.fillRect(fx-q*3-1,fy-q*3,q*6+2,q*3+1);g.fillStyle='#b5562f';g.fillRect(fx-q*3,fy-q*2,q*6,q*2);g.fillStyle='#e2e8fb';g.fillRect(fx-q*3,fy-q*3,q*6,q)
  if(maps.size>3){const [k,v]=maps.entries().next().value;v.width=0;maps.delete(k)}
  maps.set(key,c);return c
 }
 function thread(g,line,w,h,c,size,dx=0){
  if(!line?.length)return
  const at=plan(w,h);let last=null
  g.fillStyle=c
  for(let i=0;i<line.length;i++){
   const z=i*6,u=line[i]/10,p=M.row(z),q=[at.x(z,u)+dx,at.y(z,p.d,M.height(p.cx+u,z,p)+p.d)+dx]
   if(last){const n=Math.ceil(max(abs(q[0]-last[0]),abs(q[1]-last[1])));for(let k=0;k<=n;k++)g.fillRect(round(mix(last[0],q[0],k/(n||1)))-(size>>1),round(mix(last[1],q[1],k/(n||1)))-(size>>1),size,size)}
   last=q
  }
 }
 function map(g,w,h,line,old,k=1,names){
  g.imageSmoothingEnabled=true
  const sky=Discover.art('bluepeaks')
  if(sky){const q=max(w*k/sky.naturalWidth,h*k*.62/sky.naturalHeight);g.drawImage(sky,w*k/2-sky.naturalWidth*q/2,-sky.naturalHeight*q*.04,sky.naturalWidth*q,sky.naturalHeight*q)}
  else{g.fillStyle='#3f86e0';g.fillRect(0,0,w*k,h*k)}
  const c=document.createElement('canvas');c.width=w;c.height=h
  const b=c.getContext('2d');b.drawImage(relief(w,h),0,0)
  const fat=h>200?2:1
  if(old){b.globalAlpha=.5;thread(b,old,w,h,'#3450ae',1);b.globalAlpha=1}
  if(fat>1)thread(b,line,w,h,'#43203f',2,1)
  thread(b,line,w,h,'#f0441c',fat)
  g.imageSmoothingEnabled=false;g.drawImage(c,0,0,w*k,h*k);c.width=0
  if(!names)return
  g.save();g.textBaseline='middle';g.lineJoin='round'
  const at=plan(w,h),size=names
  for(const [i,p] of M.PLACES.entries()){
   if(p.id==='foot')continue
   const z=p.z+(i?46:4),y=at.y(z,M.row(z).d,0)*k,left=i%2===1,x=(at.x(z,0)+(left?-1:1)*Math.min(w*.2,at.wide(z)*62+8))*k
   g.textAlign=left?'right':'left'
   g.strokeStyle=g.fillStyle='#fff6dc';g.fillRect(round(x+(left?2:-2-w*k*.03)),round(y),round(w*k*.03),2)
   const long=PanelType.measure(p.name,size),tx=clamp(x+(left?-4:4),left?long+6:6,left?w*k-6:w*k-long-6),n=max(1,round(size/9))
   g.fillStyle='#182048';for(const [dx,dy] of [[n,0],[-n,0],[0,n],[0,-n],[n,n],[-n,n],[n,-n],[-n,-n]])PanelType.draw(g,p.name,tx+dx,y+dy,size)
   g.fillStyle='#fff6dc';PanelType.draw(g,p.name,tx,y,size)
  }
  g.restore()
 }
 function open(s,api,line,old){
  let left=false
  const home=()=>{if(left)return;left=true;api.go('station',632,424,'left')}
  const up=()=>{if(left)return;if(!Upperline.running(s)){home();return}left=true;Ski.again(s,api)}
  api.show('Your line down the mountain',host=>{
   const root=document.createElement('div');root.className='ski-card'
   const cv=document.createElement('canvas');cv.setAttribute('aria-label','A trail map from Bellweather Peak to the tram station with your line drawn on it')
   const row=document.createElement('div')
   const button=(name,go)=>{const b=document.createElement('button');b.type='button';b.textContent=name;b.onclick=()=>{api.fx('click');go()};row.append(b);return b}
   const first=Upperline.running(s)?button('Ride back up',up):null
   const last=button('Take them off',()=>{api.close();home()})
   root.append(cv,row);host.append(root);(first||last).focus({preventScroll:true})
   function size(){
    const w=min(root.clientWidth,innerWidth)-20,h=root.clientHeight-row.offsetHeight-34
    if(w<40||h<40)return
    // Whole pixels of the map on whole pixels of the screen
    const dpr=min(3,window.devicePixelRatio||1),tall=min(h,w*1.72),wide=min(w,tall*1.55)
    const k=max(1,round(tall*dpr/330)),cw=floor(wide*dpr/k),ch=floor(tall*dpr/k)
    if(cv.width===cw*k&&cv.height===ch*k)return
    cv.width=cw*k;cv.height=ch*k;cv.style.width=cw*k/dpr+'px';cv.style.height=ch*k/dpr+'px'
    map(cv.getContext('2d'),cw,ch,line,old,k,clamp(wide/36,12,19)*dpr)
   }
   const watch=new ResizeObserver(size);watch.observe(root);size()
   return {
    key(e){
     if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)||!first)return false
     const next=document.activeElement===first?last:first
     next.focus();return true
    },
    destroy(){watch.disconnect();if(!left)setTimeout(home,0)}
   }
  })
 }
 function keepsakes(s){
  const k=s.discover.ski
  if(!k?.runs)return []
  return [{id:'skiLine',kind:'Trail map',title:'The way down',day:k.day,minute:k.minute,room:'ski',
   note:'Bellweather Peak to the tram station'+(k.runs>1?', '+k.runs+' times now':'')+'. The red line is '+(k.runs>1?'the last one':'ours')+'.',
   paint(g){map(g,112,77,k.line,null)}}]
 }
 return {open,keepsakes,map}
})()
