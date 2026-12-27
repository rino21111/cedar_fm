/* Cedar FM · The red miniature poodle
   Full drawings only. Registration is at the floor below the ribcage.
   The little shifts in the ears, tail, paws and muzzle are hand-aligned
   to a common stride instead of centering the bounding box every frame. */
(() => {
  'use strict';
  const frames = Object.create(null), toys = new WeakMap();

  // x, y, right, bottom, floor anchor X, pixels of art per logical pixel.
  const move = [
    [ 50,55,305,255, 159,4.85], [358,55,601,253, 455,4.85],
    [640,55,899,255, 751,4.85], [950,54,1195,255,1047,4.85],
    [ 79,341,266,562, 174,5.0], [384,342,568,553, 475,5.0],
    [682,340,867,562, 775,5.0], [978,342,1165,553,1075,5.0],
    [ 91,634,259,887, 175,5.7], [387,634,559,875, 475,5.7],
    [688,634,860,871, 775,5.6], [986,635,1159,876,1073,5.7],
    [ 54,959,305,1178, 158,5.0], [347,959,603,1178, 455,5.0],
    [630,959,898,1178, 750,5.0], [944,959,1196,1178,1046,5.0]
  ];
  const home = [
    [ 55,46,280,297, 169,5.7], [371,46,573,296, 474,5.7],
    [667,46,898,296, 778,5.7], [971,44,1198,297,1086,5.7],
    [ 22,382,290,564, 153,5.0], [332,415,608,564, 466,5.0],
    [649,419,919,562, 782,5.0], [962,419,1231,562,1096,5.0],
    [ 29,675,287,872, 145,4.9], [345,676,594,875, 455,4.9],
    [649,671,914,884, 765,5.0], [968,659,1219,880,1085,5.0],
    [ 21,976,298,1181, 136,5.0], [344,976,605,1186, 449,5.0],
    [642,976,919,1186, 762,5.0], [968,975,1231,1186,1075,5.0]
  ];
  const fetch = [
    [ 93,44,291,290, 191,5.6], [386,44,585,289, 486,5.6],
    [680,41,878,290, 780,5.6], [976,43,1173,290,1074,5.6],
    [ 95,335,284,590, 190,5.8], [389,335,579,587, 485,5.8],
    [684,335,870,587, 777,5.8], [978,336,1169,589,1074,5.8],
    [ 79,642,283,889, 184,5.6], [377,642,569,890, 477,5.6],
    [673,642,874,890, 774,5.6], [969,642,1173,890,1073,5.6],
    [ 92,956,287,1205, 187,5.7], [374,953,580,1205, 477,5.7],
    [675,953,880,1202, 780,5.7], [976,952,1172,1206,1072,5.7]
  ];

  async function sheet(name,table) {
    const img = new Image();
    await SceneRaster.loadImage(img,'pup-' + name + '.png');
    frames[name] = table.map(([x,y,right,floor,anchor,density],i) => {
      const args=[img,[x,y,right-x,floor-y+4],anchor,floor,1/density];
      const cel=SceneRaster.cel(...args);
      const kind=name==='home'&&i>=12?2:name==='fetch'&&i<8?(i<4?3:4):0;
      if(kind)toys.set(cel,{make:()=>Mementos.duckCel(...args,kind)});
      return cel;
    });
  }
  // Four extra drawings per view. The lower three rows carry the duck.
  const steps=new Image();
  const between=Array.from({length:24},(_,i)=>
    SceneRaster.nativeCel(steps,(i%4)*96,Math.floor(i/4)*80,96,80,48,66));
  window.poodleReady=Promise.all([
    sheet('home',home),sheet('move',move),sheet('fetch',fetch),SceneRaster.loadImage(steps,'pup-steps.png')
  ]);

  window.poodleReady.catch(()=>{});

  // Glances, occasional blinks and long quiet holds keep the idle
  // animation from competing with whatever the player is doing.
  function watching(t) {
    const blink=t%6.8, wag=t%2.8;
    if(blink>5.2&&blink<5.36)return frames.move?.[15];
    return frames.move?.[wag<1.1?12:wag<1.48?13:wag<1.83?14:wag<2.15?13:12];
  }
  function select(pose,dir,t,duck,stride) {
    const up=dir==='up', down=dir==='down', profile=!up&&!down;
    const cycle = Math.floor(stride==null?t/(duck ? .082 : .105):stride*4)%4;
    const gesture = t%6.8, beat=t%2.8;
    if(duck){
      const step=pose==='walk'?cycle:1;
      return profile ? frames.home?.[12+step] : frames.fetch?.[(up?4:0)+step];
    }
    if(pose==='walk')return frames.move?.[(up?8:down?4:0)+cycle];
    if(pose==='sleep'){
      // Two breathing drawings, then a sleepy glance once in a while.
      const sleepy=t%31;
      if(sleepy>27.1&&sleepy<28.9)
        return frames.home?.[sleepy>27.53&&sleepy<28.47?4:5];
      return frames.home?.[t%3.7<1.8?6:7];
    }
    if(pose==='sniff'){
      const feel=t%1.7;
      return frames.home?.[feel<.35||feel>.74&&feel<1.18?9:8];
    }
    if(pose==='happy'){
      if(up)return frames.fetch?.[beat<.56?14:15];
      if(down)return frames.fetch?.[beat<2.1?10:8];
      return frames.home?.[beat<1.7?3:beat<2.24?10:11];
    }
    if(pose==='sit'||pose==='tilt'){
      const listens=pose==='tilt';
      if(up)return frames.fetch?.[listens?15:gesture>6.2?14:gesture>3.35?13:12];
      if(down)return frames.fetch?.[listens?9:gesture>5.62&&gesture<5.79?11:gesture>3.1&&gesture<3.9?9:8];
      if(listens)return frames.home?.[beat<1.55?1:beat<1.78?0:2];
      if(t%23>20.2)return watching(t%23-20.2);
      return frames.home?.[gesture>5.2&&gesture<5.96?2:gesture>2.1&&gesture<2.67?1:0];
    }
    if(up||down)return frames.move?.[up?9:5];
    return watching(t);
  }

  function draw(ctx,cel,mallard){
    const toy=mallard&&toys.get(cel);
    if(toy)(toy.draw??=toy.make())(ctx);
    else cel(ctx);
  }
  // The four trot drawings use different stippling in the face and
  // ears. Register a single portrait over the moving legs, with the
  // seam through the collar. Keep the toy in that same portrait.
  function trot(ctx,cel,dir,t,duck,mallard,stride){
    const profile=dir==='left'||dir==='right',back=dir==='up';
    const head=select('walk',dir,0,duck,.25);
    const phase=stride??(t/(duck?.328:.42))%1;
    const rise=phase%0.5<.25?-.75:0;
    const left=profile?0:-32;
    const cut=profile?(duck?-13.5:-15):back?-24:-19.5;
    ctx.save();
    ctx.beginPath();
    ctx.rect(-42,-58,84,68);
    ctx.rect(left,-54,35-left,54+cut-.75);
    // The toy hangs a hair below the seam in one stride.
    if(profile&&duck)ctx.rect(18,cut-.75,17,3);
    ctx.clip('evenodd');
    draw(ctx,cel,mallard);
    ctx.restore();
    ctx.save();
    ctx.beginPath();
    ctx.rect(left,-54,35-left,54+cut);
    ctx.clip();
    ctx.translate(0,rise);
    draw(ctx,head,mallard);
    ctx.restore();
  }
  function walkFrame({stride,t=0,duck,gait}){
    const tick=Math.floor(stride==null?Math.max(0,t)/(duck?.041:.0525):stride*8)%8;
    return gait===2?tick:tick-tick%2;
  }
  window.paintPoodle=function paintPoodle(ctx,x,y,options={}) {
    const {pose='stand',dir='right',t=0,duck=false,mallard=false,stride,poised}=options;
    const tick=pose==='walk'?walkFrame(options):0;
    const cel=tick%2?between[(duck?12:0)+(dir==='up'?8:dir==='down'?4:0)+(tick>>1)]:
      poised&&pose==='stand'&&!duck&&dir!=='up'&&dir!=='down'
        ?frames.move?.[1]:select(pose,dir,Math.max(0,t),duck,stride);
    if(!cel)return;
    ctx.save();
    ctx.translate(x,y);
    if(dir==='left')ctx.scale(-1,1);
    if(pose==='walk')trot(ctx,cel,dir,t,duck,mallard,stride);
    else draw(ctx,cel,mallard&&duck);
    ctx.restore();
  };
  window.paintPoodle.walkFrame=walkFrame;
})();
