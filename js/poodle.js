/* Cedar FM · The red miniature poodle
   Registration is at the floor below the ribcage.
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
  window.poodleReady=Promise.all([
    sheet('home',home),sheet('move',move),sheet('fetch',fetch)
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
  // The new trot uses the passing cel's own curls, paws, bandanna and
  // carried toy. Cut at the joints once, on the same grid as the lighting
  // buffer. Keep the far limbs in the shadow of the chest.
  const rigs=new WeakMap();
  const grid=SceneRaster.scale;
  function cuts(cel){
    function surface(w,h){
      const c=document.createElement('canvas');
      c.width=w;c.height=h;
      return c.getContext('2d');
    }
    const atlas=surface(96,80);
    atlas.setTransform(grid,0,0,grid,44,66);
    cel(atlas);
    return function part(x,y,w,h,path,shade=false){
      const c=surface(w,h);
      if(path){
        c.beginPath();
        for(let i=0;i<path.length;i+=2)c.lineTo(path[i]-x,path[i+1]-y);
        c.closePath();c.clip();
      }
      c.drawImage(atlas.canvas,-44-x,-66-y);
      if(shade){
        c.globalCompositeOperation='source-atop';
        c.fillStyle='#461b1a77';c.fillRect(0,0,w,h);
      }
      return c.canvas;
    };
  }
  function rig(cel,profile,back,mallard){
    const toy=mallard&&toys.get(cel);
    if(toy)cel=toy.draw??=toy.make();
    if(rigs.has(cel))return rigs.get(cel);
    const part=cuts(cel);
    const tail=profile?part(-30,-49,24,25,[-30,-49,-6,-49,-6,-36,-13,-33,-18,-28,-20,-24,-30,-24]):
      back?part(-10,-35,14,15,[-10,-32,-7,-35,1,-35,4,-32,4,-23,1,-20,-7,-20,-10,-25]):null;
    const trunk=profile?part(-22,-36,40,24,[-22,-26,-16,-32,-11,-35,-6,-36,18,-36,18,-17,7,-13,0,-12,-16,-14,-22,-20]):
      part(-22,-40,44,28,[-22,-40,22,-40,22,-29,14,-23,12,-18,4,-13,-4,-13,-12,-18,-15,-23,-22,-29]);
    const head=profile?part(-2,-63,47,49,[-2,-63,45,-63,45,-14,18,-14,13,-15,8,-21,-2,-27]):
      part(-26,-63,52,back?27:47,back?null:[-26,-63,26,-63,26,-28,10,-28,5,-20,0,-16,-7,-20,-11,-28,-26,-28]);
    // Source both sets of long bones from the same unobstructed leg.
    // The paw stays at its original size even when the shin flexes.
    const base=cel===frames.move[1]?null:rig(frames.move[1],true,false,false);
    function limb(shade){
      const ref=base?.[shade?'far':'near'];
      if(ref&&profile)return ref;
      const paw=profile?part(0,-9,12,10,[0,-9,8,-9,12,-6,12,1,0,1],shade):
        part(-13,-11,13,11,[-13,-7,-10,-11,-3,-11,0,-8,0,-3,-2,0,-10,0,-13,-3],shade);
      if(ref)return {thigh:ref.thigh,shin:ref.shin,paw};
      const thigh=part(-20,-26,16,18,[-20,-22,-14,-26,-10,-26,-5,-20,-4,-13,-7,-9,-14,-8,-19,-13],shade);
      const shin=part(-1,-20,11,13,[1,-20,9,-20,10,-16,9,-9,7,-7,1,-7,-1,-10,-1,-16],shade);
      return {thigh,shin,paw};
    }
    const value={tail,trunk,head,cut:cel===frames.move[1]?part:null,near:limb(false),far:limb(true)};
    rigs.set(cel,value);
    return value;
  }
  // One phase tick per drawing, plus continuous world-space contact.
  // Each diagonal pair lands together. The foreleg folds back at the
  // elbow, while the hind knee comes forward and its hock trails behind.
  // The ball, ears and muzzle share a beat while returning from a throw.
  function bounce(angle,calm){
    return calm?0:Math.round(Math.cos(2*angle-2));
  }
  function planted(ctx,dir,duck,mallard,stride,gait,feet,calm,settle=1){
    const profile=dir==='left'||dir==='right',back=dir==='up';
    const parts=rig(select('walk',dir,0,duck,.25),profile,back,mallard);
    const {round,sin,cos,PI,hypot,atan2}=Math;
    const ticks=4*gait,angle=round(stride*ticks)*2*PI/ticks;
    const weight=calm?0:round(1.55*settle*sin(2*angle+.2));
    const sway=calm||profile?0:round(settle*sin(angle));
    const {a,d,e,f}=ctx.getTransform();
    ctx.setTransform(a/grid,0,0,d/grid,round(e),round(f));
    ctx.imageSmoothingEnabled=false;
    function segment(tile,x,y,u,v,pad,width){
      ctx.save();
      ctx.translate(x,y);
      ctx.rotate(atan2(x-u,v-y));
      ctx.drawImage(tile,-width/2,-pad,width,hypot(x-u,v-y)+pad*2);
      ctx.restore();
    }
    function leg(i,hind,far){
      const {thigh,shin,paw}=far?parts.far:parts.near;
      const foot=feet[i],side=i?-1:1;
      const offset=round(foot.x*grid)*(dir==='left'?-1:1);
      const reach=round(foot.y*grid);
      const lift=round(foot.lift*(profile?6:5));
      const lane=hind?side:-side;
      const reachX=calm?0:round(1.3*side*cos(angle));
      const rootX=profile?(hind?-12:7)+(far?2:0)+reachX:lane*(far?6:8)+sway;
      const rootY=(profile?-21:-19)+weight;
      const x=(profile?(hind?-12:9)+(far?2:0):lane*(far?4:6))+offset;
      const y=reach-lift-(profile?(far?3:0):(far?10:2));
      const ankle=x-(profile?2:0),heel=y-5;
      const fold=Math.max(0,-side*sin(angle));
      const bend=(hind?1:-1)*(2+3*fold);
      const kneeX=round(.56*rootX+.44*ankle+(profile?bend:lane*1.25));
      const kneeY=round(.48*rootY+.52*heel)-round(.3*lift);
      if(heel>kneeY||profile)segment(shin,kneeX,kneeY,ankle,heel,4,11);
      if(kneeY>rootY||profile)segment(thigh,rootX,rootY,kneeX,kneeY,6,14);
      ctx.save();
      ctx.translate(x,y);
      if(profile&&foot.lift>0)ctx.rotate(.32*fold);
      if(!profile&&lane===1)ctx.scale(-1,1);
      ctx.drawImage(paw,-6,profile?-9:-11);
      ctx.restore();
    }
    // In a foreshortened view the far pair disappears behind the
    // belly instead of emerging beside an ear on a diagonal step.
    ctx.save();
    if(!profile){
      ctx.beginPath();
      ctx.moveTo(-9,-20);ctx.lineTo(9,-20);ctx.lineTo(23,4);ctx.lineTo(-23,4);
      ctx.clip();
    }
    leg(0,!back,true);
    leg(1,!back&&!profile,true);
    ctx.restore();
    function tail(){
      if(!parts.tail)return;
      const x=profile?-19:-3,y=profile?-29:-25;
      ctx.save();ctx.translate(x+sway,y+weight);
      if(!calm)ctx.rotate(.18*sin(angle-.35));
      ctx.drawImage(parts.tail,(profile?-30:-10)-x,(profile?-49:-35)-y);
      ctx.restore();
    }
    if(profile)tail();
    ctx.drawImage(parts.trunk,-22+sway,(profile?-36:-40)+weight);
    leg(1,back||profile,false);
    leg(0,back,false);
    if(back)tail();
    ctx.drawImage(parts.head,(profile?-2:-26)+sway,-63+round(settle*bounce(angle,calm)));
  }
  // Beach profile. One row per drawing, beginning with the near forepaw
  // and far hind paw landing. The second four drawings swap support.
  // Rump, shoulder, elbow, stifle, hock, fore/hind clearance, paw turn,
  // then head (x, y, pitch), ear swing and tail curl, in pixels / degrees.
  const trotKeys=[
    [-14,-23, 12,-23, 16,-15,-16,-15,-25,-11, 0,0, 0, 0, 2,-1,-3, -4, -7],
    [-13,-21, 10,-20, 11,-13,-14,-13,-22,-14, 0,6, 0,24, 1, 1, 2,  6, 10],
    [-11,-22,  8,-21,  6,-14, -7,-15,-16,-14, 0,8, 0,14, 0, 1, 4, 10, 17],
    [-10,-24,  7,-24,  3,-15, -3,-17, -7,-13, 0,5, 0,-8, 1, 0,-1, -1, 10],
    [-11,-23,  6,-23,  2,-14, -3,-15, -5,-10, 0,0, 0, 0, 2,-1,-4, -6, -5],
    [-12,-21,  7,-20,  2,-13, -6,-13,-11, -9, 8,0,28, 0, 1, 1, 2,  4,-16],
    [-13,-22,  8,-21,  5,-13,-10,-15,-17,-10, 9,0,18, 0, 0, 1, 4, 10,-18],
    [-14,-24, 10,-24, 13,-16,-14,-16,-21,-11, 6,0,-8, 0, 1, 0,-1,  1,-14]
  ];
  let profileParts;
  function profileArt(){
    const cel=frames.move[1],parts=rig(cel,true,false,false);
    const cut=parts.cut;
    return {
      ...parts,
      scarf:cut(8,-28,20,16,[8,-28,27,-27,25,-21,20,-14,18,-13,11,-20]),
      back:cut(-22,-36,43,25,[-21,-24,-14,-32,-10,-35,2,-36,19,-31,20,-16,1,-12,-5,-12,-17,-20]),
    };
  }
  // Cut the bandanna independently so the same edge follows the neck
  // under all five head angles, including the turned-away collar.
  let depthParts;
  function depthArt(){
    const front=cuts(frames.move[5]),rear=cuts(frames.move[9]);
    const turn=cuts(frames.home[0]),away=cuts(frames.fetch[13]);
    const flank=cuts(frames.home[9]),curl=cuts(frames.move[8]);
    const back=cuts(frames.fetch[12]);
    return {
      bib:front(-13,-30,26,16,[-12,-30,12,-30,10,-22,1,-15,-3,-16,-11,-23]),
      chest:front(-17,-31,34,21,[-16,-30,16,-30,16,-15,3,-10,-12,-13]),
      collar:rear(-13,-38,24,10,[-12,-32,-7,-36,0,-37,7,-35,10,-30,9,-28,1,-32,-6,-31,-12,-28]),
      rump:away(-16,-31,30,22,[-15,-13,-10,-27,1,-31,9,-30,13,-20,10,-10,-8,-10]),
      tail:curl(-16,-36,16,17,[-16,-30,-12,-35,-5,-35,-1,-33,-1,-27,-5,-20,-12,-20,-16,-25]),
      flank:flank(-24,-40,39,26,[-24,-19,-20,-33,-12,-39,-5,-40,12,-38,15,-32,4,-22,-2,-15,-17,-16]),
      barrel:back(-16,-30,32,28,[-15,-7,-14,-17,-9,-28,0,-30,10,-27,14,-17,15,-7,11,-2,0,-2,-12,-3]),
      haunch:back(-15,-25,29,23,[-15,-8,-11,-21,-5,-25,6,-25,12,-20,14,-7,11,-2,-11,-2]),
      turnBib:turn(-2,-34,20,16,[-2,-34,17,-34,17,-22,12,-18,1,-25]),
      forepaw:rig(frames.move[5],false,false,false).near.paw,
      hindpaw:rig(frames.move[9],false,true,false).near.paw
    };
  }
  // Place each foot in the same screen-space lane as its contact
  // shadow. A turn keeps the old lane until the foot lifts off.
  function pawLane(view,hind,far,foot){
    const reach=(foot.reach??1)*(1-(foot.first||0));
    function mark(facing){
      const flip=(facing.x<0)!==(view.x<0),other=flip?!far:far;
      let x,y;
      if(!facing.y){
        const rest=hind?(other?-9:-8):(other?14:6);
        const stance=(hind?-16:15)+(other?1:0);
        x=rest+(stance-rest)*reach;
        y=-(other?3:0)-(hind?1:0);
      }else{
        const side=(other?1:-1)*facing.y,deep=facing.y<0?!hind:hind;
        if(facing.x){
          x=(hind?-12:12)+side*4;
          y=(deep?-1:2)-(other?4:0);
        }else{
          x=side*6;
          y=deep?-8:-2*reach;
        }
      }
      return {x:flip?-x:x,y};
    }
    const place=mark(view);
    if(foot.plant&&foot.release<1&&foot.plant!==view){
      const from=mark(foot.plant);
      place.x=from.x+(place.x-from.x)*foot.release;
      place.y=from.y+(place.y-from.y)*foot.release;
    }
    return {x:(view.x<0?-1:1)*Math.round(place.x),y:Math.round(place.y)};
  }
  function beachTrot(ctx,view,stride,feet,calm,settle=1){
    const portrait=view.y?(depthParts??=depthArt()):null;
    const diagonal=!!(view.x&&view.y),back=view.y<0;
    const p=profileParts??=profileArt();
    const {round,hypot,atan2,PI}=Math;
    const key=stride*8,n=Math.floor(key),f=key-n;
    const degree=PI/180;
    const {a,d,e,f:y0}=ctx.getTransform();
    ctx.setTransform(a/grid,0,0,d/grid,round(e),round(y0));
    ctx.imageSmoothingEnabled=false;
    // Keep the timing in the drawings. Between keys the paws retain
    // their world-space contacts, including on an oblique path.
    function pose(i){
      const next=trotKeys[(i+1)%8];
      const [hipX,hipY,shoulderX,shoulderY,elbowX,elbowY,kneeX,kneeY,hockX,hockY,
        foreLift,hindLift,foreTurn,hindTurn,headX,headY,nod,ear,tail]=
        trotKeys[i].map((v,j)=>v+(next[j]-v)*f);
      return {hipX,hipY,shoulderX,shoulderY,elbowX,elbowY,kneeX,kneeY,hockX,hockY,
        foreLift,hindLift,foreTurn,hindTurn,headX,headY,nod,ear,tail};
    }
    const nearPose=pose(n%8),farPose=pose((n+4)%8);
    const motion=calm?0:settle;
    const sway=round(.45*(nearPose.shoulderX-farPose.shoulderX)*motion*(diagonal?.4:.7)*(back?-1:1));
    function link(tile,x,y,u,v,pad,width){
      ctx.save();
      ctx.translate(x,y);
      ctx.rotate(atan2(x-u,v-y));
      ctx.drawImage(tile,-width/2,-pad,width,hypot(x-u,y-v)+2*pad);
      ctx.restore();
    }
    function leg(hind,far){
      const foot=feet[Number(hind!==far)],key=far?farPose:nearPose;
      const offset=round(foot.x*grid)*(view.x<0?-1:1);
      const depth=round(foot.y*grid);
      const weight=foot.reach??1,reach=weight*(1-(foot.first||0));
      const clearance=hind?key.hindLift:key.foreLift;
      const lift=foot.lift>0?(clearance*weight+5*(1-weight))*Math.min(1,foot.lift*3):0;
      // Keep the footprint in fixed lanes. Only the shoulder and hip
      // sway with the torso while the paw is supporting its weight.
      const deep=back?!hind:hind,lane=(far?1:-1)*view.y;
      const shade=portrait&&!diagonal?deep:far;
      const {thigh,shin,paw}=shade?p.far:p.near;
      const x0=hind?-12:8;
      let rootX=x0+((hind?key.hipX:key.shoulderX)-x0)*reach;
      let rootY=-22+((hind?key.hipY:key.shoulderY)+22)*motion;
      let kneeX=x0+((hind?key.kneeX:key.elbowX)-x0)*reach+(hind?-2:2);
      let kneeY=-14+((hind?key.kneeY:key.elbowY)+14)*reach+depth*.34;
      let hockX=-17+(key.hockX+16)*reach,hockY=-9+(key.hockY+9)*reach+depth*.64;
      const place=pawLane(view,hind,far,foot);
      const x=offset+(view.x<0?-place.x:place.x);
      const y=depth+place.y-round(lift*(diagonal?(deep?.55:.8):portrait?.67:1));
      if(portrait){
        const axis=diagonal?.76:0;
        rootX=rootX*axis+lane*(diagonal?4:6)+sway;
        rootY+=diagonal?(deep?-2:2):deep?-5:1;
        kneeX=kneeX*axis+lane*(diagonal?4:7)+offset*.22+sway*.5;
        kneeY=.48*rootY+.52*(y-5)-lift*.16;
        hockX=hockX*axis+lane*(diagonal?4:7)+offset*.35;
        hockY=.33*rootY+.67*(y-5);
      }
      const ankleX=x-(portrait?(diagonal?1:0):2),ankleY=y-5;
      // Close the fur at the bends, especially when the paws overlap.
      ctx.beginPath();
      ctx.moveTo(rootX,rootY);
      ctx.lineTo(kneeX,kneeY);
      if(hind)ctx.lineTo(hockX,hockY);
      ctx.lineTo(ankleX,ankleY);
      ctx.lineTo(x+1,y-5);
      ctx.strokeStyle=shade?'#462018':'#551e0c';
      ctx.lineWidth=10;
      ctx.lineCap='round';ctx.lineJoin='round';ctx.stroke();
      if(hind){
        link(shin,hockX,hockY,ankleX,ankleY,4,10);
        link(shin,kneeX,kneeY,hockX,hockY,5,11);
      }else link(shin,kneeX,kneeY,ankleX,ankleY,4,11);
      link(thigh,rootX,rootY,kneeX,kneeY,6,(hind?16:13)+(diagonal?1:0));
      ctx.save();
      ctx.translate(x,y);
      if(diagonal&&!far)ctx.scale(1.1,1.04);
      if(lift)ctx.rotate((hind?key.hindTurn:key.foreTurn)*weight*degree);
      ctx.beginPath();
      ctx.ellipse(0,-5,6,5,0,0,Math.PI*2);
      ctx.fillStyle=shade?'#462018':'#551e0c';
      ctx.fill();
      ctx.clip();
      if(portrait&&!diagonal&&!shade){
        if(lane>0)ctx.scale(-1,1);
        ctx.drawImage(back?portrait.hindpaw:portrait.forepaw,-6,-10,12,10);
      }else ctx.drawImage(paw,-6,-9);
      ctx.restore();
    }
    const rump=(nearPose.hipY+22)*motion,chest=(nearPose.shoulderY+22)*motion;
    const headX=round(nearPose.headX*motion),headY=round(nearPose.headY*motion);
    if(portrait){
      const q=portrait;
      // A low, forward shoulder at contact and a high, trailing hip.
      // The chest occludes both rear legs from the front, but only
      // the far pair when the spine is seen on the diagonal.
      if(diagonal){leg(true,true);leg(false,true)}
      else {leg(!back,true);leg(!back,false)}
      if(diagonal&&!back){
        ctx.save();
        ctx.translate(-16+sway,-29+round(rump));
        ctx.rotate(nearPose.tail*motion*degree);
        ctx.drawImage(p.tail,-11,-20,22,24);
        ctx.restore();
      }
      ctx.save();
      ctx.translate(sway,-24+round((rump+chest)/2));
      if(diagonal){
        // A thick wedge of curls bridges the shoulder and hip. Keep
        // the dark underside of the ribcage behind the leading paw.
        ctx.rotate((back?-.28:.22)+(chest-rump)*.04);
        ctx.drawImage(q.barrel,-19,-13,38,25);
        ctx.drawImage(q.flank,-19,-14,41,26);
      }else if(back)ctx.drawImage(q.rump,-14,-8);
      else ctx.drawImage(q.chest,-17,-7);
      ctx.restore();
      if(diagonal){
        if(back){
          ctx.drawImage(q.barrel,-2+sway,-36+round(chest),22,23);
          leg(false,false);
          ctx.drawImage(q.haunch,-22+sway,-34+round(rump),22,22);
          leg(true,false);
        }else{
          leg(true,false);
          leg(false,false);
        }
      }else {leg(back,true);leg(back,false)}
      if(back){
        ctx.save();
        ctx.translate((diagonal?-13:-2)+sway,-23+round(rump));
        ctx.rotate(nearPose.tail*motion*degree*1.4);
        ctx.drawImage(q.tail,-9,-12,diagonal?19:16,diagonal?19:17);
        ctx.restore();
      }
      const neckX=diagonal?(back?8:9)+headX:sway;
      ctx.save();
      ctx.translate(neckX,round(.5*(chest+headY)));
      if(back){
        if(diagonal)ctx.rotate(.23);
        ctx.drawImage(q.collar,-12,diagonal?-30:-32,diagonal?22:24,10);
      }else if(diagonal)ctx.drawImage(q.turnBib,-2,-30);
      else ctx.drawImage(q.bib,-13,-30);
      ctx.restore();
    }else{
      leg(true,true);leg(false,true);
      ctx.save();
      ctx.translate(-18,round(-27+rump));
      ctx.rotate(nearPose.tail*motion*degree);
      ctx.drawImage(p.tail,-12,-22);
      ctx.restore();
      ctx.save();
      ctx.translate(0,round(-22+(rump+chest)/2));
      ctx.rotate(atan2(chest-rump,nearPose.shoulderX-nearPose.hipX));
      ctx.drawImage(p.back,-22,-14);
      ctx.restore();
      leg(true,false);leg(false,false);
      ctx.drawImage(p.scarf,7+headX,-29+round(chest*.55+headY*.45));
    }
    // The profile nods around its collar, the two depth drawings
    // rock over the supporting shoulder.
    const cx=view.x?(diagonal?13:18)+headX:sway;
    const cy=(back?(diagonal?-40:-43):view.x?-39:-41)+headY;
    ctx.save();
    ctx.translate(cx,cy);
    ctx.rotate(degree*(view.x?nearPose.nod*motion:sway));
    WalkHead.dog(ctx,view,degree*nearPose.ear*motion);
    ctx.restore();
  }
  const restingPaws=[0,1].map(()=>({x:0,y:0,reach:0,lift:0}));
  window.paintPoodle=function paintPoodle(ctx,x,y,{pose='stand',dir='right',t=0,duck=false,mallard=false,stride,poised,gait,feet,calm,settle,heading}={}) {
    const cel=poised&&pose==='stand'&&!duck&&dir!=='up'&&dir!=='down'
      ?frames.move?.[1]:select(pose,dir,Math.max(0,t),duck,stride);
    if(!cel)return;
    ctx.save();
    ctx.translate(x,y);
    const trial=gait===4&&!duck;
    const view=trial&&Footwork.view(heading,dir);
    const walking=trial&&pose==='walk'&&feet;
    // Hold the last travel angle until he turns or sits.
    const waiting=trial&&poised&&pose==='stand';
    if((walking||waiting)?view.x<0:dir==='left')ctx.scale(-1,1);
    if(walking)beachTrot(ctx,view,stride??.25,feet,calm,settle);
    else if(waiting)beachTrot(ctx,view,.25,restingPaws,true,0);
    else if(pose==='walk'&&gait>1&&feet)planted(ctx,dir,duck,mallard,stride,Math.min(gait,3),feet,calm,settle);
    else if(pose==='walk')trot(ctx,cel,dir,t,duck,mallard,stride);
    else draw(ctx,cel,mallard&&duck);
    ctx.restore();
  };
  window.paintPoodle.lane=pawLane;
  window.paintPoodle.bob=(stride,gait,calm)=>{
    const ticks=4*gait;
    return bounce(Math.round(stride*ticks)*2*Math.PI/ticks,calm);
  };
})();
