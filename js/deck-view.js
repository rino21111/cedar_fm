/* From the porch the ridge relay, viaduct and far shore occupy separate
   planes. The railway, overhead wires and signal lamps are live scenery. */
window.DeckView=(()=>{
 'use strict'
 const {sin,round}=Math
 function layer(left,width,speed){
  const tile=document.createElement('canvas')
  tile.width=width;tile.height=372
  const g=tile.getContext('2d')
  g.translate(-left,0)
  return {tile,left:left*.75,width:width*.75,speed}
 }
 // The stages can be painted one at a time.
 function*stages(night){
  const sky=layer(0,2560,.035),pass=layer(-600,3760,.097)
  const g=sky.tile.getContext('2d'),c=pass.tile.getContext('2d')
  const {ink,wash,puff,ridge}=RidgeArt(g,372,night)
  const tint=(day,moon)=>night?moon:day
  const band=(y,h,a,b,d,e)=>wash(y,h,tint(a,d),tint(b,e))
  ink(0,0,2560,372,band(18,155,'#217fdb','#b4e7ff','#041235','#204989'))
  for(let i=0;i<37;i++){
   const x=i*71+round(sin(i)*48),y=round(68+27*sin(i*3.73)),w=22+19*sin(i)
   ink(x,y,w,1,tint('#e9f8ff86','#789bc12b'))
   ink(x+w*.5,y-2,w*.42,1,tint('#f7fbff9c','#95b2cf25'))
  }
  if(night)for(let i=0;i<224;i++){
   const x=round(i*11.51),y=round(75+41*sin(i*5)+10*sin(i*.65))
   ink(x,y,1+i%2,1,i%4?'#a0d0ef':'#fff7cb')
  }
  // Little towers of summer cloud. Set a lower, broken bank behind the
  // relay, where the tallest antenna is seen against clear sky.
  for(const [x,y,size] of [[466,55,1.9],[698,72,1.3],[890,36,2.2],[1090,76,1.35],
    [1191,38,2.16],[1277,65,1.62],[1355,97,.88],[1589,81,1.24],
    [1654,69,1.44],[1853,43,1.89],[1939,60,1.55],[2156,73,1.4],[2306,38,2.1]]){
   for(const [u,v,z] of [[-29,19,.64],[15,8,.86],[0,0,1],[-17,7,.71],[-12,19,.89],[29,16,.7],[8,23,1.05]])
    puff(round(x+u*size),round(y+v*size),size*z,x%2?1:-1)
  }
  for(let i=0;i<152;i++){
   const x=17*i+8*sin(3*i),z=.62+.22*sin(i*4.5)+.18*sin(.3*i)
   puff(x,119-17*z+4*sin(.82*i),z,i%2?1:-1)
   ink(x,127+2*sin(.35*i),37,2,tint('#c8def9','#243b77'))
  }
  yield
  ridge([0,122,560,108,785,136,907,112,964,115,1050,136,1162,119,1253,128,1329,134,1497,119,1579,128,1637,124,1720,137,1798,128,1901,107,2026,140,2184,105,2560,132],
   band(110,162,'#388ad7','#a0dafa','#142c61','#264175'))
  ridge([0,160,743,130,886,149,1013,135,1097,122,1260,151,1322,149,1411,136,1520,145,1662,134,1732,148,1808,138,1856,139,2015,124,2232,157,2560,143],
   band(127,168,'#2c75bf','#8dcef8','#102551','#224279'),3)
  // The truss foot drawn by Relay.ridge is at (1472,162).
  ridge([0,110,722,145,852,132,963,165,1041,178,1214,135,1336,171,1400,163,1475,151,1506,156,1582,167,1715,145,1791,167,1932,141,1991,148,2182,131,2560,154],
   band(145,191,'#1b68aa','#9dd8fc','#102451','#214076'),5)
  ridge([0,181,844,148,1017,190,1194,157,1290,180,1344,201,1408,184,1470,172,1532,184,1648,162,1767,181,1850,153,1948,174,2134,145,2560,173],
   band(154,201,'#14588c','#79b7dc','#0c2249','#1c3967'),6)
  for(const [x,y,w] of [[807,158,70],[1294,166,64],[1310,186,97],[1222,178,40],[1687,163,102],[1694,166,61],[1816,150,64]]){
   ink(x,y,w,1,tint('#def9ffa6','#6281ac69'))
   ink(x+16,y-2,w*.36,1,tint('#a7daff9d','#3c618bbe'))
  }
  yield
  // Inlet below the eastern saddle, with the bright lee of a point,
  // broken reflections and a channel behind the little island.
  const coast=RidgeArt(g,186,night)
  coast.ridge([1540,184,1575,161,1650,174,1722,185,1783,180,1861,167,1932,176,2077,151,2150,180],
   band(162,185,'#19618d','#317fa5','#0c2048','#163159'),6)
  ink(1540,186,670,186,band(186,287,'#73d5fa','#0c78b4','#285687','#08295c'))
  for(let i=0;i<440;i++){
   const x=1541+665*(sin(i*163)+1)*.5,y=186+96*((sin(i*2.34)+1)*.5)**1.5
   ink(x,y,3+26*(.5+.5*sin(i*17)),1,i%3?tint('#e8f7ff61','#9ac6ff2b'):tint('#1d67a450','#08134759'))
  }
  for(const [x,y,w,h] of [[1648,202,148,15],[1891,211,102,12],[1747,224,65,6],[1802,223,17,3]]){
   for(let j=0;j<w;j++){
    const n=j/w,b=round(h*Math.sin(n*3.14)*(.85+.16*sin(j*.09)))+1
    const u=round(2+b*(.33+.25*sin(j*2.2)+.28*sin(j*.7)))
    ink(x+j,y-b-u,1,b+u,tint('#12547a','#081c40'))
    if(u>4)ink(x+j-1,y-b-u+3,3,u-2,tint('#276976','#132d50'))
    if(n>.58)ink(x+j,y-b,1,2,tint('#609d82','#264269'))
    ink(x+j,y,1,1+(.5+.5*sin(j*3))*b*.41,tint('#10477894','#031a328a'))
   }
   ink(x-2,y,w+5,1,tint('#8adffd','#4e7caa'))
   ink(x+w*.65,y-1,w*.32,1,tint('#ffedbe','#a1bed6'))
  }

  yield
  // A V-shaped cutting cradles the railway. Leave the deck of the bridge
  // and its catenary to ValleyRail so the train never leaves the tracks.
  const cut=RidgeArt(c,372,night)
  const shade=(y,z,a,b,d,e)=>cut.wash(y,z,tint(a,d),tint(b,e))
  cut.ridge([-600,140,0,114,780,138,949,157,1030,129,1144,167,1216,202,1329,234,1391,229,1496,188,1547,157,1615,181,1688,215,1744,259,1812,266,1930,217,2046,165,2560,116,3160,158],
   shade(155,245,'#185882','#649dba','#0a193a','#143061'),9)
  cut.ridge([-600,179,0,150,850,140,1080,193,1152,176,1226,213,1321,249,1385,240,1437,217,1517,206,1585,180,1654,234,1805,297,1898,265,2013,181,2560,145,3160,182],
   shade(185,271,'#13547b','#297093','#071837','#0b2952'),12)
  const wire=tint('#244362','#061431')
  cut.ink(1412,213,5,91,wire);cut.ink(1416,215,1,78,tint('#b4b284','#355572'))
  cut.ink(1396,220,36,3,wire);cut.ink(1396,220,36,1,tint('#9e9985','#234668'))
  for(const x of [1399,1404,1423,1428]){
   cut.ink(x-1,217,3,3,wire);cut.ink(x,216,1,2,tint('#b2daf0','#668abd'))
  }
  c.strokeStyle=wire;c.lineWidth=1
  for(const i of [0,1]){
   c.beginPath();c.moveTo(1220,242+i*7)
   c.quadraticCurveTo(1320,270+i*8,1399+5*i,218)
   c.moveTo(1423+5*i,218);c.quadraticCurveTo(1480,243-i*9,1576,181-i*6);c.stroke()
  }
  cut.ridge([-600,157,0,125,985,175,1143,197,1214,236,1305,264,1364,271,1440,249,1542,221,1670,260,1811,302,1952,275,2111,212,2560,151,3160,205],
   shade(194,300,'#195672','#124263','#0a1833','#091937'),15)
  yield
  return {sky,pass}
 }
 const begun=[]
 function ahead(night){
  const step=(begun[+night]??=stages(night)).next()
  if(step.done)begun[+night]=function*(){return step.value}()
  return !step.done
 }
 function build(night){
  const work=begun[+night]??stages(night)
  begun[+night]=null
  let step
  do step=work.next();while(!step.done)
  return step.value
 }
 function shimmer(c,s,t,night,dx){
  c.save();c.translate(dx,0);c.scale(.75,.75)
  const phase=s.calm?0:Math.floor(t*8)/8
  c.fillStyle=night?'#9dd7ff':'#fffee7'
  for(let i=0;i<68;i++){
   const y=round(189+62*((i*31)%68)/68)
   const x=round(1772+.54*(y-189)+(51+.62*(y-189))*sin(31*i))
   if(y<203&&x<1798||y>213&&y<227&&x<1819)continue
   const v=sin(phase*(1.9+.91*sin(i))+i*3.6)
   if(v<.12)continue
   c.globalAlpha=v*(night?.6:.89)*(1-.88*s.rain)
   c.fillRect(x+round(2*sin(phase+i)),y,round(2+v*(3+3*sin(i))),1)
  }
  c.restore()
 }
 return {build,ahead,shimmer}
})()
