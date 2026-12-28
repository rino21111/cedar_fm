/* Cedar FM · The window seat. Landscapes are painted on a low-resolution
   grid. Moving the glass shifts each plane by a fraction of the same pan. */
(() => {
  'use strict';
  const HORIZON = 103, ORIGIN = 582, TOP = 162;
  const clamp = (n,a,b) => Math.min(b,Math.max(a,n));
  const { sin, cos, round, floor, sqrt, abs, PI } = Math;
  function random(seed) {
    return () => ((seed = Math.imul(seed,1664525) + 1013904223 >>> 0) / 4294967296);
  }
  function surface(w,h) {
    const canvas = document.createElement('canvas');
    canvas.width=w; canvas.height=h;
    const ctx=canvas.getContext('2d');
    ctx.imageSmoothingEnabled=false;
    return ctx;
  }
  function box(c,x,y,w,h,ink) {
    if(c.paint) { c.paint(round(x),round(y),round(w),round(h),ink);return; }
    c.fillStyle=ink;
    const d=c.grid||1;
    c.fillRect(round(x*d)/d,round(y*d)/d,round(w*d)/d,round(h*d)/d);
  }
  function line(c,x,y,u,v,ink,w=1) {
    const n=Math.ceil(Math.max(abs(x-u),abs(y-v))*(c.grid||1)) || 1;
    for(let j=0;j<=n;j++) box(c,x+(u-x)*j/n,y+(v-y)*j/n,w,w,ink);
  }
  function oval(c,x,y,w,h,ink) {
    for(let j=-h;j<=h;j++) {
      const a=round(w*sqrt(1-j*j/(h*h)));
      box(c,x-a,y+j,2*a+1,1,ink);
    }
  }
  function glow(c,x,y,r,ink) {
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,ink); g.addColorStop(1,ink.slice(0,7)+'00');
    box(c,x-r,y-r,r*2,r*2,g);
  }
  function mix(a,b,t) {
    const x=parseInt(a.slice(1),16), y=parseInt(b.slice(1),16);
    return '#'+[16,8,0].map(n=>round((x>>n&255)*(1-t)+(y>>n&255)*t).toString(16).padStart(2,'0')).join('');
  }
  // Zenith, high air, horizon, clouds, cloud trim, snow, crags, foothills,
  // timberline, mist, forest, nearest boughs, needles, reflected light, water.
  const night='08102a 1c2850 807797 343f6b 626a8f 9faed0 485780 2c3b63 253658 617695 152641 0e172b 1b2d47 5c7197 425b83';
  const dawn='555e9b d88791 ffde87 ed9381 ffc478 fff0cf 9986a5 787596 516482 b6acbc 293e54 162736 314951 ffa652 8d9daf';
  const noon='245ec3 7bc3f3 ffeabf e5f2ff fffbe8 fbf9e7 749fcd 4685b2 195580 abd5de 103f56 142636 285d45 b8cc51 1673ae';
  const dusk='342958 92517f ffad60 c25f73 ffa158 f8b6ab 796486 63527c 413d65 b8828b 212a47 141932 29324d ec7745 876282';
  const rain='283b5b 657b95 c0c5bd 718494 8ea1ab ced4cc 7f8d9b 687c90 53657b a6b9c0 294157 192f40 345061 78a697 648497';
  const times=[[0,night],[285,night],[370,dawn],[545,noon],[955,noon],[1120,dawn],[1180,dusk],[1260,night],[1441,night]];
  function light(minute,wet) {
    const j=times.findIndex(([t])=>t>minute);
    const [a,p]=times[j-1], [b,q]=times[j], f=(minute-a)/(b-a);
    const colors=s=>s.split(' ').map(hex=>'#'+hex);
    const l=colors(p), r=colors(q), cloud=colors(rain);
    const dark=clamp(Math.max((365-minute)/80,(minute-1150)/110),0,1);
    const pal=l.map((v,i)=>mix(mix(v,r[i],f),cloud[i],wet*(1-dark*.82)));
    return {pal,dark,wet,amber:(1-wet)*(1-dark)*clamp(Math.max((535-minute)/175,(minute-959)/171),0,1)};
  }

  // Existing mountain and cedar art, sampled once at the same density as a
  // perched bird. The old procedural sky and timber are an offline fallback.
  function toning(c,env,veil=0){
    const {dark,wet,amber,pal}=env;
    c.save();c.globalCompositeOperation='source-atop';
    const tint=(ink,a)=>{
      if(a<=0)return;
      c.globalAlpha=a;
      box(c,-ORIGIN,-TOP,2*ORIGIN,TOP+390,ink);
    };
    tint(pal[8],veil);
    tint('#f07d36',amber*.34);
    tint('#122645',dark*.82);
    tint(pal[7],wet*.49);
    c.restore();
  }
  // The layers keep the same silhouette and grain as the clock advances.
  function sky(c,env,rand) {
    const [top,mid,horizon,shade,edge]=env.pal;
    const g=c.createLinearGradient(0,-70,0,105);
    g.addColorStop(0,top); g.addColorStop(.58,mid); g.addColorStop(1,horizon);
    box(c,-ORIGIN,-TOP,2*ORIGIN,TOP+390,g);
    const mountains=Scene.art('roadlake');
    if(mountains){
      // Register the two summits to the snowcap and east ridge targets.
      c.save();c.imageSmoothingEnabled=false;
      c.drawImage(mountains,-646,-162,1380,470);
      c.restore();
      toning(c,env,.12);
      const haze=c.createLinearGradient(0,-112,0,60);
      haze.addColorStop(0,top);haze.addColorStop(.87,mid+'c6');haze.addColorStop(1,horizon+'00');
      c.globalAlpha=Math.max(env.wet*.54,env.dark,env.amber*.92);
      box(c,-ORIGIN,-TOP,2*ORIGIN,TOP+60,haze);
    }
    c.globalAlpha=env.dark*(1-env.wet);
    for(let i=0;i<540;i++) {
      const x=rand()*950-475,y=rand()*(mountains?101:180)-90;
      box(c,x,y,1,1,i%4?'#abb7d1':'#fef6cf');
      if(i%31===0) glow(c,x,y,4,'#ffffdb62');
    }
    c.globalAlpha=1;
    if(mountains)return;
    for(let i=0;i<56;i++) {
      const x=rand()*970-485,y=rand()*149-69, width=14+rand()*85;
      const h=round((.04+.10*rand())*width);
      const clouds=Array.from({length:7},()=>[x+rand()*width,round(h*rand())+1]);
      c.globalAlpha=.4+rand()*.6;
      for(const [cx,r] of clouds) {
        for(let j=0;j<r;j++) {
          const w=round(1.9*sqrt(r*r-j*j));
          box(c,cx-w,y-j,w*2+2,1,shade);
        }
      }
      box(c,x,y,width,1,edge);
      for(let j=0;j<4;j++) box(c,x+rand()*width-4,y+rand()*4,width*rand()*.4,1,edge);
    }
    for(let i=0;i<68;i++) {
      const x=rand()*935-455,y=rand()*140-64,w=8+round(rand()*34);
      c.globalAlpha=.15+rand()*.4;
      box(c,x,y,w,1,edge);box(c,x+3,y+1,round(w*.47),1,edge);
    }
    c.globalAlpha=1;
  }
  // Each mountain profile is a hand composed sequence of shoulders and saddles.
  function profile(knots,x,rough=1) {
    let i=1;
    while(i<knots.length-1 && x>knots[i][0]) i++;
    const [a,y]=knots[i-1], [b,v]=knots[i];
    return round(y+(v-y)*(x-a)/(b-a)+rough*(sin(x*.141)*1.5+sin(x*.391)+.5*cos(x*1.3)));
  }
  function crags(c,env,rand) {
    const p=env.pal;
    const range=[[-570,60],[-360,95],[-287,71],[-259,33],[-247,41],[-214,13],[-175,56],[-154,51],[-92,83],[-64,68],[-16,84],[61,100],[129,72],[151,79],[205,49],[223,55],[250,31],[302,79],[380,58],[570,93]];
    const side=mix(p[6],p[2],.19),shadow=mix(p[6],p[7],.45),cool=mix(p[5],p[6],.52);
    for(let x=-ORIGIN;x<ORIGIN;x++) {
      const y=profile(range,x,1.2);
      box(c,x,y,1,180,side);
      if(y>69)continue;
      for(let j=y;j<98;j++) {
        const crest=x<0?-214:250, dx=x-crest;
        const s=dx+(j-y)*.52;
        const face=sin(s*.14)+cos(.51*s)*.53+sin(s*.8)*.17;
        const ridge=sin(dx*.17-j*.18)+cos(dx*.49-j*.34)+rand()*.5;
        const lit=dx>0 ? ridge>-.55 : face>1;
        const snow=dx<0?face*7:ridge*6;
        if(j<y+(67-y)*.36+snow)box(c,x,j,1,1,lit?p[5]:cool);
        else if(!lit)box(c,x,j,1,1,face<-.55?shadow:p[6]);
      }
    }
  }
  function ridge(c,knots,crown,low,h,rand) {
    const g=c.createLinearGradient(0,low-h*5,0,low);
    g.addColorStop(0,crown); g.addColorStop(1,knots.mist);
    for(let x=-ORIGIN;x<ORIGIN;x++) {
      const y=profile(knots,x,.65);
      box(c,x,y,1,320-y,g);
      if(rand()<.34) {
        const n=round(h*(.15+rand()*.85));
        box(c,x,y-n,1,n+1,g);
        if(n>=4) box(c,x-1,y-n*.64,3,n*.66+1,g);
        if(n>=9) box(c,x-2,y-n*.47,5,n*.51,g);
      }
    }
  }
  function fog(c,color,y,rand) {
    for(let i=0;i<96;i++) {
      const x=rand()*1020-510, v=y+rand()*20;
      c.globalAlpha=.13+rand()*.12;
      oval(c,x,v,round(rand()*79)+7,round(rand()*3)+1,color);
    }
    c.globalAlpha=1;
  }
  function relay(c,env) {
    const p=env.pal,steel=mix(p[8],p[11],.45),rust=mix(steel,'#d6442e',.8-env.dark*.56);
    const ice=mix(p[5],p[6],.25),gold=mix(rust,p[5],.59);
    // Narrow braces behind the uprights. Their red and white bands face
    // the sun, with a shaded return and a bolted platform every other bay.
    for(let i=0;i<6;i++) {
      const y=36+i*11,r=3+i,ink=i%2?steel:rust,edge=i%2?ice:gold;
      for(const d of [-1,1]){
        line(c,4+d*r,y,4-d*(r+1),y+11,steel,.5);
        line(c,4+d*r,y,4+d*(r+1),y+11,steel,1.5);
        line(c,4+d*r+.5,y,4.5+d*(r+1),y+11,ink,1);
        line(c,5+d*r,y,5+d*(r+1),y+10,edge,.5);
      }
      box(c,4-r,y,2*r+1,1,steel);box(c,5-r,y,2*r-1,.5,edge);
      if(i%2===0){
        box(c,1-r,y,2*r+7,1.5,steel);box(c,1-r,y,2*r+6,.5,ice);
        for(let x=1-r;x<=7+r;x+=3)box(c,x,y-2,.5,2,steel);
        box(c,1-r,y-2,2*r+6,.5,steel);
      }
    }
    box(c,4,23,1,14,steel);box(c,4.5,24,.5,8,ice);
    for(const x of [0,9])box(c,x,31,1,5,steel);
    for(const [x,y,d] of [[-4,47,1],[11,44,-1]]){
      box(c,d>0?x:x-3,y+2,5,.5,steel);
      box(c,d>0?x:x-3,y+5,5,.5,steel);
      box(c,x,y,1.5,7,steel);box(c,x+.5,y,1,6.5,ice);
    }
    box(c,-5,71,5,1,steel);
    oval(c,-5,71,2,3,steel);oval(c,-5,70,1,2,ice);
    // A small service shed set into the slope.
    box(c,16,95,11,11,steel);box(c,25,95,2,9,p[6]);
    box(c,15,94,13,1,rust);box(c,17,93,9,1,rust);
    box(c,17,93,9,.5,gold);box(c,15,95,13,.5,p[11]);
    box(c,18,96,3,2,'#ffd183');box(c,19.5,96,.5,2,steel);
    box(c,22,96,2,5,p[11]);
  }
  // A painted tree stays tied to its depth plane. Vary width, lean and
  // crown by stand so distant woods read as clumps rather than a picket.
  const needles=[];
  function cedar(c,x,y,h,rand) {
    const k=h>130?3:h>68?2:h>29?1:0,t=[48,102,214,444][k];
    const tree=needles[k]??=SceneRaster.prepare(Scene.art('roadtrees'),t/2,t,[1248,0,424,860]);
    const w=h*(.29+rand()*.2);
    c.save();c.translate(round(2*x)/2,round(2*y)/2);
    c.transform(rand()>.5?1:-1,0,rand()*.06-.03,1,0,0);
    c.drawImage(tree,-w*.5,-h,w,h);
    c.restore();
  }
  function far(c,env,rand) {
    const p=env.pal;
    if(Scene.art('roadlake')&&Scene.art('roadtrees')){
      // A projecting spur supports the relay station. Leave both saddles
      // open to the blue valley behind, especially from the fire lookout.
      const rise=x=>96+0.22*abs(x-32)+sin(x*.096)*2.1+sin(x*.15);
      for(let x=-155;x<200;x++){
        const y=rise(x);
        if(y<138)box(c,x,y+3,1,139-y,p[8]);
        if(rand()<.6)cedar(c,x,y+8,7+rand()*10,rand);
      }
      toning(c,env,.54);
      c.save();c.translate(32,0);relay(c,env);c.restore();
      // The relay footings disappear into a few rows of conifers.
      for(let j=0;j<3;j++)for(let x=-150;x<199;x+=2+rand()*2){
        const y=Math.min(142,rise(x)+15+12*j),h=y-rise(x);
        cedar(c,x,y,Math.max(2,Math.min(h+1,11+rand()*19)),rand);
      }
      toning(c,env,.48);
      const mist=c.createLinearGradient(0,96,0,144);
      mist.addColorStop(0,p[7]+'00');mist.addColorStop(.8,p[6]+'60');mist.addColorStop(1,p[9]+'c0');
      c.save();c.globalCompositeOperation='source-atop';
      box(c,-ORIGIN,96,2*ORIGIN,48,mist);
      c.globalCompositeOperation='destination-in';
      const fade=c.createLinearGradient(0,124,0,142);
      fade.addColorStop(0,'#fff');fade.addColorStop(1,'#fff0');
      box(c,-ORIGIN,-TOP,2*ORIGIN,TOP+156,fade);c.restore();
      return;
    }
    crags(c,env,rand);
    const haze=knots=>Object.assign(knots,{mist:p[9]});
    ridge(c,haze([[-580,90],[-340,64],[-201,100],[-130,76],[-100,80],[-71,98],[-42,79],[11,97],[34,86],[92,113],[152,90],[190,102],[270,70],[335,107],[580,71]]),p[7],126,5,rand);
    c.save(); c.translate(32,0); relay(c,env); c.restore();
    ridge(c,haze([[-580,118],[-383,68],[-205,133],[-109,101],[-56,121],[20,103],[49,103],[89,130],[209,96],[244,122],[289,111],[357,93],[580,138]]),p[8],151,9,rand);
    fog(c,p[9],116,rand);
  }
  function lake(c,env,rand) {
    const p=env.pal;
    if(Scene.art('roadlake')&&Scene.art('roadtrees')){
      // The windward shore joins the lake below the tree line. Keep the
      // boat's original depth, with its own reflection and movement.
      for(let x=113;x<197;x+=.6+rand()*2){
        const y=165,h=Math.max(1,sin((x-113)*PI/84)*(7+rand()*15));
        cedar(c,x,y,h,rand);
        box(c,x,y-h*.39,4,h*.39,p[8]);
        box(c,x,y,2,h*.43,p[8]+'66');
      }
      for(let x=112;x<202;x+=2)box(c,x,165+rand()*3,rand()*5,.5,p[9]+'91');
      toning(c,env,.39);
      return;
    }
    const knots=[[-590,143],[-362,109],[-223,156],[-99,119],[-5,166],[70,142],[146,121],[225,156],[265,152],[304,125],[402,108],[585,149]];
    knots.mist=mix(p[9],p[10],.45);
    ridge(c,knots,mix(p[8],p[10],.5),177,12,rand);
    const water=c.createLinearGradient(0,157,0,219);
    water.addColorStop(0,mix(p[14],p[9],.6));water.addColorStop(.9,p[14]);
    box(c,-ORIGIN,157,ORIGIN*2,146,water);
    for(let i=0;i<750;i++) {
      const x=rand()*994-497,y=157+rand()*56;
      box(c,x,y,2+rand()*16,1,rand()<.25?p[5]+'66':p[8]+'56');
    }
    for(let x=110;x<193;x++) {
      const h=floor((193-x)/7*rand());
      box(c,x,166-h,1,h+1,p[10]);box(c,x,167,1,h,p[10]+'55');
    }
    for(const x of [142,151,157,167,177]) fir(c,x,166,round(rand()*11)+9,p[10],p[10],p[8],rand);
  }
  function fir(c,x,y,h,trunk,leaf,rim,rand) {
    const t=y-h, w=Math.max(1,round(h*.02));
    box(c,x,t,1,h,trunk);
    box(c,x-round(w/2),t+h*.24,w,h*.76,trunk);
    if(h>50) box(c,x+round(w/2)-1,t+h*.36,1,h*.64,leaf);
    const step=Math.max(2,h*.044);
    for(let j=1;j*step<h;j++) {
      const height=j*step;
      for(const d of [-1,1]) {
        const r=round((height*.23+1)*(.66+rand()*.58));
        const start=t+height-rand()*step*.41;
        const tilt=.06+rand()*.39;
        let rise=rand()*.67;
        for(let k=0;k<=r;k++) {
          if(rand()>.47) rise=rand()*.47*step;
          const v=round(start+sin(k/r*2.36)*r*tilt-rise);
          const n=step*(.51+rand()*.9)*(1.23-k/r*.94);
          const a=x+k*d;
          box(c,a,v,1,Math.max(1,n),trunk);
          if(rand()>.26) box(c,a,v,1,Math.max(1,n*.43),leaf);
          if((d===1 || k>r*.81) && rand()>.47) box(c,a,v,1,Math.max(1,n*.2),rim);
        }
      }
    }
    if(h>54) {
      box(c,x,t-2,1,5,rim);
      line(c,x,t+5,x+2,t+2,rim);line(c,x,t+5,x-2,t+3,leaf);
    }
  }
  function lookout(c,p,dark) {
    // By night the shingles keep only a little of their red.
    const wood=dark?'#2c2944':'#673526',roof=dark?'#4a3a58':'#cd5434';
    const beam=p[11],lit=mix(p[5],p[13],.56),shade=mix(p[11],wood,.68),iron=mix(p[8],p[11],.4);
    for(const d of [-1,1]){
      line(c,11*d,0,17*d,60,beam,3);
      line(c,11*d+.5,0,17*d+.5,60,shade,1.5);
      line(c,11*d+1.5,0,17*d+1.5,60,p[6],.5);
      line(c,11*d,0,15*-d,25,beam,1.5);
      line(c,15*d,25,16*-d,52,beam,1.5);
      line(c,11*d,0,15*-d,25,p[6],.5);
    }
    box(c,-15,25,32,2,beam);
    box(c,-14,-20,29,20,beam);box(c,-13,-18,27,17,shade);
    for(let x=-12;x<12;x+=5){
      box(c,x,-17,4,9,'#e99959');box(c,x+.5,-17,3.5,4,'#ffcf7a');
      box(c,x,-17,4,1,iron);box(c,x+2,-16,.5,8,'#6e4228');
      box(c,x,-7,4,4,p[12]);box(c,x,-6,4,.5,p[6]);
    }
    box(c,-21,-2,43,3,beam);box(c,-21,-2,42,.5,p[6]);
    box(c,-21,-9,42,1,beam);box(c,-21,-9,42,.5,lit);
    for(let x=-21;x<=21;x+=6)box(c,x,-9,1,7,beam);
    box(c,-21,-5,42,.5,iron);
    box(c,10,-31,4,11,beam);box(c,9,-32,6,1,p[6]);box(c,-14,-38,.5,18,beam);
    for(let j=0;j<20;j++){
      const y=j*.5;
      box(c,-4-y*1.55,y-30,8+y*3.1,.5,shade);
      box(c,-3-y*.37,y-30,6+y*1.85,.5,mix(p[12],roof,.73));
      for(let i=0;i<4;i++)box(c,i*2-3+y*(i*.64-.4),y-30,.5,.5,i===3?lit:shade);
    }
    box(c,-19,-20,39,2,beam);box(c,-21,-21,42,1,lit);
  }
  // Buffer trees directly. Drawing every needle separately through canvas
  // otherwise stalls the animation each time the light changes.
  function timber(ctx) {
    const width=ctx.canvas.width, height=ctx.canvas.height;
    const img=ctx.createImageData(width,height), words=new Uint32Array(img.data.buffer);
    const colors=new Map();
    return {
      paint(x,y,w,h,color) {
        if(!colors.has(color)) {
          const n=parseInt(color.slice(1),16);
          colors.set(color,new Uint32Array(new Uint8Array([n>>16,n>>8,n,255]).buffer)[0]);
        }
        const rgb=colors.get(color);
        x+=ORIGIN; y-=ctx.canvas.offsetY;
        const b=Math.min(height,y+h), r=Math.min(width,x+w);
        for(let j=Math.max(0,y);j<b;j++)
          for(let i=Math.max(0,x);i<r;i++)words[j*width+i]=rgb;
      },
      finish() { ctx.putImageData(img,0,0); }
    };
  }
  function woods(ctx,env,rand) {
    if(Scene.art('roadtrees')){
      const p=env.pal;
      for(let x=-490;x<500;x+=6+rand()*9){
        if(x>166&&x<310)continue;
        const h=45+rand()*42+17*sin(x*.045);
        cedar(ctx,x,220,h,rand);
      }
      toning(ctx,env,.34);
      ctx.save();ctx.translate(-245,92);lookout(ctx,p);ctx.restore();
      for(let x=-490;x<500;x+=8+rand()*11){
        const hill=87*Math.max(0,1-abs(x+241)/84);
        cedar(ctx,x,228,34+rand()*26+hill,rand);
      }
      toning(ctx,env,.12);
      return;
    }
    const c=timber(ctx);
    const p=env.pal;
    for(let i=0;i<135;i++) {
      const x=round(rand()*1000-500);
      if(x>172&&x<310) continue;
      const h=round(23+rand()*34+22*sin(x*.053));
      fir(c,x,203,h,mix(p[10],p[8],.3),mix(p[8],p[10],.48),p[8],rand);
    }
    lookout({paint:(x,y,w,h,ink)=>c.paint(x-245,y+92,w,h,ink)},p);
    for(let x=-ORIGIN;x<ORIGIN;x++) {
      const y=profile([[-580,143],[-300,144],[-238,130],[-193,165],[-59,187],[10,213],[120,183],[176,187],[245,221],[380,165],[570,219]],x);
      box(c,x,y,1,320-y,p[10]);
      if(rand()<.12)fir(c,x,y+7,round(13+rand()*22),p[10],p[10],p[12],rand);
    }
    c.finish();
  }
  const poles=[[-525,80],[-344,120],[-97,97],[132,85],[360,128],[531,78]];
  function wire(x,strand=0) {
    let i=1;
    while(i<poles.length-1 && x>poles[i][0])i++;
    const [a,y]=poles[i-1], [b,h]=poles[i], q=(x-a)/(b-a), sag=26+strand*1.8;
    return round(2*(y+(h-y)*q+4*q*(1-q)*sag+strand*8))/2;
  }
  function cables(c,env,rand) {
    const p=env.pal,dark=p[11],lit=mix(p[5],p[13],.43),s=env.dark*.8+env.wet*.16;
    const timber=['#381d1b','#703322','#9b582d','#d68d4a'].map(hex=>mix(hex,dark,s));
    for(let i=0;i<2;i++)for(let x=-525;x<=531;x+=.5) {
      const y=wire(x,i);
      box(c,x,y,.5,1,dark);
      if(i===0&&sin(x*.042)>.28)box(c,x,y,.5,.5,mix(p[8],p[9],.35));
    }
    for(const [x,y] of poles) {
      // Cedar crossarm, zinc angle braces, two bands, and four ribbed
      // glass insulators. All wire joins share the swallows' perch math.
      box(c,x-3,y-9,6,260,dark);
      box(c,x-2,y-8.5,4.5,258,timber[1]);
      box(c,x,y-8,2,254,timber[2]);box(c,x+2,y-8,.5,231,timber[3]);
      box(c,x-2.5,y-9,5,.5,lit);
      for(let j=0;j<135;j++){
        const a=round(rand()*8)/2;
        box(c,x-2+a,y-8+rand()*190,.5,.5+rand()*9,timber[clamp(floor(a*.5)+round(rand()*1.5),0,3)]);
      }
      for(const d of [-1,1]){
        line(c,x+13*d,y+6,x,y+20,dark,1.5);
        line(c,x+13*d+.5,y+6,x+.5,y+20,p[6],.5);
      }
      box(c,x-16,y+5,32,3,dark);box(c,x-15.5,y+5,31,2,timber[2]);
      box(c,x-15.5,y+5,31,.5,timber[3]);box(c,x-11,y+6,6,.5,timber[0]);
      for(const a of [-12,-6,6,12]) {
        const u=x+a;
        box(c,u-1,y-1,2,6,dark);
        for(const b of [0,1.5]){
          box(c,u-2,y+b,4,1.5,dark);
          box(c,u-1.5,y+b,3,1,mix(p[14],p[12],.63));
          box(c,u+.5,y+b,.5,1,p[9]);
          box(c,u-1,y+b,2,.5,p[5]);
        }
      }
      for(const v of [8,19,25,30]){
        box(c,x-3.5,y+v,7,2,dark);box(c,x,y+v,3,.5,p[6]);box(c,x+1,y+v,.5,.5,p[5]);
      }
      box(c,x+3,y+16,2,7,dark);box(c,x+4,y+17,.5,4,p[8]);
      box(c,x-2,y+39,4,7,dark);box(c,x-1.5,y+39,3.5,6,lit);
      for(let j=0;j<4;j++)box(c,x-1,y+40+j,1+rand(),.5,timber[0]);
      line(c,x-9,y+3,x-6,y+22,dark,.5);
      line(c,x-6,y+22,x-2,y+25,dark,.5);
    }
  }
  function branches(ctx,env,rand) {
    const trees=Scene.art('roadtrees');
    const c=trees?ctx:timber(ctx);
    const p=env.pal;
    for(const [x,h] of [[-421,198],[-347,167],[-324,124],[-276,89],[-197,103],[-169,154],[-135,217],[-78,100],[-65,77],[7,60],[38,82],[67,113],[115,127],[158,228],[197,102],[253,58],[332,46],[392,197],[412,128]]) {
      if(trees){cedar(c,x,242,h,rand);continue}
      fir(c,x,242,h,p[11],p[12],p[13],rand);
      box(c,x-1,238,5,65,p[11]);
    }
    if(trees){
      box(c,-ORIGIN,241,ORIGIN*2,172,p[11]);
      for(let j=0;j<3;j++)for(let x=-570;x<575;x+=9+rand()*10)
        cedar(c,x,291+j*53,86+rand()*55,rand);
      toning(c,env);
      return;
    }
    for(let x=-510;x<510;x+=12+floor(rand()*20)) fir(c,x,304,round(62+rand()*(x>240&&x<368?28:67)),p[11],p[11],p[12],rand);
    // The tall phone aperture can see the branches below the windowsill.
    for(let x=-ORIGIN;x<ORIGIN;x++) {
      const y=round(250+9*sin(x*.08)+rand()*6);
      box(c,x,y,1,390-y,p[11]);
    }
    for(let x=-550;x<550;x+=19) fir(c,x,371,round(110+rand()*34),'#101b2a',p[11],p[12],rand);
    c.finish();
  }
  // Close to the house the cedar boughs break the straight run of wire.
  // Each notch is also a landing position in habitats.js.
  function near(c,env,rand){
    const p=env.pal,lit=mix(p[5],'#ffac57',.46),steel=mix(p[6],p[11],.37)
    // Wood and sunlight lose their warmth after dark.
    const warm=env.refined?1-env.dark*.62:1;
    const bark=mix(p[11],'#7c3c25',.55*warm),core=mix(p[12],'#be6930',.55*warm);
    const sun=mix(p[13],'#ffe182',.37*warm);
    const pine=mix(p[12],p[13],.38);
    function sprig(x,y,w,d) {
      if(env.refined){
        // Flat cedar sprays hang from the bough by an arching stem, so the
        // bark and any bird on it stay in clear view above them.
        const moonlit=hex=>mix(hex,'#0f5c8c',.62*env.dark);
        const green=moonlit(pine),tip=moonlit(p[13]),bright=moonlit(sun);
        const cool=mix(green,'#08736b',.41*(1-env.dark)),under=mix(p[11],cool,.42);
        const edge=mix(green,tip,.6),ragged=[1,.62,.86,.5,1.08,.7,.9,.56];
        const spray=(x,y,len,d,turn,back)=>{
          const stem=[];
          for(let k=0,a=.15;k<=len;k+=.5){
            a=.15+turn*(k/len)**.8;
            stem.push([x,y,a,k/len]);
            x+=d*cos(a)*.5;y+=sin(a)*.5;
          }
          const tones=back?[[p[11],1.12,.8],[under,.94,0]]:
            [[p[11],1.12,.9],[under,1,.3],[cool,.9,-.2],[green,.66,-.5]];
          for(const [ink,reach,drop] of tones){c.fillStyle=ink;for(let k=2;k<stem.length;k+=3){
            const [X,Y,a,t]=stem[k];
            const h=reach*len*.37*sqrt(1-t*.9)*Math.min(1,.4+t*3)*ragged[k%8];
            for(const side of [-1,1]){
              const b=a+side*(.72-.3*t);
              // Whole-unit steps are enough for a needle one unit wide.
              const n=Math.ceil(h),u=d*cos(b)*h/n,v=sin(b)*h/n;
              for(let j=0;j<=n;j++)c.fillRect(round((X+u*j)*2)/2,round((Y+drop+v*j)*2)/2,1,1);
            }
          }}
          if(back)return;
          // Light lands along the upper edge, and on a few tips.
          for(let k=2;k<stem.length;k+=3){
            const [X,Y,a,t]=stem[k],b=a-.72+.3*t,h=len*.35*sqrt(1-t*.9)*Math.min(1,.4+t*3)*ragged[k%8];
            const u=X+d*cos(b)*h,v=Y+sin(b)*h;
            line(c,X+d*cos(b)*h*.35,Y+sin(b)*h*.35-.5,u,v-.5,edge,.5);
            if(ragged[k%8]>.88)line(c,X+d*cos(b)*h*.7,Y+sin(b)*h*.7-.5,u,v-.5,t<.55?bright:tip,.5);
          }
          for(const [X,Y,,t] of stem)if(t<.7)box(c,X,Y,.5,.5,t<.22?bark:under);
        };
        const r=Array.from({length:5},rand);
        spray(x-d*w*.1,y+1,w*(.7+r[0]*.2),-d,1.3,true);
        spray(x+d*w*.1,y+1,w*(.8+r[1]*.2),d,1.6,true);
        spray(x+d*w*.4,y+1,w*(.7+r[1]*.2),d,1.2,true);
        spray(x-d*w*.12,y+1,w*(.5+r[2]*.2),-d,1.2);
        spray(x-d*w*.02,y+1,w*(.66+r[1]*.2),-d,1.75);
        spray(x+d*w*.12,y+1,w*(.72+r[3]*.24),d,1.55);
        spray(x+d*w*.36,y,w*(.62+r[4]*.2),d,1);
        return;
      }
      for(let j=0;j<5;j++){
        const len=round(w*(.54+rand()*.52)),rise=round((j-2)*len*.36);
        line(c,x,y,x+d*len,y+rise,bark);
        for(let k=0;k<len;k++){
          const a=x+d*k,b=y+rise*k/len,h=round((3+rand()*4)*(1-k/len*.78));
          const dy=sin(k*.54+j)*1.4,tip=a+d*h,Y=b+dy;
          line(c,a,b,tip,Y+h*.72,p[11]);
          line(c,a,Y+.5,tip,Y+h*.45,p[12],.5);
          line(c,a,b,tip,Y-2,p[12],1.5);
          line(c,a,b,tip,Y-3-rand(),pine,.5);
          if(rand()<.72)line(c,a,b,tip,Y-1,p[13],.5);
          if(rand()<.46)box(c,tip,Y-2,1,.5,sun);
        }
      }
    }
    function branch(path) {
      for(let k=1;k<path.length;k++) {
        const [a,b,h]=path[k-1],[x,y,r]=path[k],n=x-a;
        for(let j=0;j<n;j+=.5){
          const u=j/n,X=a+j,Y=b+(y-b)*u+.23*sin(X*.9),z=h+(r-h)*u;
          box(c,X,Y,1,z,p[11]);box(c,X,Y,1,z*.7,bark);
          box(c,X,Y,1,z*(.19+rand()*.31),core);
          if(rand()<.65)box(c,X,Y,1,.5,sun);
          if(z>5&&rand()<.26){
            box(c,X,Y+2,3,.5,bark);
            box(c,X,Y+z*.71,2,.5,core);
          }
        }
      }
    }
    branch([[-617,221,28],[-523,205,20],[-363,159,14],[-313,151,12],[-284,157,8],[-249,155,6],[-226,145,5],[-192,153,4],[-160,150,3],[-136,146,1]]);
    branch([[-314,151,8],[-295,136,6],[-277,112,2],[-256,109,1]]);
    branch([[-231,147,4],[-221,135,2],[-204,131,1]]);
    branch([[171,156,1],[205,159,4],[228,169,6],[255,165,6],[299,187,11],[435,205,22],[490,226,25],[612,250,34]]);
    branch([[231,169,4],[251,183,4],[275,190,2]]);
    for(const [x,y,w,d] of [[-352,162,29,1],[-331,156,33,1],[-301,144,26,-1],[-278,113,21,1],[-279,156,31,1],[-257,159,18,1],[-227,148,19,-1],[-207,132,15,1],[-150,150,12,1],[262,169,24,-1],[279,188,27,-1],[208,161,17,-1],[224,169,13,-1],[308,191,28,1],[437,211,25,-1],[455,219,32,1],[468,220,37,-1]])sprig(x,y,w,d);
    // An oiled cedar feeder with a copper roof, like the one on the deck.
    const dark=mix(p[11],'#51211e',.38);
    const paint=hex=>mix(hex,p[11],env.dark*.69+env.wet*.18);
    const glow=paint('#ffd583'),edge=paint('#f3a04b'),wood=paint('#ae5323'),shade=paint('#642e23');
    for(let y=-128;y<116;y+=5){
      box(c,331.5,y,3,4,dark);box(c,332,y+.5,2,3,steel);
      box(c,332.5,y+1,1,1.5,p[11]);box(c,332.5,y+2,1,4,bark);
      box(c,332,y,.5,3,p[9]);box(c,332.5,y,1.5,.5,lit);
      box(c,333,y+3,.5,2,lit);
    }
    box(c,329,114,9,4,dark);box(c,330,114,7,3,wood);box(c,332,114,5,1,glow);
    box(c,314,129,37,24,dark);
    for(const x of [315,341]){
      box(c,x,133,10,18,shade);box(c,x+1,136,9,16,steel);
      box(c,x+1,136,9,3,p[11]);
      for(let j=0;j<5;j++){
        line(c,x+8-j,139,x+1,146-j,p[9]+(j===0?'ce':'44'),.5);
      }
      box(c,x+1,137,.5,11,p[9]);box(c,x+8,136,1,15,p[11]);
    }
    for(const x of [313,326,338,349]){
      box(c,x,130,4,23,dark);box(c,x+1,132,2.5,21,wood);box(c,x+.5,136,.5,16,edge);
      box(c,x+2,135,1,3,shade);box(c,x+1,139,.5,5,edge);
      box(c,x+1,149,1,3,shade);box(c,x+2,142,.5,7,shade);
    }
    for(let j=0;j<30;j++){
      const y=117+j*.5,r=2+j*.73;
      box(c,333-r,y,2*r+1,.5,dark);
      box(c,334-r,y,2*r-1,.5,wood);
      box(c,333.5-r,y,r*.8,.5,edge);
      box(c,333+r*.35,y,r*.36,.5,shade);
      if(j%7===1)box(c,334-r,y,2*r-1,.5,shade);
      if(j%7===2)box(c,334-r,y,r*.84,.5,glow);
      for(let n=0;n<3;n++)box(c,334-r+rand()*(r-1),y,.5,.5,j%2?wood:glow);
      box(c,333-r*.25,y,.5,.5,glow);
    }
    box(c,309,132,49,4,dark);box(c,309,132,49,1,glow);box(c,310,133,47,1,wood);
    box(c,303,152,53,5,dark);box(c,304,152,51,3,wood);box(c,304,152,51,1,edge);
    for(const x of [307,350]){
      box(c,x,153,2,1.5,shade);box(c,x,153,1,.5,glow);
    }
    for(let i=0;i<54;i++){
      box(c,306+rand()*44,153+rand()*2,1+rand()*3,.5,i%2?shade:edge);
    }
    // Stable seed pile. Lay the mound first, then catch the light along
    // its crest so no grain hangs unsupported above the tray.
    for(let x=315;x<=350;x+=.5){
      const h=round(1+rand()+5*Math.max(0,1-abs(x-332)/15));
      box(c,x,152-h,.5,h,shade);
      for(let y=152-h;y<152;y+=.75){
        box(c,x,y,.5+rand()*.7,.5,y<154-h&&rand()>.42?glow:rand()<.47?wood:edge);
      }
    }
    // Slender scarlet penstemon, with a dark throat on each bell. Keep
    // the nearest stalks reachable by the hummingbird's existing flight.
    const green=paint('#69832b'),lime=paint('#c1c837'),red=paint('#d4261c');
    const throat=paint('#711625'),coral=paint('#ff6021');
    for(const [x,y] of [[272,201],[309,194],[330,212],[350,183],[367,174],[391,206]]){
      const lean=rand()*.3-.1;
      const stem=j=>x+lean*j+1.55*sin(j*.089);
      for(let j=0;j<427;j++){
        box(c,stem(j*.5)-1,y+j*.5,2,.5,p[11]);
        box(c,stem(j*.5),y+j*.5,.5,.5,green);
      }
      for(let j=0;j<43;j++){
        const d=j%2?-1:1,v=3+j*4.5+rand()*2,Y=y+v,X=stem(v),r=5+rand()*6;
        if(j>5||rand()<.19){
          const h=r+rand()*12+Math.max(0,j-18)*.53;
          for(let k=0;k<h;k+=.5){
            const a=k/h,n=sin(a*PI)*2.4,L=X+d*k,B=Y-6*a+sin(a*PI)*2;
            box(c,L,B-n,.5,2*n,p[11]);box(c,L,B-n,.5,n,green);
            box(c,L,B-n,.5,.5,lime);
          }
        }
        if(j>9)continue;
        const rise=rand()*6-2;
        for(let k=0;k<r;k+=.5){
          const a=k/r,B=Y-a*rise+sin(a*PI)*1.4,L=X+d*k;
          const h=.7+1.1*a+.64*sin(PI*a*2);
          box(c,L,B-h,.5,2*h,throat);box(c,L,B-h,.5,h*1.55,red);
          box(c,L,B-h,.5,.5,coral);
        }
        const A=X+d*r,B=Y-rise;
        box(c,A-1,B-1.5,2,3,throat);
        for(let j=0;j<5;j++){
          const a=j*PI*.4;
          box(c,A+cos(a),B+sin(a)*1.9,1,1,j<3?red:coral);
        }
        box(c,A,B-1.5,.5,.5,glow);box(c,A+d*1.5,B+.5,.5,.5,glow);
      }
    }
  }
  const paints=[sky,far,lake,woods,cables,branches,near];
  function plane(i,env) {
    // Crop transparent rows so matching the birds' grid doesn't quadruple
    // the full stack. worldTop / worldBottom are in the original units.
    const complete=Scene.art('roadtrees')&&Scene.art('roadlake');
    const [worldTop,worldBottom]=[[-162,341],[6,complete?155:290],[complete?131:62,complete?181:302],[47,complete?230:320],[35,complete?251:376],[-9,390],[-129,390]][i];
    const d=!complete&&i!==4&&i!==6?1:2;
    const c=surface(ORIGIN*2*d,(worldBottom-worldTop)*d);
    c.grid=d;c.canvas.offsetY=worldTop;c.canvas.grid=d;
    c.scale(d,d);c.translate(ORIGIN,-worldTop);
    paints[i](c,env,random(8665+i*37));
    return c.canvas;
  }
  // The same coordinates are used to paint points of interest, identify
  // the object under the reticle, and center an object picked by touch.
  const depth=[.79,.79,.87,.94,1,1.13,1.31];
  // Older journal prints still use the ridge, perches and lighting from
  // the day they were made. Never substitute the live valley for them.
  function archive() {
    let shade='',env,layers;
    function paint(c,W,H,cam,z,frames,lightNow,second,reduced){
      const {minute,rain,lights,echo,seed}=lightNow;
      const t=clamp(minute,0,1440),wet=clamp(+rain||0,0,1);
      const night=t>=1110||t<325,px=cam.x,py=cam.y,X=W/2,Y=H/2;
      c.save();
      const sample=round(t/5)+'/'+round(wet*20)+'/'+!!(Scene.art('roadlake')&&Scene.art('roadtrees'));
      if(sample!==shade){
        shade=sample;
        env=light(t,wet);
        layers=paints.map((_,i)=>plane(i,env));
      }
      function pane(i,anim) {
        const ox=round(X-(ORIGIN+px*depth[i])*z), oy=round(Y-(HORIZON+TOP+py*depth[i])*z);
        c.setTransform(z,0,0,z,ox,oy);
        const sx=Math.max(0,floor(-ox/z)),sy=Math.max(0,floor(-oy/z));
        const w=Math.min(2*ORIGIN-sx,Math.ceil(W/z)+2),h=Math.min(TOP+390-sy,Math.ceil(H/z)+2);
        const src=layers[i],d=src.grid;
        if(w>0&&h>0)c.drawImage(src,sx*d,(sy-TOP-src.offsetY)*d,w*d,h*d,sx,sy,w,h);
        if(anim) { c.translate(ORIGIN,TOP); anim(); }
      }
      c.imageSmoothingEnabled=false;
      const moon=t<320||t>1190, progress=moon?((t+250)%1440)/570:(t-332)/880;
      const sunX=round(90-progress*207), sunY=round(87-sin(PI*progress)*(moon?94:127));
      pane(0,()=>{
        if(lights)Aurora.sky(c,-425,-95,850,153,second,1-wet*.5)
        c.globalAlpha=clamp((1-wet*1.26)*(moon?env.dark:1-env.dark),0,1)
          *(Scene.art('roadlake')?clamp((56-sunY)/21,0,1):1);
        glow(c,sunX,sunY,68,moon?'#dffaff51':'#ffe987e3');
        glow(c,sunX,sunY,25,moon?'#ddecff8f':'#ffffbae5');
        oval(c,sunX,sunY,moon?10:15,moon?10:15,moon?'#fff5d8':'#fffbcd');
        if(moon) {
          oval(c,sunX-4,sunY+2,3,4,'#e5dfc0');oval(c,sunX+4,sunY-4,2,2,'#e5dfc0');
        } else {
          box(c,sunX-25,sunY+7,37,1,'#ffe997a6');box(c,sunX+6,sunY-4,21,1,'#ffe99797');
        }
        c.globalAlpha=1;
        WeatherArt.high(c,lightNow.air,second,night,t<510||t>1020,-582,1164,40,80,-98)
      });
      pane(1,()=>{
        const lit=reduced||second%3.3<1.24;
        for(const x of [32,41]) {
          if(lit) { glow(c,x,31,8,'#ff4027ed'); glow(c,x,31,3,'#ff542aff'); }
          box(c,x-1,30,3,2,lit?'#ff3b21':'#993f3f');
          box(c,x,30,1,1,lit?'#fffbc7':'#cf6656');
        }
        if(!moon) glow(c,sunX,sunY,85,'#ffd18a'+round((1-env.dark)*(1-wet)*77).toString(16).padStart(2,'0'));
      });
      const bx=round(237+14*sin(second*.042)), by=173+round(sin(second*2)*.6);
      pane(2,()=>{
        if(lights)Aurora.water(c,-390,166,780,49,second,.8-wet*.4)
        for(let j=0;j<18;j++) {
          const x=170+j*8+sin(second*1.3+j)*6;
          box(c,x,161+j*7%28,3,1,env.pal[5]+'98');
        }
        const p=env.pal;
        // Trim and pennant stay at the same resolution as the wire above.
        c.save();c.translate(bx,by);c.scale(.5,.5);
        box(c,-18,0,36,3,p[11]);box(c,-16,3,30,2,p[10]);
        box(c,-13,5,23,1,p[11]);box(c,-18,0,34,1,p[6]);
        box(c,-6,-35,1,36,p[11]);
        for(let j=0;j<27;j++){
          const w=1+floor(j*.72);
          box(c,-4,-30+j,w,1,p[5]);box(c,w-4,-30+j,1,1,p[9]);
          if(j>7)box(c,-8-floor((j-8)*.44),-30+j,1+floor((j-8)*.44),1,p[9]);
        }
        box(c,-6,-36,10,2,'#df6746');box(c,-6,-34,6,1,'#c84032');
        for(let j=0;j<9;j++){
          box(c,-12+sin(j*2)*3,7+j*2,25-j*2,1,j%2?p[5]+'7e':p[10]+'9d');
        }
        c.restore();
        WeatherArt.low(c,lightNow.air,second,night,t<510||t>1020,-582,1164,37,136,164)
      });
      pane(3,()=>{
        if(echo&&night){
          const bright=reduced||second%4<1.9
          glow(c,-245,79,bright?23:11,bright?'#ffb337b0':'#ff914c68')
          for(const x of [-256,-251,-246,-241,-236])box(c,x,76,3,6,bright?'#fffbc4':'#efac5e')
        }
        for(let j=0;j<7;j++) {
          const s=(second*3+j*4)%28;
          c.globalAlpha=.55*(1-s/28);
          oval(c,-233+sin(s*.31)*1.8+s*.42,57-s,1+floor(s*.17),3,env.pal[5]);
        }
        c.globalAlpha=1;
      });
      function visitors(d) {
        for(const f of frames)if(f.d===d)CedarBirds.paintBird(c,f.i,f,lightNow);
      }
      pane(4,()=>visitors(1));
      pane(5);
      pane(6,()=>{
        if(seed)for(let k=0;k<8;k++)box(c,306+2*k,151-(k%3===0),2,1,env.pal[5]);
        visitors(depth[6]);
      });
      c.resetTransform();
      if(wet>.015) {
        const rnd=random(1302);
        c.globalAlpha=.24+.28*wet;
        for(let i=0;i<round(143*wet);i++) {
          const speed=71+rnd()*75;
          const y=(rnd()*H+second*speed)%H;
          const x=(rnd()*W-second*speed*.23-px*1.1)%W;
          line(c,(x+W)%W,y,(x+W)%W-1,y+round(speed*.037),'#d8f0fd');
        }
        c.globalAlpha=1;
      }
      c.restore();
    }
    return {paint};
  }
  // Angular coordinates in the glass map to a slice of the deck pass.
  // The bridge is the datum. Landmarks, autofocus and the puzzle all
  // use this one transform, even after a phone rotation or journal crop.
  const unit=.62,axis=522,level=123;
  const westX=395,westY=108;
  const angle=(x,y)=>({x:round((x-axis)/unit),y:round((y-level)/unit)});
  const sights=[
    [624,86,16,39,'Cedar relay'],
    [westX,westY-7,16,15,'Fire lookout'],
    [522,148,61,7,'Rail bridge'],
    [581,171,12,14,'Utility pole']
  ];
  const perches=[[601,166],[556,180],[574,166]];
  function perch(slot){
    const p=angle(...perches[slot]);
    p.y+=HORIZON;
    return p;
  }
  const outposts=new Map();
  // Where the fire lookout's legs go down among the trees.
  function camp(s){
    const view=ValleyRail.crossingView(s.room);
    return view&&{x:view.x+(westX-axis)*view.z,y:view.y+(westY+45-148)*view.z};
  }
  function west(c,s,t,night,lens){
    const view=ValleyRail.crossingView(s.room);
    if(!view)return;
    const gold=!night&&(s.minute<510||s.minute>=1020);
    const key=(lens?'lens ':'')+(night?'night':gold?'gold':'day');
    if(!outposts.has(key)){
      const tile=surface(96,208);
      tile.grid=2;tile.translate(48,80);tile.scale(2,2);
      lookout(tile,light(night?1230:gold?390:720,0).pal,night);
      // The window lights only come on in response to the relay.
      for(let x=-12;x<12;x+=5){
        tile.fillStyle=night?'#193263':'#6589a8';tile.fillRect(x,-17,4,9);
        tile.fillStyle=night?'#132348':'#365573';tile.fillRect(x,-17,4,2);
        tile.fillStyle=night?'#28457c':'#bbd9e3';tile.fillRect(x,-15,1,5);
      }
      tile.globalCompositeOperation='source-atop';
      tile.fillStyle=night?'#06164266':'#5983ad73';
      tile.fillRect(-24,-40,48,104);
      // The downhill legs disappear in the same stand of firs seen
      // from the house. Break the skyline up below the last cross-brace.
      tile.globalCompositeOperation='source-over';
      const rand=random(145);
      if(!lens)for(let i=0;i<10;i++){
        const color=night?'#102859':gold?'#62647d':'#285784';
        fir(tile,-20+i*4,69,13+round(rand()*21),color,color,night?'#0d2148':gold?'#85879a':'#42729c',rand);
      }
      // Up close DeckValley grows firs from the slope itself.
      if(!lens){
      tile.globalCompositeOperation='destination-in';
      const fade=tile.createLinearGradient(0,46,0,64);
      fade.addColorStop(0,'#fff');fade.addColorStop(1,'#fff0');
      tile.fillStyle=fade;tile.fillRect(-24,-40,48,104);
      }
      outposts.set(key,tile.canvas);
    }
    c.save();c.imageSmoothingEnabled=false;
    c.translate(view.x+(westX-axis)*view.z,view.y+(westY-148)*view.z);
    c.scale(.57*view.z,.57*view.z);
    c.globalAlpha=1-s.rain*.38;
    c.drawImage(outposts.get(key),-24,-40,48,104);
    if(night&&s.look?.echo){
      const bright=s.calm||t%4<1.9;
      glow(c,0,-13,bright?29:17,bright?'#ffb337bd':'#ff914c68');
      for(let x=-12;x<12;x+=5)box(c,x,-17,4,9,bright?'#fffbc4':'#efac5e');
    }
    c.restore();
  }
  // The pole in the deck painting also peeks through the tree line
  // below the bridge in the bedroom. The music room rail cuts it off.
  function phoneLine(c,s,night){
    if(s.room!=='bed')return;
    const view=ValleyRail.crossingView(s.room);
    c.save();
    c.translate(view.x+48*view.z,view.y+18*view.z);
    c.scale(view.z,view.z);
    const ink=night?'#061739':'#153657';
    const fade=c.createLinearGradient(0,0,0,31);
    fade.addColorStop(0,ink);fade.addColorStop(.45,ink+'ac');fade.addColorStop(1,ink+'00');
    c.globalAlpha=night ? .72 : .55-s.rain*.16;
    c.fillStyle=fade;c.fillRect(-1,-4,2,36);c.fillRect(-12,0,24,2);
    for(const x of [-11,-7,5,9])c.fillRect(x,-1,1.5,2);
    c.lineWidth=.75;c.strokeStyle=fade;c.beginPath();
    for(const x of [-11,10]){
      c.moveTo(x,1);
      c.quadraticCurveTo(x-16,x<0?24:18,x-99,40);
      c.moveTo(x,1);
      c.quadraticCurveTo(x+37,x<0?16:8,x+70,x<0?3:-9);
    }
    c.stroke();
    c.restore();
  }
  function origin(s){
    return {x:s.room==='kitchen'?-282:s.room==='music'?73:0,y:0};
  }
  function fit(pt,half){
    // Keep the top edge below the eaves and the lower edge in the
    // forest. Portrait screens can look farther up and down on zoom.
    return {x:clamp(pt.x,-305,305),y:clamp(pt.y,Math.max(-106,half+(37-level)/unit),Math.min(102,(274-level)/unit-half))};
  }
  // The deck's cedar pole is a few pixels wide from the cabin. At
  // eight times that scale the copper stays and porcelain caps resolve.
  function crossarm(c,night,rain){
    const ink=night?'#091731':'#1b2d41',shade=night?'#172142':'#45313a'
    const wood=night?'#28274a':'#895037',light=night?'#876349':'#de9b5d'
    const rim=night?'#728cbe':'#d1e2cb',blue=night?'#26437c':'#648796'
    c.save();c.globalAlpha=1-.2*rain;
    // Use the wire's own plane and leave the two swallow slots clear.
    const x=angle(581,166).x,y=perch(2).y;
    c.translate(x,y);
    box(c,-3,-9,6,76,ink);
    box(c,-2,-8,4,71,shade);box(c,-1,-8,3,62,wood);
    box(c,1,-8,1,64,light);box(c,-2,-9,4,1,light);
    for(const d of [-1,1]){
      line(c,d*15,1,d,16,ink,2);
      line(c,d*13,2,d,16,blue);
    }
    box(c,-23,0,45,5,ink);box(c,-22,0,43,3,wood);
    box(c,-22,0,43,1,light);box(c,-4,1,4,2,shade);
    for(const u of [-18,-13,12,17]){
      box(c,u-1,-5,2,5,ink);
      for(const h of [-5,-3]){
        box(c,u-2,h,4,2,ink);box(c,u-2,h,3,1,blue);
        box(c,u,h,2,1,rim);
      }
    }
    for(const h of [6,18,25,33]){
      box(c,-4,h,8,2,ink);box(c,-3,h,7,1,blue);
      box(c,2,h,1,1,rim);
    }
    for(let j=0;j<7;j++)box(c,-1,27+j*4,1,3,shade);
    // Lower end disappears among the treetops.
    for(let j=0;j<4;j++){
      const y=47+j*6;
      line(c,-7,y-4,6,y+2,ink,3);
      line(c,1,y-4,-6,y+4,ink,2);
    }
    c.restore();
  }
  function create(){
    let old,branch,shade,pass;
    function paint(c,W,H,cam,z,frames,sky,second,reduced,print=false){
      if(print&&!sky.pass){
        (old??=archive()).paint(c,W,H,cam,z,frames,sky,second,true);
        return;
      }
      const {minute,rain,echo,lights,liftPower,air}=sky;
      const night=minute>=1110||minute<325,dawn=!night&&minute<510&&rain<.32;
      const img=Scene.art(night?'deck-night':'deck');
      if(!img)return;
      const clock=sky.railTime??second;
      const s={room:'deck',minute,rain,elapsed:second,calm:sky.calm??reduced,look:{echo},
        discover:{liftPower,broadcast:lights?'northlight':null,answers:sky.answers}};
      const v={optics:true,print,t:clock,time:second,viewCenter:960,air};
      const ox=round(W/2-cam.x*z),oy=round(H/2-cam.y*z);
      c.save();c.imageSmoothingEnabled=false;
      // Rasterize the moving hardware on a fixed grid with the ridge.
      // Reuse this crop as the lens pans. No CSS scaling of individual props.
      const density=2, left=480+axis-344, top=34;
      pass??=surface(688*density,243*density);
      pass.setTransform(density,0,0,density,-left*density,-top*density);
      DeckValley.draw(pass,DeckValley.build(img,sky.deckArt==='refined'),s,v,s.calm?1:clock,night,dawn,true);
      c.resetTransform();
      c.drawImage(pass.canvas,ox-344*z/unit,oy-(level-top)*z/unit,688*z/unit,243*z/unit);
      if(!night&&(dawn||minute>=1020)){
        WeatherArt.lowSun(c,0,0,W,H,.8*(1-rain),dawn);
      }
      if(rain&&night){
        c.fillStyle='rgba(31,47,84,'+rain*.11+')';c.fillRect(0,0,W,H);
      }else WeatherArt.overcast(c,0,0,W,H,rain);
      const late=WeatherArt.late(sky);
      WeatherArt.moonlight(c,0,0,W,H,late*.12);
      c.setTransform(z,0,0,z,ox,oy-HORIZON*z);
      if(sky.refined)crossarm(c,night,rain);
      for(const f of frames)if(f.d===1)CedarBirds.paintBird(c,f.i,f,sky);
      // Only the boughs and feeder move faster than the distant view.
      const key=(sky.refined?'r':'')+(night?'n':dawn?'a':minute>=1020?'g':'d')+round(rain*4)+late;
      if(key!==shade){
        shade=key;
        branch=plane(6,{...light(night?1320:dawn?400:minute>=1020?1080:720,round(rain*4)/4),refined:sky.refined});
        if(late){
          const b=branch.getContext('2d');
          b.save();b.resetTransform();b.globalCompositeOperation='source-atop';
          b.globalAlpha=late*.09;b.fillStyle='#0c1433';b.fillRect(0,0,branch.width,branch.height);b.restore();
        }
      }
      c.setTransform(z,0,0,z,round(W/2-1.31*cam.x*z),round(H/2-(HORIZON+1.31*cam.y)*z));
      c.drawImage(branch,-ORIGIN,branch.offsetY,branch.width/branch.grid,branch.height/branch.grid);
      if(sky.seed)for(let k=0;k<8;k++)box(c,306+2*k,151-(k%3===0),2,1,'#ffe6a4');
      for(const f of frames)if(f.d===1.31)CedarBirds.paintBird(c,f.i,f,sky);
      c.resetTransform();
      if(rain>.015){
        const rnd=random(1302);
        c.globalAlpha=.24+.28*rain;
        for(let i=0;i<round(143*rain);i++){
          const speed=71+rnd()*75;
          const y=(rnd()*H+second*speed)%H;
          const x=(rnd()*W-second*speed*.23-cam.x*1.1)%W;
          line(c,(x+W)%W,y,(x+W)%W-1,y+round(speed*.037),'#d8f0fd');
        }
      }
      c.restore();
    }
    function match(cam,u=0,v=0){
      const x=axis+unit*(cam.x+u),y=level+unit*(cam.y+v);
      const hit=sights.find(([a,b,w,h])=>abs(x-a)<=w&&abs(y-b)<=h);
      return hit?{...angle(hit[0],hit[1]),name:hit[4],d:1}:null;
    }
    function inscription(api,state,cam,z){
      const minute=api.sky().minute,night=minute>=1110||minute<325;
      const focused=match(cam)?.name;
      if(z>1.94&&focused==='Cedar relay'){
        if(!state.relay){state.relay=true;api.fx('click',.48);api.save()}
        return state.echo?'04  /  West lookout after dark':'04  /  94.7 FM'
      }
      if(z>1.94&&state.echo&&focused==='Fire lookout'){
        if(!night)return 'West lookout  /  After dark';
        if(!state.lights){state.lights=true;api.fx('bird',.32);api.save()}
        return api.lights?.()?'Four stars  /  Mirror Lake':'Four stars over green curtains  /  33⅓ RPM'
      }
      return '';
    }
    return {paint,match,inscription,fit,origin};
  }
  window.CedarOverlook={create,perch,west,camp,phoneLine,lookout:angle(sights[1][0],sights[1][1])};
  window.openLook=function(host,state,api){
    return CedarBirds.watch(host,api.state.birding,api,'home',state);
  };
})();
