/* Cedar FM · crokinole with a red miniature poodle. Units are local to the board (diameter 276). */
(() => {
  'use strict';
  const TAU = Math.PI * 2, DEG = Math.PI / 180;
  const SIZE = 340, HALF = SIZE / 2, FACE = 138, PIN = 2.7;
  const {LINE,R,HOLE,HALF_INLAY,HOP_TIME,glide,points,score,strike,settle}=window.CrokinoleRules;
  const pegs = Array.from({length:8}, (_,i) => {
    const a = (i + .5) * TAU / 8;
    return {x:LINE / 3 * Math.cos(a), y:LINE / 3 * Math.sin(a)};
  });
  const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
  const arcSpot = p => ({x:Math.sin(p*DEG)*LINE, y:Math.cos(p*DEG)*LINE});
  const speed = p => 56 + 4.45*p;
  const SIDE=6;
  const initial = () => ({
    pieces:[],line:0,angle:0,power:44,centers:0,shots:0,replies:0,pupCenters:0
  });
  const freeAt=(p,pieces)=>pieces.every(d=>d.out||Math.hypot(d.x-p.x,d.y-p.y)>2*R+.5);
  // Look from the far arc for an open line to a red piece. Favor a
  // high-value target and give pegs and other discs a wide berth.
  function planReply(pieces,powerFor){
    const red=pieces.filter(d=>d.red);
    const targets=red.length?red:[{x:0,y:0}];
    const routes=[],obstacles=[...pegs,...pieces];
    for(let pos=-45;pos<=45;pos+=1){
      const from=arcSpot(pos);from.y*=-1;
      if(!freeAt(from,pieces))continue;
      for(const to of targets){
        const dx=to.x-from.x,dy=to.y-from.y,len=Math.hypot(dx,dy);
        let clearance=10;
        for(const block of obstacles){
          if(block===to)continue;
          const x=block.x-from.x,y=block.y-from.y;
          const u=clamp((dx*x+dy*y)/(len*len),0,1);
          const gap=Math.hypot(x-u*dx,y-u*dy)-R-(block.red==null?PIN:R);
          clearance=Math.min(clearance,gap)
        }
        const rank=points(to)*.68+Math.min(clearance,4)*1.8-Math.abs(pos)*.09+
          Math.random()*9-(clearance<0?24:0)-(dy<=0?10:0);
        routes.push({from,angle:Math.atan2(dx,dy),rank,len})
      }
    }
    // A heavily crowded starting line can force a pass.
    if(!routes.length)return null;
    const best=routes.reduce((a,b)=>a.rank>b.rank?a:b);
    const spread=(Math.random()+Math.random()-1);
    // An occasional straight flick, more often a curl toward the inner
    // ring. This leaves a blue target to play against on the next turn.
    const miss=red.length?spread*16:Math.random()<.39?spread*5:Math.sign(spread||1)*(6+Math.random()*10);
    const error=miss/best.len;
    const power=red.length?powerFor(best.len+45+Math.random()*112):Math.round(45+Math.random()*11);
    return {x:best.from.x,y:best.from.y,angle:best.angle+error,power}
  }
  // Distracted by a biscuit, the pup flicks along the edge instead.
  // Choose a clear path into the ditch so an accidental ricochet can't
  // dislodge a scoring disc. Run the shot through the usual physics.
  function distractedReply(pieces){
    const first=Math.random()<.5?-1:1;
    for(const slant of [78,83,88,98,115,150,180]){
      for(let i=0;i<=90;i++){
        const pos=first*(i%2?-(i+1)/2:i/2);
        const from=arcSpot(pos);from.y*=-1;
        if(!freeAt(from,pieces))continue;
        for(const side of [first,-first]){
          const angle=(side*slant-pos)*DEG;
          const dx=Math.sin(angle),dy=Math.cos(angle);
          const dot=from.x*dx+from.y*dy;
          const travel=Math.sqrt(dot*dot+FACE*FACE-LINE*LINE)-dot;
          if(pieces.every(p=>{
            const x=p.x-from.x,y=p.y-from.y,t=clamp(x*dx+y*dy,0,travel+1);
            return Math.hypot(x-t*dx,y-t*dy)>2*R+.16
          }))return {...from,angle,power:39};
        }
      }
    }
    return null
  }
  function circle(ctx,x,y,r,fill,stroke,w=.7) {
    ctx.beginPath();ctx.arc(x,y,r,0,TAU);
    if(fill){ctx.fillStyle=fill;ctx.fill()}
    if(stroke){ctx.lineWidth=w;ctx.strokeStyle=stroke;ctx.stroke()}
  }
  function grad(ctx,x,y,X,Y,...colors) {
    const g=ctx.createLinearGradient(x,y,X,Y);
    colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col));
    return g;
  }
  function line(ctx,x,y,X,Y,color,w=.8) {
    ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(X,Y);
    ctx.strokeStyle=color;ctx.lineWidth=w;ctx.stroke()
  }
  // The separate painterly kitchen has a smoother, larger raster.
  // One continuous maple playing surface, set into a recessed walnut
  // gutter. All distances, including the peg centers, are physics units.
  function paintedTexture(){
    const image=document.createElement('canvas');
    image.width=image.height=SIZE*2;
    const c=image.getContext('2d');
    c.scale(2,2);c.translate(HALF,HALF);
    let seed=5381;
    const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    const field=Float32Array.from({length:65536},()=>random()-.5);
    function noise(x,y){
      const a=Math.floor(x),b=Math.floor(y);
      const i=(a&255)+((b&255)<<8),j=(i+256)&65535;
      let u=x-a,v=y-b;
      u*=u*(3-2*u);v*=v*(3-2*v);
      return (field[i]*(1-u)+field[(i+1)&65535]*u)*(1-v)+(field[j]*(1-u)+field[(j+1)&65535]*u)*v
    }
    // Long, gently diverging fibers under a fine speckle of open pores.
    // This is painted once, then cached at the same scale as the discs.
    const grain=c.createImageData(image.width,image.height);
    const pixels=grain.data;
    for(let row=0;row<image.height;row++)for(let col=0;col<image.width;col++){
      const x=(col+.5)*.5-HALF,y=(row+.5)*.5-HALF;
      const r=Math.sqrt(x*x+y*y);
      if(r>163)continue;
      const off=(row*image.width+col)*4;
      const rim=r>156.5,walnut=r>FACE;
      const X=x+3*noise(x/25,y/30);
      const Y=rim?r*3:y+x*.024+4.5*noise(x/82,y/36)+1.9*noise(x/47,y/29)+.24*noise(x/7,y/5);
      const streak=noise(X/37,Y/2.6)*12+noise(X/19,Y*1.8)*10+noise(X/9,Y*4)*9;
      const curl=noise(X/60,Y/26)*15+noise(X/18,Y/12)*6;
      const pores=(random()-.5)*15;
      const glint=Math.max(0,(x+124)/260);
      const light=Math.exp(-((x-124)*(x-124)+.53*(y+32)*(y+32))/10700);
      let k=streak+curl+pores;
      let red,green,blue;
      if(!walnut){
        const figure=4*Math.sin(X*.23+noise(x/22,y/18)*3+Y*.02)*noise(x/17,y/12);
        k+=figure+11*glint+17*light-8*y/FACE;
        red=189+k;green=110+k*.93+12*light;blue=30+k*.77+18*light;
      }else if(!rim){
        k*=.73;
        const shadow=13*Math.exp((r-156.5)*.36)+28*Math.exp((138-r)*.49);
        k+=22*light-shadow;
        red=74+k;green=37+k*.73;blue=23+k*.52;
      }else{
        k+=y*.12+(162-r)*6;
        red=132+k;green=65+k*.72;blue=18+k*.42;
      }
      pixels[off]=red;pixels[off+1]=green;pixels[off+2]=blue;pixels[off+3]=255
    }
    const face=document.createElement('canvas');face.width=face.height=SIZE*2;
    face.getContext('2d').putImageData(grain,0,0);
    circle(c,0,4,163.5,'#291119','#1d0e11',1.2);
    circle(c,0,2.3,163.6,grad(c,-164,0,162,0,'#472117','#84421b','#a3551d','#52211a'));
    c.drawImage(face,-HALF,-HALF,SIZE,SIZE);
    circle(c,0,0,163,null,'#3b1811',.8);
    circle(c,0,0,162.1,null,grad(c,-95,-144,87,170,'#ffdc99','#e09640','#b56521'),1.15);
    circle(c,0,0,160.9,null,'#813f1685',.55);
    circle(c,0,0,156.6,null,'#29130eb0',1);
    circle(c,0,.65,156.5,null,grad(c,0,-157,0,157,'#321407','#552d16','#df8b35'),.78);
    // Soft reflected window light in the right side of the varnished rim.
    c.save();circle(c,0,0,156);c.clip();
    const reflected=c.createLinearGradient(37,-100,169,-51);
    for(const [stop,ink] of [[0,'#ffedcf00'],[.71,'#ffe8c80b'],[.92,'#ffe2b52e'],[1,'#ffecda04']])reflected.addColorStop(stop,ink);
    c.fillStyle=reflected;c.fillRect(-160,-160,320,320);c.restore();
    circle(c,0,1,FACE+.65,null,'#26131183',1.6);
    circle(c,0,0,FACE,null,grad(c,-100,-120,136,77,'#ffde93','#e6a74c','#ffdd8b'),.63);
    const inlay=grad(c,-110,38,142,-55,'#26130f','#231010','#382019','#663c25');
    for(const radius of [LINE,LINE*2/3,LINE/3]){
      circle(c,0,0,radius,null,inlay,2*HALF_INLAY)
    }
    for(let i=0;i<4;i++){
      const a=(i+.5)*Math.PI/2,dx=Math.sin(a),dy=Math.cos(a);
      line(c,dx*LINE*2/3,dy*LINE*2/3,dx*LINE,dy*LINE,inlay,.95)
    }
    circle(c,0,.52,HOLE+.3,'#eba95c');
    circle(c,0,0,HOLE,'#211014');
    circle(c,.28,.9,6.46,grad(c,0,-6,0,7,'#241312','#4c2a1d','#60311f'));
    for(const {x,y} of pegs){
      c.save();c.translate(x,y);c.rotate(.45);c.scale(1,1.55);
      circle(c,-.3,1.8,3.2,'#4b241442');circle(c,0,1.25,2.5,'#39191391');c.restore();
      circle(c,x,y,PIN,'#211316','#4b2215',.45);
      circle(c,x,y-1.35,PIN-.25,'#2c1815');
      const metal=c.createRadialGradient(x+.4,y-2.87,.1,x,y-2.2,2.1);
      metal.addColorStop(0,'#ffffff');metal.addColorStop(.35,'#fff9b6');
      metal.addColorStop(.71,'#e9ba6a');metal.addColorStop(1,'#80511b');
      circle(c,x,y-2.2,2.08,metal,'#201415',.43);
      circle(c,x-.35,y-2,.5,'#77532b');
    }
    return image
  }
  function paintedPuck(ctx,x,y,red,active,scale=1){
    ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);
    circle(ctx,1.55,2.25,R+.2,'#38142452');
    circle(ctx,.4,1.1,R+.24,'#25122185');
    circle(ctx,0,.8,R,red?'#782027':'#151624','#2c1823',.8);
    circle(ctx,0,-.86,R-.14,red?'#ffb960':'#aab9bb','#301825',.72);
    const top=red ? ['#ff8a48','#f1472a','#b91f1d']:['#687994','#333d56','#1f2538'];
    circle(ctx,0,-.55,R-.74,grad(ctx,-2,-7,3,5,...top));
    circle(ctx,0,-.3,R-2.15,null,red?'#ffc56585':'#95adbe77',.54);
    circle(ctx,0,-.83,R-2.1,null,active?'#ffe4a9':red?'#872423bd':'#0e142d98',.68);
    ctx.beginPath();ctx.arc(0,-.65,R-1,3.67,4.48);
    ctx.lineWidth=.85;ctx.strokeStyle=red?'#ffe3a1':'#d7e2d9';ctx.stroke();
    if(active)circle(ctx,0,-.8,1.35,'#ffebc2');
    ctx.restore();
  }

  // A single, static walnut table under the moving pieces. Use the same scale
  // everywhere so spare discs match the ones on the board after a rotation.
  function tableTop(canvas,board,light,slip) {
    const w=canvas.clientWidth,h=canvas.clientHeight,size=board.clientWidth;
    if(!w||!h||!size)return;
    const unit=size/SIZE;
    const res=Math.min(1,1/unit,1800/Math.max(w,h));
    canvas.width=Math.round(w*res);canvas.height=Math.round(h*res);
    const c=canvas.getContext('2d'),u=unit*res;
    const x0=(board.offsetLeft+size/2)*res,y0=(board.offsetTop+size/2)*res;
    const W=x0/u,H=y0/u;
    c.setTransform(u,0,0,u,x0,y0);
    let seed=4242507;
    const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    const colors=['#873f24','#893e24','#904126','#843923','#894226','#813c24'];
    const X=W+8,Y=h/unit-H+8;
    c.fillStyle='#552b29';c.fillRect(-X,-H,X*2,Y+H);
    const step=77;
    for(let i=Math.floor(-H/step)-1;i<=Math.ceil(Y/step);i++){
      const y=step*i+31;
      c.save();c.beginPath();c.rect(-X,y,X*2,step);c.clip();
      c.fillStyle=colors[(i+120)%colors.length];c.fillRect(-X,y,X*2,step);
      const cx=(.6+rand()*.38)*W*(i%2?1:-1),cy=y+11+rand()*33;
      const wave=(x,v)=>v+Math.sin(.014*x+i*2)*2+Math.sin(.035*x)*.9+
        Math.exp(-(((x-cx)/54)**2))*7*Math.tanh((v-cy)/2);
      for(let k=0;k<225;k++){
        const v=y-5+rand()*(step+9),x1=-X-140+rand()*(2*X+140),len=rand()**2*240+20;
        const wid=rand()**3*1.7+.23;
        c.beginPath();c.moveTo(x1,wave(x1,v));
        for(let j=0;j<=16;j++){
          const x=x1+j*len/16;
          c.lineTo(x,wave(x,v)+wid*Math.sin(j*Math.PI/16))
        }
        for(let j=16;j>=0;j--){
          const x=x1+j*len/16;
          c.lineTo(x,wave(x,v))
        }
        c.fillStyle=k%2?'#ffb45a27':'#2d102635';c.fill()
      }
      c.save();c.translate(cx,cy);c.scale(4,1);
      circle(c,0,0,3.2,'#37152169','#4b1f285e',1);
      circle(c,0,.35,1.9,'#2813225e','#ffb95838',.5);c.restore();
      line(c,-X,y+.7,X,y+.7,'#301725cb',1.6);
      line(c,-X,y+1.82,X,y+1.82,'#e8934850',.8);
      c.restore()
    }
    for(let i=0;i<6800;i++){
      c.fillStyle=i%2?'#f8854233':'#2e0d233f';
      c.fillRect(rand()*2*X-X,rand()*(Y+H)-H,rand()*2.7,.55)
    }
    // The same lines of light fall on the desk, then rise over the lip.
    if(light==='clear'||light==='early'){
      for(const [a,b,intensity] of rays){
        for(let y=Math.floor(-H);y<Y;y++){
          c.fillStyle='rgba(255,182,80,'+(.30*intensity*leaves(y))+')';
          c.fillRect(Math.floor(a+y*1.47-6),y,b-a,1.04)
        }
      }
    }else{
      const glow=c.createRadialGradient(-166,101,0,-166,101,320);
      glow.addColorStop(0,light==='lamplight'?'#ff8b1f60':'#9999bb08');
      glow.addColorStop(1,light==='lamplight'?'#190b3451':'#30234440');
      c.fillStyle=glow;c.fillRect(-X,-H,X*2,Y+H)
    }
    const vignette=c.createRadialGradient(-55,-48,84,0,0,Math.hypot(W,H));
    vignette.addColorStop(0,'#ff995315');vignette.addColorStop(.63,'#38172629');vignette.addColorStop(1,'#160d20bd');
    c.fillStyle=vignette;c.fillRect(-X,-H,2*X,H+Y);
    // Keep the mug clear of the far shooting lane and both sets of paws.
    if(W>244){
      c.save();
      c.translate(-Math.min(W-45,175+(W-170)*.55),-84);
      c.rotate(.32);
      circle(c,6,8,34,'#1b0c1e7d');
      circle(c,0,2,35,'#331b21');
      circle(c,0,0,35,'#ad6234','#553128',1);
      circle(c,0,0,32,'#924326','#edb45e',.9);
      c.setLineDash([2.7,1.2]);circle(c,0,0,33.6,null,'#54241f',.9);c.setLineDash([]);
      circle(c,6,5,26,'#3e182097');
      circle(c,-25,1,8.5,null,'#17222b',7);
      circle(c,-25,-1,8.5,null,'#41645a',5);
      circle(c,-25,-1,8.5,null,'#93ab7c',1);
      circle(c,0,0,26,grad(c,-16,-13,14,21,'#749378','#355750','#17283a'),'#251322',1);
      circle(c,0,-2,24,'#dcb577','#213e3b',1);
      circle(c,0,-2,23,'#38504d','#ffdf9c',1.4);
      circle(c,0,-1,21.3,'#a2582b');
      circle(c,.8,-.7,20.2,grad(c,0,-17,4,20,'#1a101a','#381722','#652b20'));
      for(let i=0;i<42;i++){
        const a=rand()*2.6+1.4,r=19+rand()*2;
        circle(c,Math.cos(a)*r,Math.sin(a)*r-1,rand()*.8+.15,'#dd944b')
      }
      c.save();c.beginPath();c.arc(0,-1,20,0,TAU);c.clip();c.rotate(.2);
      c.fillStyle='#e796523b';c.fillRect(-18,6,19,5);c.fillRect(-10,13,8,6);c.fillRect(-22,13,10,5);
      c.restore();c.restore()
    }
    // The stub sits below the score slip, clear of the replay button.
    if(slip&&W>275&&h-slip.y>slip.w*.49+41+27*unit){
      c.save();c.translate((slip.x*res-x0)/u,(slip.y*res-y0)/u+(slip.w*.49+41)/unit+18);
      const {box}=SceneRaster.pens(c);
      for(let i=0;i<58;i++){
        const y=Math.floor(-i*.14),tip=i<11,h=tip?Math.ceil(i*.32):4;
        box(i+1,y-h+3,1,2*h+2,'#240f209c');
        box(i,y-h,1,2*h+2,'#381321');
        box(i,y-h+1,1,2*h,tip?i<4?'#363143':'#edaa60':i<44?'#c1691e':i<51?'#61616a':'#c34d3a');
        if(i>4)box(i,y-h+1,1,h,tip?'#ffdb91':i<44?'#fda827':i<51?'#a8a09a':'#ea7951');
        if(!tip)box(i,y-3,1,1,i<44?'#ffe67e':i<51?'#ffe3b0':'#ffbf7d');
        if(i===45||i===47||i===50)box(i,y-3,1,7,'#3a2436')
      }
      c.restore()
    }
    c.save();
    for(const [n,b,a] of [[8,8,.26],[4,3,.5],[2,1,.58]]){
      c.save();c.translate(n*.61,n+2);c.shadowColor='rgba(20,10,22,'+a+')';
      c.shadowBlur=b*u;c.shadowOffsetX=n*.4*u;c.shadowOffsetY=n*u;
      circle(c,0,0,161,'#190e19b0');c.restore()
    }
    c.restore()
  }

  // The kitchen and the opened game are two views of the same turned board.
  // Rasterize directly on the room's pixel grid. Height is a separate axis
  // from depth so a rim, peg or stack of discs stands above its footprint.
  const counter={w:310,h:199,cx:137,cy:89,sx:.64,sy:.505,skew:.056,wall:12};
  const closeup={w:SIZE,h:SIZE,cx:HALF,cy:HALF,sx:1,sy:1,skew:0,wall:4};
  const counterArea=[[667,330],[828.7,330],[842.8,444],[669,444]];
  const project=(view,x,y)=>[view.cx+view.sx*x+view.skew*view.sy*y,view.cy+view.sy*y];
  function grade({night,dawn,rain=0,minute=630}={}){
    if(night??(minute>=1110||minute<325))return 'lamplight';
    if(rain>.36)return 'cloud';
    return (dawn??(minute<510||minute>=1020))?'early':'clear';
  }
  function change(ink,n){
    return (clamp((ink>>16)+n,0,255)<<16)|(clamp(((ink>>8)&255)+n,0,255)<<8)|clamp((ink&255)+n*.75,0,255)
  }
  function mix(a,b,n){
    return (((a>>16)*(1-n)+(b>>16)*n)<<16)|
      ((((a>>8)&255)*(1-n)+((b>>8)&255)*n)<<8)|((a&255)*(1-n)+(b&255)*n)
  }
  // Broken lines running with the grain in the maple and walnut.
  function flecks(){
    const map=new Int8Array(SIZE*SIZE);
    let seed=1498;
    const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    for(let k=0;k<1850;k++){
      const x=rand()*SIZE|0,y=rand()*SIZE|0,n=2+Math.floor(55*rand()**3);
      const ink=(rand()<.5?-1:1)*(3+rand()*11);
      for(let i=0;i<n&&x+i<SIZE;i++){
        const j=y+Math.floor(1.4*Math.sin((x+i)*.038+y*.025)+i*.009);
        if(j>=0&&j<SIZE)map[j*SIZE+x+i]=ink*(.5+.5*Math.sin(Math.PI*i/n))
      }
    }
    return map
  }
  const rays=[[-310,-268,.36],[-179,-155,.57],[-118,-58,.86],[-45,-31,.71],[-17,2,.51],[272,322,.51]];
  function leaves(y){
    return .84+.11*Math.sin(y*.056)+.05*Math.cos(y*.22)
  }
  function beam(x,y){
    const cut=x-y*1.47;
    for(const [a,b,strength] of rays){
      if(cut>=a&&cut<b)return strength*leaves(y)
    }
    return 0
  }
  const boardArt=new WeakMap();
  function surfaceArt(view,light,refined=false){
    // Each lighting condition is baked once at each of the two scales.
    if(!boardArt.has(view))boardArt.set(view,new Map());
    const cache=boardArt.get(view),key=refined?'inlay-'+light:light;
    if(cache.has(key))return cache.get(key);
    const {w,h,cx,cy,sx,sy,skew,wall}=view;
    const small=view===counter,night=light==='lamplight',cloud=light==='cloud';
    const board=document.createElement('canvas');board.width=w;board.height=h;
    const g=board.getContext('2d'),layer=g.createImageData(w,h),grain=flecks();
    const tone=(x,y)=>grain[((Math.floor(y+HALF)+SIZE)%SIZE)*SIZE+((Math.floor(x+HALF)+SIZE)%SIZE)];
    const ink=0x2c1520;
    for(let j=0;j<h;j++)for(let i=0;i<w;i++){
      const x=(i+.5-cx-(j+.5-cy)*skew)/sx,y=(j+.5-cy)/sy;
      const r=Math.hypot(x,y);
      const foot=Math.hypot(x,y-wall/sy);
      const lightness=clamp((-.45*x-.88*y)/165,-1,1);
      const stripe=night||cloud?0:beam(x,y);
      let color;
      if(r>164&&foot>164){
        if(!small)continue;
        // Planks on the square table recede into the kitchen. The sunlight
        // on the lower tabletop is displaced from that on the maple.
        const seam=(i+15-Math.floor(skew*j))%58;
        const sun=night||cloud?0:beam(x+6,y);
        const v=Math.floor((x-y*.27)/71);
        const figure=3.5*Math.sin(x*.57+Math.sin(y*.033+x*.04))+2.25*Math.sin(x*.15-y*.02)
        color=change(night?0xae491f:0xa44a20,tone(y,x)*1.72-v*6+figure+(seam===2?13:seam===1?-24:0));
        if(sun)color=mix(color,0xffbf56,.55*sun);
        if(j<2||j>h-3||i<5+j*.017)color=mix(color,0xffbd53,.48);
        const shadow=Math.hypot(x-5,y-wall/sy-6);
        if(shadow<169)color=mix(color,0x250f21,.38);
        if(foot<168)color=mix(color,0x210e1f,.43);
        // Contact darkens first at the lip, then falls away toward the
        // nearest chair. Let the grain cross through the soft shadow.
        if(shadow<188)color=mix(color,0x32101c,.24*clamp((188-shadow)/23,0,1));
      }else if(r>164){
        // The visible front skirt is vertical, with small amber corner returns.
        const band=foot>161.8||r<165.2;
        color=band?ink:Math.abs(x)>139?0x562023:Math.abs(x)>106?0x793022:0x9c4223;
        if(!band){
          if(x<-101&&x>-119||x>-49&&x<-35)color=0xc0612d;
          color=change(color,tone(x,foot)*.78)
        }
      }else if(r>154.1){
        const edge=small?2.1:1.72;
        if(r>164-edge||r<154.1+edge*.75)color=ink;
        else if(r>161-edge*.35)color=lightness>-.23?0xffce66:0xd47b31;
        else if(r<157.3)color=lightness>0?0x803024:0xffbc52;
        else color=lightness>.2?0xda6920:0xba481b;
        if(color!==ink&&Math.abs(Math.sin(Math.atan2(y,x)*6))<.032)color=change(color,-37);
        if(r<162&&r>160&&lightness>.75)color=0xffefb8;
        if(lightness>.9&&Math.abs(x)%18<5&&r<161.7&&r>158)color=0xffedaf
        if(refined&&r>157.4&&r<160.8){
          const scarf=Math.abs(Math.sin(12*Math.atan2(x,y)));
          color=scarf<.16?0xffcd72:change(0x82351f,Math.round(23*lightness)+tone(x,y));
          if(scarf<.066)color=ink
        }
      }else if(r>FACE){
        // The back wall of the recessed gutter is only visible at the far edge.
        const lip=small?8:3;
        if(Math.hypot(x,y-lip)>154)color=0x60221c;
        else if(Math.hypot(x,y-lip*.55)<FACE)color=0x9d4822;
        else if(Math.hypot(x-1,y-2)<FACE+2||r>151)color=0x341220;
        else color=change(0x612825,tone(x,y)+Math.floor(-lightness*8));
        if(refined&&r>142&&r<150){
          // Rosewood diamonds stitched with two narrow strips of brass.
          const cut=Math.abs(Math.sin(32*Math.atan2(y,x)))*5+Math.abs(r-146);
          if(cut<3.75)color=cut<1.8?0x943e23:0xe89343;
          else if(Math.abs(r-146)>3)color=0xa4532a
        }
      }else{
        // Flat honey colors, dark hairline inlays and a scooped center hole.
        const band=Math.floor((x+y*1.7)/92);
        const figuring=small?2.9*Math.sin(.52*y+.32*Math.sin(.074*x))+.024*x-.027*y:0;
        color=change(night?0xf59e3e:0xf3a643,tone(x,y)*(small?1.65:1.18)-band*4+figuring);
        if(refined){
          const wave=y+.042*x+3*Math.sin(.025*x+.014*y)+.8*Math.sin(.069*x+.021*y);
          const figure=4*Math.sin(.59*wave)+2.75*Math.cos(.17*wave)+.03*x-.05*y;
          const curl=Math.cos(1.1*wave+4*Math.sin(wave*.21));
          color=change(night?0xf4a045:0xf8ba63,tone(x,wave)*1.15+figure+(curl>.89?-6:0));
          if(r>128.7)color=r<130?0xf7d68b:r<131.7?0x93401d:r<133?0xfece74:0xc36626;
        }
        if(small&&r>FACE-16)color=mix(color,0xad551f,.27*clamp((r-FACE+16)/12,0,1));
        if(r>FACE-1.8)color=0x773220;
        else if(r>FACE-3.6)color=lightness>0?0xffdb7b:0xde742e;
        const gap=Math.abs(r-clamp(Math.round(3*r/LINE),1,3)*LINE/3);
        if(gap<(small?1.12:HALF_INLAY)||r>LINE*2/3&&r<LINE&&Math.abs(Math.abs(x)-Math.abs(y))<(small?1.61:.9))color=0x51201d;
        if(r<9.1)color=y>0?0xffdb72:0xc05c26;
        if(r<HOLE)color=Math.hypot(x,y-3.7)<6.65?0x61271c:0x271222;
      }
      if(r<=164&&stripe){
        const sheen=(r<=FACE&&color!==0x51201d) ? .52 : .22;
        const flicker=small?.93+.07*Math.sin(.065*x+.12*y)+.06*Math.sin(.21*x+.04*y):1
        color=mix(color,r<=FACE?0xffedac:0xffad38,sheen*stripe*flicker)
      }
      if(cloud)color=mix(color,0x27214b,.14);
      else if(light==='early')color=mix(color,0xed7020,.085);
      else if(night)color=mix(color,0x341131,clamp((x-y*.42+34)*.001,0,.23));
      const k=4*(j*w+i);
      layer.data[k]=color>>16;layer.data[k+1]=(color>>8)&255;layer.data[k+2]=color&255;layer.data[k+3]=255
    }
    g.putImageData(layer,0,0);
    if(refined&&!small){
      // The zone values are burned into the maple below the moving pieces.
      const glyph={1:[2,6,2,2,2,2,7],5:[15,8,8,14,1,1,14],0:[6,9,9,9,9,9,6]};
      for(const side of [-1,1])for(const [distance,label] of [[25,'15'],[63,'10'],[106,'5']]){
        const x=cx+side*distance;
        for(let i=0;i<label.length;i++)glyph[label[i]].forEach((row,j)=>{
          for(let k=0;k<4;k++)if(row&(8>>k)){
            const px=x+i*5+k-(label.length===2?5:2);
            g.fillStyle='#ffef9ba0';g.fillRect(px,cy+j-3,1,1);
            g.fillStyle='#894021bb';g.fillRect(px,cy+j-4,1,1)
          }
        })
      }
    }
    for(const pin of pegs){
      const [x,y]=project(view,pin.x,pin.y);
      const height=small?5:4;
      const width=small?2.3:2.95;
      lozenge(g,x+2.9,y+1.4,width+2.8,width-.04,'#6623196e');
      lozenge(g,x+.9,y+1,width+1.25,width-.5,'#491c1d65');
      for(let v=0;v<=height;v++)lozenge(g,x,y-v,width,width*.78,'#351720');
      g.fillStyle='#b1571b';g.fillRect(Math.round(x)-1,Math.round(y)-height,2,height);
      g.fillStyle='#ffcf5c';g.fillRect(Math.round(x)-1,Math.round(y)-height+1,1,height-2);
      lozenge(g,x,y-height,width-.8,width*.61,'#eba12d');
      g.fillStyle='#ffffb5';g.fillRect(Math.round(x)-1,Math.round(y)-height-1,2,1)
    }
    cache.set(key,board);
    return board
  }

  // One integer scanline per row gives small discs a crisp ink contour.
  function lozenge(g,cx,cy,rx,ry,fill){
    g.fillStyle=fill;
    for(let y=Math.ceil(cy-ry);y<=cy+ry;y++){
      const extent=rx*Math.sqrt(Math.max(0,1-((y-cy)/ry)**2));
      const a=Math.round(cx-extent),b=Math.round(cx+extent);
      if(b>a)g.fillRect(a,y,b-a,1)
    }
  }
  function disc(g,x,y,red,active,scale=1,room=false){
    const rx=(room?6.7:7.4)*scale,ry=(room?5.1:7.4)*scale;
    if(rx<.35)return;
    x=Math.round(x);y=Math.round(y);
    const z=(room?3:1.55)*scale;
    lozenge(g,x+1.8,y+1.7,rx+.6,ry+.45,'#320e2b70');
    lozenge(g,x,y,rx,ry,'#271322');
    lozenge(g,x,y-1,rx-1,ry-.6,red?'#861e1b':'#242239');
    lozenge(g,x,y-z,rx,ry,'#271322');
    lozenge(g,x,y-z,rx-1.15,ry-1.05,red?'#d83119':'#333752');
    lozenge(g,x,y-z-.85,rx-1.25,ry-1.47,red?'#ff8e2d':'#8096b2');
    lozenge(g,x,y-z-.05,rx-1.55,ry-1.88,red?'#ea431a':'#364568');
    lozenge(g,x+1,y-z+1,rx-3.45,ry-3.25,red?'#b82213':'#283458');
    lozenge(g,x,y-z,rx-3.15,ry-3.25,red?'#f64e1a':'#465a80');
    g.fillStyle=red?'#ffe08a':'#aecada';
    g.fillRect(x-Math.floor(rx*.56),Math.round(y-z-ry*.65),Math.round(rx*.65),1);
    if(active)lozenge(g,x,y-z,1.55,1.45,'#fff1a8')
  }

  let paintedWood,kitchenLight,kitchenState,counterSprite,kitchenRefined;
  const practice=initial();
  const roomCanvas=document.createElement('canvas');
  roomCanvas.width=counter.w;roomCanvas.height=counter.h;
  const roomCtx=roomCanvas.getContext('2d');
  function restoreTable(table,light,refined){
    kitchenState=table;
    kitchenLight=light;
    kitchenRefined=refined;
    roomCtx.drawImage(surfaceArt(counter,light,refined),0,0);
    for(const d of table.pieces){
      const [x,y]=project(counter,d.x,d.y);
      disc(roomCtx,x,y,d.red,false,1,true)
    }
    // The dog plays from the far side, so blue waits at the far edge.
    for(let side=0;side<2;side++){
      if(refined){
        const x=262+side*6,y=46+side*79,{box}=SceneRaster.pens(roomCtx);
        box(x-12,y-12,27,61,'#311625');
        box(x-11,y-11,25,57,'#d97832');
        box(x-10,y-10,23,55,'#773623');
        for(let j=0;j<3;j++)lozenge(roomCtx,x+j,y+18*j,10,8,'#3b1921')
      }
      const left=SIDE-(side?table.shots:table.replies);
      for(let row=0;row<3;row++)for(let n=row;n<left;n+=3){
        const tier=Math.floor(n/3);
        disc(roomCtx,262+side*6+row*.75,46+side*79+row*18-tier*5,side,false,1.18,true)
      }
    }
    counterSprite=SceneRaster.prepare(roomCanvas,Math.round(178.5*SceneRaster.scale),Math.round(114*SceneRaster.scale));
  }
  window.roomBoard=(ctx,table=practice,sky={})=>{
    const light=grade(sky);
    if(!Number.isInteger(table?.replies)||!Array.isArray(table.pieces))table=practice;
    // The engine publishes a fresh snapshot when a shot, reset or undo commits.
    if(kitchenState!==table||light!==kitchenLight||sky.refined!==kitchenRefined)restoreTable(table,light,sky.refined);
    ctx.save();
    ctx.beginPath();
    for(const [x,y] of counterArea)ctx.lineTo(x,y);
    ctx.closePath();ctx.clip();
    ctx.imageSmoothingEnabled=false;
    ctx.drawImage(counterSprite,666,330,178.5,114);
    ctx.restore()
  };
  window.openBoard = function openBoard(host, state, api) {
    const root = document.createElement('div');
    // The painted kitchen has its own wrapper, table and smoother artwork.
    const painted=host.id==='table';
    const light=grade(api.sky?.());
    root.className=painted?'ck-game':'ck-game ck-pixel';
    const glyph = d => '<svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.1"><path d="'+d+'"/></svg>';
    root.innerHTML=`
      <canvas class="ck-desk" aria-hidden="true"></canvas>
      <canvas class="ck-table" width="680" height="680" tabindex="0" role="application"
        aria-label="Crokinole with your poodle. Six red shots against six blue shots. Hit blue directly or through another disc if blue is in play. Otherwise the shooter or a disc it strikes must finish touching or inside the 15 line or sink a 20. Pull back and release the bright disc, or tap a spot to shoot. Tap the near arc to place. A and D move, arrows aim and set power. Space shoots, B offers one biscuit per round to distract the pup, Z undoes, R resets."></canvas>
      <canvas class="ck-pup" width="340" height="198" aria-hidden="true"></canvas>
      <canvas class="ck-spares ck-blue" width="192" height="126" aria-hidden="true"></canvas>
      <canvas class="ck-spares ck-red" width="192" height="126" aria-hidden="true"></canvas>
      <div class="ck-paper" aria-hidden="true">
        <div class="ck-side" data-side="1"><div>You</div><b>0</b><span></span></div>
        <div class="ck-side" data-side="0"><div>Pup</div><b>0</b><span></span></div>
        <div class="ck-note"></div>
      </div>
      <button class="ck-again" type="button" hidden>Play again</button>
      <div class="ck-tools">
        <button type="button" class="ck-undo" aria-label="Undo shot" title="Undo (Z)">${glyph('M8 3L2 9l6 6M2 9h11a4 4 0 0 1 0 8H9')}</button>
        <button type="button" class="ck-rack" aria-label="Reset table" title="Reset table (R)">${glyph('M3 10a7 7 0 1 0 2-5l-2 3M3 2v6h6')}</button>
      </div>
      <button type="button" class="ck-treat" data-ck="treat" aria-label="Give the pup a biscuit to distract him for one shot" aria-keyshortcuts="B"><canvas width="48" height="48" aria-hidden="true"></canvas><span aria-hidden="true">Bribe?</span></button>
      <div class="ck-live"  role="status"></div>`;
    host.appendChild(root);
    const find=(s)=>root.querySelector(s);
    const surface=find('.ck-table'), g=surface.getContext('2d'), desk=find('.ck-desk');
    const live=find('.ck-live'),treat=find('.ck-treat');
    const biscuit=treat.querySelector('canvas').getContext('2d');
    TablePup.biscuit(biscuit);
    let treatAt=-Infinity,crunched=false,interrupted=null;
    const undo=find('.ck-undo'), rack=find('.ck-rack');
    if(painted&&!paintedWood)paintedWood=paintedTexture();
    const refined=!painted&&api.state?.kitchenArt==='refined';
    const wood=painted?paintedWood:surfaceArt(closeup,light,refined);
    const puck=painted?paintedPuck:disc;
    const resolution=painted?2:1;
    if(!painted){
      surface.width=surface.height=SIZE;
      for(const tray of root.querySelectorAll('.ck-spares')){tray.width=64;tray.height=42}
    }
    const motion=!matchMedia('(prefers-reduced-motion: reduce)').matches && api.reduced!==true;
    const dismissCue=()=>find('.ck-gesture')?.remove();
    root.addEventListener('pointerdown',dismissCue,{once:true});
    const pup=find('.ck-pup'),dogCtx=pup.getContext('2d'),paper=find('.ck-paper'),note=find('.ck-note'),again=find('.ck-again');
    const sides=[find('[data-side="0"]'),find('[data-side="1"]')];
    const reserves=[find('.ck-blue'),find('.ck-red')];
    const layout={};
    function place(el,x,y,width){
      el.style.left=x+'px';el.style.top=y+'px';el.style.width=width+'px';
    }
    function arrange(){
      const w=root.clientWidth,h=root.clientHeight;
      if(!w||!h)return;
      const wide=w/h>=1.2&&w>470;
      const card=wide?clamp(Math.min((w-.82*h)/2-18,h*.24),122,212):clamp(w*.38,128,216);
      const size=wide?Math.min(h*.825,w-2*(card+16)):Math.min(w*.99,(h-card*.74-19)/1.19);
      const u=size/SIZE,top=wide?(h-size)/2+size*.088:Math.round((h-size+size*.19-card*.74-12)/2);
      const edge=(w-size)/2,mid=w/2;
      place(surface,edge,top,size);
      place(pup,edge,top-66*u,size);
      // On wide tables the biscuit rests between the mug and red stack.
      // When space is tight, tuck it into the near corner outside the rim.
      const span=clamp(48*u,48,95);
      const beside=wide&&edge>span+12;
      const bx=beside?mid-Math.min(225*u,size/2+edge*.50):mid+size*.403;
      const by=beside?top+size*.51:top+size*.895;
      place(treat,bx,by,span);
      Object.assign(layout,{bx,by,mid});
      const scoreX=wide?w-edge*.50:mid,scoreY=wide?h*.65:top+size+card*.37+6;
      place(paper,scoreX,scoreY,card);
      place(again,wide?scoreX:mid+card*.57,wide?scoreY+card*.43:scoreY,card*.88);
      const bag=wide?Math.min(64*u,edge*.64):Math.min(65*u,(w-card)*.42);
      place(reserves[0],wide?w-edge*.52:mid+(w+card)/4,wide?h*.32:parseFloat(paper.style.top),bag);
      place(reserves[1],wide?edge*.5:(w-card)/4,wide?h*.75:parseFloat(paper.style.top),bag);
      // Let the browser downsample the hairline scoring rings on short screens.
      root.classList.toggle('ck-upscale',!painted&&size>=SIZE);
      Object.assign(layout,{top,u,wide,card});
      placeResult();
      root.style.setProperty('--ck-unit',u+'px');
      root.style.setProperty('--ck-center',top+size/2+'px');
      if(!painted)tableTop(desk,surface,light,refined&&wide&&{x:scoreX,y:scoreY,w:card})
    }
    function placeResult(){
      const {card,wide}=layout;
      if(!card)return;
      const sideBySide=!wide&&!again.hidden;
      paper.style.marginLeft=sideBySide?-card*.51+'px':'0px';
      again.style.transform=wide?'translateX(-50%) rotate(-3deg)':'translate(-50%,-50%) rotate(-3deg)'
    }
    const observer=new ResizeObserver(arrange);observer.observe(root);
    // Start the first two-player round on an empty surface. Old practice
    // positions cannot be used as the undo history of a scored round.
    if(!Number.isInteger(state.table?.replies)||!Array.isArray(state.table.pieces)){
      if(state.table?.shots)state.practice=state.table;
      state.table=initial();state.history=[]
    }
    if(!Array.isArray(state.history))state.history=[];
    const snapshot=()=>JSON.parse(JSON.stringify(state.table));
    const remember=()=>{state.history.push(snapshot());if(state.history.length>14)state.history.shift()};
    let data,rolling=false,pieces,ready,pointer=null;
    let closing=false,raf=0,bursts=[],clock=0,reaction=0,sinks=0,keyboardAim=false,lastHit=-1,lastSave=0;
    let dogFrame=0,thinkAt=0,foul=null,poseUntil=0,pose='watch',shotAt=0;
    const effect=(name,amplitude=.6,x=0)=>api.fx(name,amplitude,clamp(x/193,-.79,.79));
    const free=p=>freeAt(p,pieces);
    const pupTurn=()=>data.shots>data.replies;
    const finished=()=>data.replies>=SIDE;
    const locked=()=>rolling||pupTurn()||finished();
    const smile=(name,ms)=>{pose=name;poseUntil=performance.now()+ms};
    function spareStack(canvas,n,red){
      if(canvas.dataset.count===String(n))return;
      canvas.dataset.count=String(n);
      const c=canvas.getContext('2d');
      const scale=painted?3:1;
      c.setTransform(scale,0,0,scale,32*scale,21*scale);c.clearRect(-32,-21,64,42);
      if(refined){
        const {box}=SceneRaster.pens(c);
        for(const [top,h,edge,col] of [[-11,29,1,'#2b1421'],[-10,26,2,'#86321d'],[-11,24,2,'#ffca6e'],[-10,23,3,'#ba6228'],[-9,21,4,'#863820']]){
          box(-32+edge,top+2,64-edge*2,h-4,col);
          box(-30+edge,top,60-edge*2,h,col)
        }
        for(const x of [-18,0,18]){
          lozenge(c,x,2,9.5,9.5,'#f6af4c');
          lozenge(c,x,1,9.5,9.5,'#321222');
          lozenge(c,x,2,8,7.5,red?'#6f251f':'#25283d')
        }
        box(-25,14,50,1,'#b6501f');box(-8,14,16,1,'#ed9140')
      }
      for(let i=0;i<n;i++){
        const pile=i%3,row=Math.floor(i/3);
        const x=refined?(pile-1)*18:[-16,2,14][pile],y=refined?2:[2,9,-7][pile];
        puck(c,x+.3*row,y-3.8*row,red,false)
      }
    }
    // A single score slip, with unplayed discs marked below each score.
    function scorecard(){
      const total=score(data),dog=pupTurn(),done=finished();
      const left=[SIDE-data.replies,SIDE-data.shots];
      for(let i=0;i<2;i++){
        const side=sides[i];
        side.classList.toggle('active',!done&&i===Number(!dog));
        side.querySelector('b').textContent=total[i];
        side.querySelector('span').style.setProperty('--left',left[i]/SIDE*100+'%');
        spareStack(reserves[i],Math.max(0,left[i]-Number(!done&&i===Number(!dog))),i);
      }
      const winner=total[0]===total[1]?'A tie!':total[0]>total[1]?'Pup wins!':'You win!';
      const result=foul==='center'?'Missed 15 line':foul==='contact'?'Missed blue':'Pup’s turn';
      const hint=done?winner:rolling?(dog?'Pup shoots':'Your shot'):dog?result:pieces.some(d=>!d.red)?'Hit a blue disc':'Reach 15 line';
      const distracted=data.treat==='queued'||(dog&&rolling&&data.reply?.distracted);
      note.textContent=distracted?'Pup’s distracted':hint;
      root.dataset.turn=done?'over':dog?'pup':'you';
      paper.classList.toggle('final',done);
      again.hidden=!done;placeResult();
      live.textContent=hint+'. You '+total[1]+', pup '+total[0]+'. '+(done?'Press R to play again.':left[1]+' red shots left.')
    }
    // Draw on a stationary continuation of the board grid. Fire only
    // after the contact pose has been drawn, including on a slow frame.
    let tracking=0,previous=0;
    function companion(now){
      if(closing)return;
      const plan=data.reply;
      const age=now-thinkAt,after=rolling?Math.max(0,now-shotAt):null;
      const elapsed=(now-treatAt)/1250;
      const nibble=elapsed>=0&&elapsed<1?elapsed:null;
      if(nibble!==null&&nibble>.42&&!crunched){
        crunched=true;effect('biscuit',.45)
      }
      const target=rolling?pieces.find(d=>d.hit&&!d.out):plan||ready;
      const look=nibble!==null?Math.sign(layout.bx-layout.mid)*(1-clamp(elapsed*3,0,1)):clamp((target?.x||0)/74,-1,1);
      tracking+=(look-tracking)*(1-Math.exp(-Math.max(0,now-previous)/102));
      previous=now;
      const phase=now<poseUntil?pose:finished()?'happy':'watch';
      dogCtx.clearRect(0,0,pup.width,pup.height);
      dogCtx.save();
      dogCtx.translate(HALF,236);
      const mouth=TablePup.draw(dogCtx,{light,phase,t:now/1000,plan,age,after,tracking,motion,treat:nibble,interrupted});
      dogCtx.restore();
      if(data.treat&&!treat.hidden){
        if(motion&&mouth&&elapsed<.44){
          const q=clamp(elapsed/.36,0,1),u=q*q*(3-2*q);
          const x=(layout.mid+mouth.x*layout.u-layout.bx)*u;
          const y=(layout.top+(HALF+mouth.y)*layout.u-layout.by)*u-36*layout.u*Math.sin(q*Math.PI);
          const shrink=1-clamp((elapsed-.36)/.08,0,1);
          biscuit.canvas.style.transform='translate('+Math.round(x)+'px,'+Math.round(y)+'px) scale('+shrink+')';
        }else treat.hidden=true;
      }
      if(plan&&!rolling){
        if(age>=(motion?947:490))launch(plan,0);
        else redraw()
      }
      dogFrame=requestAnimationFrame(companion)
    }

    function spot(degrees) {
      for(let k=0;k<=90;k++) {
        for(const value of [degrees+k,degrees-k]) {
          if(Math.abs(value)>45)continue;
          const p=arcSpot(value);
          if(free(p)){data.line=value;return {...p,red:1,vx:0,vy:0}}
        }
      }
      return null;
    }
    function startTurn(){
      // Older saves used the center of the outer line as the cutoff.
      data.pieces=data.pieces.filter(d=>points(d)>0);
      pieces=data.pieces.map(d=>({...d,vx:0,vy:0}));
      ready=null;pointer=null;keyboardAim=false;bursts=[];rolling=false;
      if(pupTurn()){
        if(!data.reply)data.reply=replyPlan();
        if(!data.reply){
          if(data.treat==='queued')data.treat='spent';
          data.replies++;startTurn();return
        }
        thinkAt=Math.max(performance.now(),treatAt+1050);
      }else if(!finished())ready=spot(data.line);
      state.table=data;data=snapshot();
      redraw();updateUI()
    }
    function restore(){
      data=snapshot();foul=null;poseUntil=0;treatAt=-Infinity;interrupted=null;
      startTurn();
      if(data.flight)launch(data.flight,data.flight.red,true)
    }
    function replyPlan(){
      if(data.treat!=='queued')return planReply(pieces,powerFor);
      const plan=distractedReply(pieces);
      return plan?{...plan,distracted:true}:null;
    }
    function offerTreat(){
      if(treat.disabled||pointer||data.treat||finished()||rolling&&pupTurn())return;
      treatAt=performance.now();crunched=false;
      data.treat='queued';
      if(pupTurn()){
        // Finish the current reach before looking back for the biscuit.
        if(motion&&data.reply)interrupted={plan:data.reply,age:treatAt-thinkAt};
        data.reply=replyPlan();
        if(!data.reply)startTurn();
        else thinkAt=treatAt+1050;
      }
      state.table={...data};
      effect('tag',.48);smile('happy',1350);
      focus();updateUI();redraw();api.save();
      live.textContent='He took the treat. His next shot will miss.'
    }
    function updateUI() {
      treat.disabled=!!data.treat||finished()||rolling&&pupTurn();
      treat.hidden=finished()||!!data.treat&&(!motion||performance.now()-treatAt>=550);
      if(!data.treat)biscuit.canvas.style.transform='';
      undo.disabled=!state.history.length;
      rack.disabled=rolling||pupTurn();
      surface.setAttribute('aria-busy',String(rolling||pupTurn()));
      surface.setAttribute('aria-disabled',String(locked()));
      scorecard()
    }
    function adjust(key,value,paint=true) {
      if(rolling||!ready)return;
      if(key==='line') {
        const prev=data.line, wanted=clamp(Math.round(value),-45,45);
        const dir=Math.sign(wanted-prev);
        let candidate=wanted;
        while(dir && Math.abs(candidate)<=45 && !free(arcSpot(candidate)))candidate+=dir;
        ready=spot(Math.abs(candidate)<=45?candidate:wanted);
      } else if(key==='angle')data.angle=clamp(Math.round(value*2)/2,-89,89);
      else data.power=clamp(Math.round(value),5,100);
      state.table.line=data.line;state.table.angle=data.angle;state.table.power=data.power;
      if(paint){updateUI();redraw()}
    }
    function scheduleSave(){
      clearTimeout(lastSave);lastSave=setTimeout(()=>{api.save();lastSave=0},250);
    }
    // The pup estimates travel using board friction. The player's flick
    // uses their own direction and strength, without a landing preview.
    function range(power) {
      const v=speed(power);
      return (v-(210/.45)*Math.log1p(v*.45/210))/.45
    }
    function powerFor(distance){
      let lo=5,hi=100;
      while(lo<hi){
        const mid=Math.floor((lo+hi)/2);
        if(range(mid)<distance)lo=mid+1;else hi=mid
      }
      return lo
    }
    function markDisc(){
      // A small compression mark behind the disc shows pull strength.
      // Nothing is drawn down the shot path or on the intended target.
      if(keyboardAim||pointer&&!pointer.cancel&&(pointer.mode==='aim'||pointer.moved)){
        g.save();g.translate(ready.x,ready.y);g.rotate(data.angle*DEG);
        const pull=11+data.power*.17;
        line(g,0,10,0,pull,'#542317',2.5);
        line(g,0,10,0,pull,'#ffe4aa',1.1);
        circle(g,0,pull,1.8,'#ffda90','#5a271b',.7);
        g.restore();
      }
      circle(g,ready.x,ready.y-.2,9.7,null,'#6e270f',.8);
      circle(g,ready.x,ready.y-.2,9,null,'#fff4c1',1.1)
    }
    function redraw(){
      g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,surface.width,surface.height);
      g.drawImage(wood,0,0);
      g.setTransform(resolution,0,0,resolution,HALF*resolution,HALF*resolution);
      for(const d of pieces){
        if(d.out){
          const t=clamp(d.age/(d.out===1 ? .21 : .36),0,1);
          if(t>=1)continue;
          const drift=d.out===1?Math.max(0,1-3*t):1;
          puck(g,d.x*drift,d.y*drift,d.red,false,1-t*t);
        }else if(motion&&d.hop>0){
          const lift=2.6*Math.sin(Math.PI*d.hop/HOP_TIME);
          circle(g,d.x+1,d.y+2,R,'#42171d55');
          puck(g,d.x,d.y-lift,d.red,false)
        }else puck(g,d.x,d.y,d.red,false)
      }
      if(ready){markDisc();puck(g,ready.x,ready.y,1,true)}
      if(data.reply&&!rolling&&performance.now()>=thinkAt){
        const {x,y}=data.reply;
        const q=motion?clamp((performance.now()-thinkAt)/420,0,1):1;
        const up=y-17*(1-q)*(1-q);
        circle(g,x,up,9.5,null,'#ffefc3',1.45);
        puck(g,x,up,0,true);
      }
      if(motion)for(const b of bursts){
        const t=(clock-b.start)/b.life;
        if(t>=1)continue;
        g.globalAlpha=1-t;
        if(b.win)circle(g,b.x,b.y,10+22*t,null,'#fff5ce',1.6);
        for(let j=0;j<b.n;j++){
          const a=j/b.n*TAU+b.start;
          const size=b.win?2:1,r=b.win?12+32*t:5+7*t;
          g.fillStyle=j%2?'#ffeaaa':'#ffffd3';
          g.fillRect(b.x+Math.cos(a)*r,b.y+Math.sin(a)*r,size,size)
        }
        g.globalAlpha=1;
      }
    }
    function impact(name, v, x, y){
      if(closing||v<8||clock-lastHit<.028)return;
      lastHit=clock;
      effect(name,clamp(.14+v/340,.17,1),x);
      if(clock-reaction>.16){
        api.react('clack');
        reaction=clock;
      }
      if(v>105)bursts.push({x,y,start:clock,life:.17,n:6});
    }
    function leave(d,which){
      d.out=which;d.vx=d.vy=0;d.age=0;
      if(which===1){
        if(!closing){effect('drop',1);api.react('clack')}
        bursts.push({x:0,y:0,win:true,life:.48,n:12,start:clock});
        sinks++;
        live.textContent='Center drop.'
      } else {
        d.x*=1.048;d.y*=1.048;
        impact('disc',102,d.x,d.y);
        if(!sinks)live.textContent='Into the gutter.'
      }
    }
    // Equal-mass discs exchange only the velocity along the contact normal.
    // Pegs are fixed, so only the moving piece is displaced.
    function knock(a,b,peg){
      const gap=peg ? R+PIN : 2*R;
      let dx=a.x-b.x,dy=a.y-b.y;
      if(Math.abs(dx)>=gap||Math.abs(dy)>=gap)return;
      const r=Math.hypot(dx,dy);
      if(r>=gap)return;
      dx=r?dx/r:1;dy=r?dy/r:0;
      const v=-(a.vx-(peg?0:b.vx))*dx-(a.vy-(peg?0:b.vy))*dy;
      const correction=(gap-r+.001)*(peg?1:.5);
      a.x+=dx*correction;a.y+=dy*correction;
      if(!peg){b.x-=dx*correction;b.y-=dy*correction}
      if(v<=0)return;
      if(!peg)strike(a,b);
      const impulse=(peg?1.73:.945)*v;
      a.vx+=impulse*dx;a.vy+=impulse*dy;
      if(!peg){b.vx-=impulse*dx;b.vy-=impulse*dy}
      impact(peg?'peg':'disc',v,a.x-R*dx,a.y-R*dy);
      if(!sinks&&v>45)live.textContent=peg?'Peg hit.':'Disc hit.'
    }
    function integrate(dt) {
      clock+=dt;
      for(const d of pieces) {
        if(d.out){d.age+=dt;continue}
        if(!d.vx&&!d.vy&&!d.dip&&!d.hop)continue;
        const event=glide(d,dt);
        if(Math.hypot(d.x,d.y)>FACE)leave(d,2);
        else if(event==='drop')leave(d,1);
        else if(event==='rim'){
          impact('peg',Math.min(100,Math.hypot(d.vx,d.vy)),d.x,d.y);
          live.textContent='Off the rim.'
        }
      }
      for(let pass=0;pass<2;pass++){
        for(let i=0;i<pieces.length;i++) {
          const a=pieces[i];if(a.out)continue;
          for(const p of pegs)knock(a,p,true);
          for(let j=i+1;j<pieces.length;j++)if(!pieces[j].out)knock(a,pieces[j],false);
        }
      }
    }
    const active=()=>pieces.some(d=>d.out?d.age<(d.out===1 ? .48 : .37):d.dip>0||d.hop>0||Math.abs(d.vx)+Math.abs(d.vy)>.07);
    function commit() {
      const red=data.flight.red;
      foul=settle(data,pieces);
      if(red)data.shots++;
      else {data.replies++;delete data.reply}
      delete data.flight;
      if(!closing){
        if((sinks&&!foul)||finished()){
          smile('happy',1150);effect('yip',.42)
        }else if(foul)smile('tilt',1000);
      }
      sinks=0;
      startTurn();
      api.save();
    }
    let last=0,carry=0;
    function run(t) {
      carry+=Math.min(.055,(t-last)/1000);
      last=t;
      while(carry>=1/240){
        carry-=1/240;
        integrate(1/240)
      }
      if((!active()&&clock>.5)||clock>=4.2){commit();return}
      redraw();raf=requestAnimationFrame(run);
    }
    function launch(plan,red,resume=false){
      const {x,y,angle,power}=plan;
      const strength=speed(power);
      if(!red&&plan.distracted)data.treat='spent';
      foul=null;
      rolling=true;
      pieces.push({x,y,red,hit:true,vx:Math.sin(angle)*strength,vy:(red?-1:1)*Math.cos(angle)*strength});
      // A reload can replay an unfinished shot from its exact launch,
      // including the dog's chosen direction. Never give it a second turn.
      data.flight={x,y,angle,power,red};
      state.table={...data};
      if(!resume){
        effect('flick',.3+power*.006,x);
        effect('slide',.08+power*.002,x);
        if(!red)effect('tag',.34,x);
        api.react('clack');
        api.save()
      }
      pointer=ready=null;
      keyboardAim=false;lastHit=-1;clock=carry=reaction=sinks=0;bursts=[];
      shotAt=last=performance.now();
      updateUI();raf=requestAnimationFrame(run)
    }
    function shoot(){
      if(locked()||!ready)return;
      remember();
      launch({...ready,angle:data.angle*DEG,power:data.power},1)
    }
    function rewind(){
      if(!state.history.length)return;
      cancelAnimationFrame(raf);sinks=0;clearTimeout(lastSave);
      state.table=state.history.pop();restore();
      effect('click');live.textContent='Undone.';api.save()
    }
    function rerack() {
      if(rolling||pupTurn())return;
      remember();
      state.table=initial();
      restore();effect('disc',.65,.1);live.textContent='Fresh rack.';
      api.save()
    }
    function key(e){
      dismissCue();
      if(e.ctrlKey||e.metaKey||e.altKey)return false;
      const k=e.key.toLowerCase();
      if(e.target?.tagName==='BUTTON'&&(k==='enter'||k===' '))return false;
      if(!['arrowleft','arrowright','arrowup','arrowdown','a','d','w','s','e','enter',' ','z','r','b'].includes(k))return false;
      e.preventDefault();
      if(k==='b'&&!e.repeat){offerTreat();return true}
      if(k==='z'&&!e.repeat){rewind();return true}
      if(rolling||pupTurn()||pointer)return true;
      if(k==='r'&&!e.repeat){rerack();return true}
      if(finished()){
        if(!e.repeat&&['e',' ','enter'].includes(k))rerack();
        return true
      }
      if(['e',' ','enter'].includes(k)){if(!e.repeat)shoot();return true}
      keyboardAim=true;
      if(k==='arrowleft'||k==='arrowright')adjust('angle',data.angle+(k==='arrowleft'?-1:1)*(e.shiftKey ? .5 : 1));
      if(k==='a'||k==='d')adjust('line',data.line+(k==='a'?-1:1)*(e.shiftKey?1:3));
      if(['w','s','arrowup','arrowdown'].includes(k))adjust('power',data.power+(['w','arrowup'].includes(k)?1:-1)*(e.shiftKey?1:2));
      live.textContent='Position '+data.line+' degrees. Aim '+data.angle+' degrees. Power '+data.power+' percent.';
      scheduleSave();return true
    }
    function point(e){
      const b=surface.getBoundingClientRect();
      return {x:SIZE*(e.clientX-b.left)/b.width-HALF,y:SIZE*(e.clientY-b.top)/b.height-HALF};
    }
    function directAim(pos){
      const d=Math.hypot(pos.x-ready.x,pos.y-ready.y);
      adjust('angle',Math.atan2(pos.x-ready.x,ready.y-pos.y)/DEG,false);
      adjust('power',10+.275*d);
    }
    function modeFor(pos,touch){
      const d=Math.hypot(pos.x-ready.x,pos.y-ready.y),edge=Math.hypot(pos.x,pos.y);
      if(d<(touch?19:11))return 'pull';
      if(Math.abs(edge-LINE)<(touch?15:10)&&pos.y>77)return 'line';
      if(edge<=FACE&&pos.y<ready.y-2)return 'aim';
      return null
    }
    const changeLine=p=>adjust('line',Math.atan2(p.x,p.y)/DEG);
    const focus=()=>surface.focus({preventScroll:true});
    function begin(e){
      if(!ready||rolling||pointer||e.button!==0)return;
      const pos=point(e),mode=modeFor(pos,e.pointerType==='touch');
      if(!mode)return;
      e.preventDefault();focus();surface.setPointerCapture(e.pointerId);
      keyboardAim=false;
      pointer={...pos,id:e.pointerId,mode,moved:false,offsetX:0,offsetY:0};
      if(mode==='aim')directAim(pos);
      if(mode==='line')changeLine(pos)
    }
    function move(e){
      if(!ready)return;
      const pos=point(e);
      if(!pointer){
        if(e.pointerType==='mouse')surface.toggleAttribute('data-hand',modeFor(pos,false)==='pull');
        return
      }
      if(pointer.id!==e.pointerId)return;
      if(pointer.mode==='line'){
        changeLine({x:pos.x+pointer.offsetX,y:pos.y+pointer.offsetY});
        return
      }
      if(pointer.mode==='aim'){
        pointer.cancel=pos.y>ready.y-2||Math.hypot(pos.x,pos.y)>FACE+8;
        if(!pointer.cancel)directAim(pos);else redraw();
        return
      }
      const dx=pos.x-pointer.x,dy=pos.y-pointer.y;
      const length=pointer.length=Math.hypot(dx,dy);
      pointer.moved=length>=4;
      if(!pointer.moved){redraw();return}
      // Starting sideways on the etched arc slides the disc along it.
      // Starting radially commits to the flick, even when aim changes later.
      if(!pointer.aiming&&length>=7){
        const x=ready.x+dx,y=ready.y+dy;
        if(y>75&&Math.abs(Math.hypot(x,y)-LINE)<3.6){
          pointer.mode='line';
          pointer.offsetX=ready.x-pointer.x;pointer.offsetY=ready.y-pointer.y;
          changeLine({x,y});
          return
        }
        pointer.aiming=true
      }
      const pull=dy>0;
      const angle=Math.atan2(pull?-dx:dx,Math.abs(dy))/DEG;
      adjust('angle',angle,false);
      adjust('power',pull?length*2.36:10+.275*length)
    }
    function release(e){
      if(!pointer||pointer.id!==e.pointerId)return;
      const fire=e.type==='pointerup'&&(pointer.mode==='aim'&&!pointer.cancel||
        pointer.mode==='pull'&&pointer.moved);
      pointer=null;
      if(surface.hasPointerCapture(e.pointerId))surface.releasePointerCapture(e.pointerId);
      if(fire)shoot();else{redraw();scheduleSave()}
    }
    surface.addEventListener('pointerdown',begin);
    surface.addEventListener('pointermove',move);
    surface.addEventListener('pointerup',release);
    surface.addEventListener('pointercancel',release);
    surface.addEventListener('lostpointercapture',release);
    if(api.bindTap)api.bindTap(treat,offerTreat);
    else treat.addEventListener('click',offerTreat);
    undo.addEventListener('click',()=>{rewind();focus()});
    rack.addEventListener('click',()=>{rerack();focus()});
    again.addEventListener('click',()=>{rerack();focus()});
    arrange();restore();focus();
    dogFrame=requestAnimationFrame(companion);
    if(painted&&ready&&!data.shots&&!data.line&&!state.gestureSeen&&motion){
      state.gestureSeen=true;
      root.insertAdjacentHTML('beforeend',`<svg class="ck-gesture" viewBox="0 0 12 14" aria-hidden="true">
        <path fill="none" stroke="currentColor" stroke-width="1.8" d="M6 1v2m0 2v6M1.5 7.5 6 12l4.5-4.5"/></svg>`);
    }
    return {
      key,
      destroy(){
        closing=true;cancelAnimationFrame(raf);cancelAnimationFrame(dogFrame);clearTimeout(lastSave);
        observer.disconnect();
        // Leaving the table mid-shot finishes that single shot without losing the setup.
        if(rolling){
          while(active()&&clock<4.2)integrate(1/240);
          commit()
        } else api.save();
        root.remove()
      }
    };
  };
})();
