/* Cedar FM · The hiker. Paint the contours from the moving joints.
   The shoulder belongs to the shirt, the elbow to the bare arm, and
   the two trouser legs share one seat. Light comes from above. */
window.BeachFigure=(()=>{
 'use strict'
 const {abs,min,max,sin,cos,atan2,hypot,PI}=Math
 const flesh={ink:'#421f22',deep:'#a0432b',low:'#d16c40',mid:'#f69d5e',light:'#ffb978',rim:'#ffdc99'}
 const shade={ink:'#341b22',deep:'#77302a',low:'#ac5134',mid:'#d57849',light:'#ee9458',rim:'#ffc279'}
 const navy={ink:'#171427',deep:'#222038',low:'#30304c',mid:'#404260',light:'#575a7a',rim:'#8286a0'}
 const olive={ink:'#201924',deep:'#282923',low:'#3c402a',mid:'#545a37',light:'#727649',rim:'#a4a16a'}
 const twill={ink:'#311e21',deep:'#503022',low:'#70472e',mid:'#94663f',light:'#b78750',rim:'#e5b86a'}
 const muted={ink:'#2d1b20',deep:'#412420',low:'#553424',mid:'#71492d',light:'#875a36',rim:'#b77b48'}
 // Worn indigo and canvas, sampled against the standing outfit. Keep
 // the high contrast at overlaps and on the collar, away from folds.
 const indigo={ink:'#191626',deep:'#242338',low:'#2f2e44',mid:'#3c3c55',light:'#474861',rim:'#686680'}
 const canvas={ink:'#301e20',deep:'#4d3325',low:'#67442d',mid:'#845937',light:'#996b40',rim:'#c69057'}
 function draw(g,o,view,p,legs,weight,exposure){
  const {paint,line,shape,along}=CelInk(g)
  const stroll=o.gait===5
  const coat=!!o.jacket,c=coat?olive:stroll?indigo:navy
  const z=view.y,profile=!z,depth=!view.x,back=z<0
  const [neck,collar]=p,belt=(p[16]+p[20])*.5,waist=(p[15]+p[19])*.5
  const motion=weight*(o.calm?0:1)
  const phase=(o.stride||0)*2*PI
  const yaw=motion*cos(exposure*2*PI+.2)*(stroll?.45:1)
  const hipSide=profile?0:back?1:-1
  const side=depth?0:profile?1:.68
  // Soft fingers hanging off a narrower wrist. Roll the thumb towards
  // the viewer in the front views and tuck it behind the hand on return.
  function hand(i,t,reach,tilt){
   const edge=(i?1:-1)*z
   const inside=depth?-edge:1
   g.save()
   g.scale(inside,1)
   g.rotate(tilt*inside)
   const stretch=profile?1.18+max(-.16,tilt*.4):depth?1.04+reach*.15:1.16
   g.scale(depth?.92:.96,stretch)
   const thumb=!back&&(!i||depth)
   // The fingers relax as the hand passes the pocket. Curl the tips
   // at the front of the arc without drawing a break at the wrist.
   const turn=min(1.6,max(0,tilt*4))
   paint(t.mid,-4,-4,[-4,-1,-5.2,1,-5.2,3],
    [-5.4,7,-4,8.6,-2.7,8],[-1.8,10,-.4,9.1],[1,10,2,8.4],
    [4,9,4.6,6],[5,1,4.1,-4])
   paint(t.low,-4,-3,[-4,0,-6,3,-4.3,6],-3.4,7,-1.8,8,1,9,3,7,
    4.5,4,2,5,[-2,4,-2,-1])
   paint(t.light,-.5,-4,3.2,-3,4.2,.8,1,3,[-3,3,-.5,-4])
   line(t.ink,1.55,-4.2,-4,[-4.1,-1,-5.4,.7,-5.4,3],
    [-5.4,6.6,-4.5,8.4,-2.8,8-turn],[-1.8,10-turn,-.4,9.3-turn],
    [1,10-turn,2.1,8.9-turn],[4,9-turn,4.7,6-turn],4.6,2)
   line(t.deep,1,-3,4.7,-2.7,7.8-turn)
   line(t.deep,1.05,-.8,5.7,-.4,8.4-turn)
   line(t.deep,.95,2,5.8,2.1,8-turn)
   if(thumb){
    paint(t.light,2,-3.1,4.1,-2.6,[7.3,.3,6.8,4.4],5,5,[3.4,3.6,2,1])
    line(t.ink,1.45,4,-4,[4,-2,7.4,-.5,6.8,3.4],[6.7,5.6,5,5,4.6,3])
    line(t.low,1.15,2.3,0,3.4,1.3,4,3.1)
    line(t.rim,1.35,4.4,-.6,5.5,1.2)
   }else{
    line(t.ink,1.5,4,-4,4.7,2.7)
    line(t.rim,1.25,3,-2,3.9,1.6)
   }
   g.restore()
  }
  function arm(i,behind=false){
   const j=i?9:3,[x,y,u,v,h,k]=p.slice(j,j+6)
   const front=cos(phase+PI*i-.22)
   const far=!depth&&!!i
   const close=-front*z*motion*(stroll?.7:1)
   const t=far?shade:flesh
   const start=atan2(x-u,v-y),end=atan2(u-h,k-v)
   const angle=end-start,bend=sin(angle)
   const l=hypot(u-x,v-y),r=hypot(h-u,k-v)
   // The forward hand disappears behind the waist in the rear view.
   // Exchange layers while the hand is just outside the silhouette.
   const away=depth&&back&&close<0
   if(away===behind)forearm()
   if(behind)return
   function forearm(){
    const m=min(1.1,.97+.08*close)
    g.save();g.translate(u,v);g.rotate(end)
    g.scale(m,1)
    // One outside curve from the triceps past the point of the elbow
    // to the wrist. A shallow notch on the inside marks the bend.
    const ox=-bend*12,oy=-cos(angle)*12,w=-5.6+min(0,bend)*1.8
    shape(t.mid,t.ink,1.65,ox-6,oy,
     [w,-4,w-1.3,-1,w,3],[-5.7,r*.42,-4.1,r*.76,-4.1,r-2],
     4.1,r-2,[4.2,r*.67,6.5,7,5.6,3],[5.1,0,5.2,-1],ox+6,oy)
    paint(t.low,ox-5.6,oy,w+.1,-2,[w-1,2,-5.2,6],-3.8,r-2,-1,r-3,
     [-2.5,r*.7,-3.2,7],-1,4,-3,2,[-3.3,-1,1,-3],ox+3,oy)
    paint(t.deep,ox-5.4,oy,ox+5,oy,5,-3,[1,-5,-3.6,-2],w+.5,-1)
    paint(t.light,-.4,0,2.3,-2,4.2,.3,[6.1,6,3.3,r-4],1,r-5,[3,7,-.4,4])
    line(t.rim,1.35,4.3,3.4,[5,6.3,3.8,9])
    line(t.low,1.1,4.5,.6,2.3,1.7)
    line(t.light,1.25,w+.6,.3,w+.6,2.1)
    const tilt=.59*end+(stroll?.085:.17)*motion*sin(phase+PI*i-.72)
    g.translate(0,r)
    hand(i,t,close,tilt-end)
    // Bury the wrist join in the continuous light and shadow.
    paint(t.mid,-3.2,-6.8,3.3,-7,3.4,-1,[-.8,-2,-3.4,-1])
    line(t.light,1.75,2.3,-6,2.5,-2)
    g.restore()
   }
   // A sleeve cap follows the shoulder. Its rolled hem rides up when
   // the upper arm swings, leaving room for the elbow underneath.
   g.save();g.translate(x,y);g.rotate(start)
   const outside=!profile?(i?1:-1)*z:1
   if(profile&&far)g.translate(-3*min(1,max(0,-4*sin(start))),0)
   g.scale(outside*(far?.92:1),1)
   const e=(coat?.84:.63)*l-.65*abs(bend)
   const fold=sin(start)*outside*3
   const base=far?c.low:c.mid,light=far?c.mid:c.light
   shape(base,c.ink,1.7,-8,1,[-7.8,-7,-3,-9,1,-9.1],[7.1,-8.8,9.6,-3,9,3],
    [9,e-5,10.3,e-.5],[4,e+1.4,-2,e-1.7,-9,e+.5],[-8.4,e-4,-9,5,-8,1])
   paint(c.deep,-7.2,-2,[-8.7,1,-7.8,8,-8.2,e-.5],1,e-.6,
    [-4,e-6,-2+fold,6],-4.6,7,[-5,-3,-1,-7.6])
   paint(light,-4,-4,[-1,-10,6,-8.5,7,-2],4.5,-3,[7,1,6,6],4.5,5.7,3,9,2,5,
    [3,1,.5,0],-.3,-3)
   paint(c.low,-4,e-3,[2,e-4,6,e-9-fold],2,e-4,7,e-6,8,e-3,-2,e-2)
   line(c.ink,1,-8.4,e-2,[-2,e-4.1,6,e-.9,9,e-2])
   if(!far){
    line(c.rim,1.25,-2.2,-7.1,[3,-8.3,5.2,-5.3])
    line(c.light,1.1,7.8,1,7.8,5)
    line(c.rim,.9,3,e-1.7,7,e-1.4)
   }
   if(profile&&!far){
    // Carry the lit shoulder into the top of the sleeve.
    paint(base,-5,-7,[-3,-10,4,-9,6,-5],1,-6,0,-4,-1,-6)
    line(c.rim,1.2,-3,-7,[1,-8,4,-6])
    line(c.low,1.15,-5,-4,[-2,-1,-4,4])
   }
   if(!profile&&!far){
    // Bridge the top of the sleeve to the collar in shoulder space.
    // The arm can rotate underneath without a ring around the joint.
    const sx=neck-side*2+outside*6.5-x,sy=collar+1-y
    const a=(sx*cos(start)+sy*sin(start))*outside,b=-sx*sin(start)+sy*cos(start)
    paint(base,a,b,[(a-1)*.5,b+.2,2,-9.3,6,-5],5,0,-4,1,-6,7,-9,9,a-2,b+7)
    line(c.ink,1.65,a,b,[(a-1)*.5,b+.2,2,-9.3,6,-5])
    paint(c.light,a,b+1,[1,-8,5,-4],2,-3.8,4,.2,[0,-2,-3,2],-3,-1,a+1,b+5)
    line(c.rim,1.15,a*.25,-6.8,[2,-7,4,-5])
    line(c.low,1.45,-4,-3,[-6,3,-7,8])
    line(c.deep,1.2,-7,5,[-7,11,-8,e-1])
   }
   if(coat){
    shape(base,c.ink,1.6,-9,e-4,[-7,e-6,8,e-5,10,e-4],11,e+2,
     [7,e+4,0,e+1,-9.5,e+3],-10,e-1)
    paint(c.deep,-9,e-3,-3,e-4,-5,e+1,-9,e+2)
    line(light,2,-4,e-3,[4,e-4,8,e-2])
    line(c.rim,1,3,e-3,6,e-3)
   }
   g.restore()
  }
  // Keep the silhouette from the neck through both hips continuous
  // before laying in the sleeve. The rib cage leads the hem on turns.
  function shirt(){
   const x=neck-1.6*side,y=collar
   // Stroll holds the shirt with the shoulders. The shorts and legs
   // travel underneath it without tugging on the hem between cels.
   const hip=stroll?neck-side*(2.5+.95*motion):waist
   const hem=(stroll?collar+55:belt)-(coat?1.8:4.6)
   const half=(profile?15.5:depth?18.5:17.5)+(coat?1:0)
   const l=hip-half,r=hip+half
   const flare=p[23],a=hem+flare*.78-z*side,b=hem-flare*.58+z*side
   const left=p[back?10:4],right=p[back?4:10]
   const roll=stroll?Math.round((left-right)*.64)*.5:(left-right)*.32
   const rib=x+side*(back?1:-1)+yaw*side*1.3
   const L=rib-half,R=rib+half
   const turn=side*(back?-1:1)
   const front=x+turn*10.7-3*yaw*(back?-1:1)*(1-side*.9)
   const waistLine=hip+turn*10+2.4*yaw*z
   shape(c.mid,c.ink,1.9,x-6,y-2,
    [x-11,y+1,L+1,y+2+roll,L,y+10+roll],
    [L-2,y+21,l+3,hem-18,l,hem-10],l+1,a-8,
    [l-2,a-5,l,a-1], [l+5,a+3,hip-3,hem+1,hip+1,hem+2],
    [r-4,b+1,r+1,b,r,b-3],r-1,b-9,r+.3,b-10,
    [r-3,hem-22,R+2,y+27,R-.2,y+15],
    [R,y+4-roll,x+13,y+2,x+6,y-2])
   // Plane of the ribs in shade. The long fold begins under the arm
   // and dies out before it reaches the top of the pocket.
   const under=l+(profile?12:back?5:9)-yaw*1.8
   paint(c.low,L+2,y+6,[L-1,y+17,l+4,hem-17,l+.6,a-10],l+2,a-8,l+.4,a-3,
    [l+5,a+1,hip-3,hem+.4],hip+8,hem-1,l+8,a-5,
    [l+9,a-10,hip+5,hem-9],under,a-15,
    [under+3,y+31,L+5,y+16,L+11,y+11])
   paint(c.deep,L+2,y+8,[L+1,y+21,l+6,a-18,l+2,a-11],l+7,a-14,
    [l+4,a-10,l+2,a-9],l+8,a-10,[under-4,a-18,under+1,y+30],L+6,y+21,L+10,y+9)
   paint(c.low,R-2,y+8,R-4,y+18,[r-8,b-21,r-5,b-15],r-10,b-11,
    r-4,b-12,[r-7,b-6,r-14,b-5],r-2,b-5,r-2,b-10,r-.7,b-10,[R-2,y+25,R,y+16])
   // Shallow creases fan out where the opposite shoulder pulls the
   // fabric. Keep the high light on the sky-facing side of the chest.
   const beam=back?rib+3:front+1
   paint(c.light,x-10,y+3,[x-2,y+2,x+5,y+3],R-3,y+7-roll,
    [R-2,y+14,beam+2,y+18],beam-6,y+18,beam-2,y+15,
    [x,y+16+roll*.6,x-8,y+12],x-2,y+12)
   paint(c.light,R-4,y+12,[R+1,y+15,R-3,y+25],r-6,b-20,
    [r-5,b-24,R-8,y+19])
   paint(c.low,hip-6,hem-17+flare,[hip+3,hem-14,r-6,b-19],hip,hem-13)
   paint(c.light,hip-4,hem-10,[hip+4,hem-9,r-6,b-14],r-10,b-10,r-6,b-10,
    [r-12,b-7,hip-1,hem-7])
   line(c.deep,1.3,l+1,a-4,[l+9,a-1,hip+7,hem-1,r-2,b-4])
   line(c.light,1.1,hip-1,hem-.6,[r-9,b-.6,r-4,b-2])
   line(c.low,1.3,l+5,a-8,hip-4,hem-5,hip+5,hem-6)
   line(c.rim,1.05,R-1.2,y+13,R-1.2,y+17)
   // Turn the side seam around the torso with the swinging shoulder.
   if(!depth&&!stroll){
    const s=hipSide,top=rib+s*(profile?2:10)-yaw*2,bot=hip+s*(profile?1:11)+yaw*2
    line(c.deep,1,top,y+23,[bot-s*3,hem-14,bot,hem-4])
    line(c.light,1,bot-1,hem-16,bot-1,hem-9)
   }
   if(back&&!stroll){
    line(c.low,1.5,L+5,y+9+roll,[x-1,y+17,R-3,y+9-roll])
    paint(c.low,x-1,y+13,x+2,y+13,hip+1,hem-21,hip,hem-26,x-3,y+19)
    line(c.light,1.5,x-4,y+17,[hip-1,hem-25,hip-4,hem-18])
   }
   // Fabric pulls diagonally toward the lifted shoulder, slackening
   // against the ribs as the arm swings through.
   if(!stroll){
    const seam=hip+4*yaw
    paint(c.low,seam-8,hem-21+3*yaw,[hip-2,hem-17,seam+6,hem-20-4*yaw],
     seam+1,hem-16-2*yaw,hip-4,hem-17)
    line(c.light,1.25,seam-7,hem-20+3*yaw,seam-3,hem-19+yaw)
   }
   if(!stroll&&!coat&&!back&&!profile){
    // Small embroidered cedar on the left breast follows the twist.
    const mark=front+(depth?7:view.x<0?-7:2)-yaw,yy=y+17+roll*.55
    g.save();g.translate(mark,yy)
    if(!depth)g.scale(.77,1)
    paint('#203339',-3,3,0,-3.8,3.2,3,.6,3,.5,4,-.6,4,-.6,3)
    paint('#9cbdb1',-2,0,0,-3.5,2,0,1,0,2.8,2.4,-2.8,2.4,-1,0)
    line('#fed384',1.1,0,-2.5,0,-1)
    g.restore()
   }
   if(coat&&!back){
    shape(navy.low,c.ink,1.35,front-4,y+4,front+5,y+3,waistLine+3,b,waistLine-5,hem+1)
    line('#dba254',1.3,front-5,y+9,[waistLine-7,hem-13,waistLine-6,b-3])
    const pocketX=profile?hip-6:front-11
    for(const px of depth?[hip-11,hip+11]:[pocketX]){
     const h=hem-18
     shape(c.low,c.deep,1.35,px-5,h,px+5,h-1,px+5,h+9,[px+1,h+13,px-5,h+10])
     paint(c.mid,px-4,h+1,px+4,h,px+4,h+8,px+1,h+10,px-3,h+9)
     line(c.deep,1.6,px-4,h+3,px,h+4,px+5,h+2)
     line(c.light,1.4,px-4,h,px+3,h-.5)
     line('#f3c365',1.8,px,h+2,px+.6,h+2)
    }
    for(let j=0;j<4;j++){
     const u=j/4,dx=front+6+(waistLine-front)*u
     line('#e8b747',1.4,dx,y+12+j*10,dx+.3,y+12+j*10)
    }
   }
   // A doubled rib collar sits around the neck. Only the neck is
   // covered by the head, leaving the sloped joins to the sleeves.
   const n=neck-2*side
   const drop=back?2:4
   shape(c.low,c.ink,1.4,n-10,y+1,[n-9,y+drop+4,n+6,y+drop+5,n+9,y+2],n+6,y-3,n-6,y-3)
   line(c.rim,1,n-6,y+drop+1,[n-1,y+drop+4,n+5,y+drop+1])
   shape(flesh.low,flesh.ink,1.5,n-6.4,y-10,n+5.8,y-10,n+6.7,y+1,
    [n+4,y+drop+1,n-4,y+drop+1,n-7,y+.5])
   paint(flesh.deep,n-5.7,y-8,n+5.3,y-8,n+5,y+1,[n-3,y-2,n-5.5,y+.5])
   if(!back)line(flesh.light,1.5,n-3,y+drop-1,[n,y+drop,n+4,y+drop-1.5])
  }
  function hood(){
   const h=collar+p[24]*.48,x=neck-(back?1:5)*side
   const tan='#a65723',gold='#e6942c',sun='#ffca57'
   g.save();g.translate(x,h)
   if(profile){
    shape(gold,'#3e2623',1.7,7,0,[-3,-7,-14,-3,-16,1],[-19,5,-19,9,-17,14],
     [-15,9,-8,5,-4,5],3,6)
    paint(tan,-16,9,[-13,4,-5,3],-1,5,[-12,6,-17,12])
    line(sun,2,-15,2,[-8,-3,1,1])
    line('#ffe58c',1.3,-13,4,-10,2)
    shape(gold,'#472929',1.4,6,1,12,4,13,13,8,9)
   }else if(back){
    shape(gold,'#3e2623',1.85,-15,-3,[-9,-8,8,-5,13,-2],15,3,[13,13,1,17],
     [-6,18,-18,11,-17,4])
    paint(tan,-16,4,[-12,10,-5,10],2,12,12,6,[9,13,2,16],[-5,16,-15,11,-16,4])
    paint(sun,-14,-2,[-2,3,12,0],8,5,[1,10,-8,5],-13,6)
    line('#fff091',1.3,-12,.3,[-1,4,8,2])
    line(tan,1.2,-8,6,[-1,10,5,8])
   }else{
    for(const s of [-1,1]){
     g.save();g.scale(s,1)
     shape(gold,'#402324',1.5,5,-3,[15,-6,17,1],13,4,[9,5,6,11],3,5)
     paint(tan,5,1,11,0,7,4,6,9,4,6)
     line(sun,1.8,13,.5,[10,1,7,6])
     line(c.ink,1.4,7,7,7.5,16)
     line('#dbab57',1.55,7.5,14,7.5,16)
     g.restore()
    }
   }
   g.restore()
  }
  function foot(q){
   const {ax,ay,kx,ky,far,i,shin,angle,scale,f}=q
   const l=hypot(ax-kx,ay-ky)
   g.save();g.translate(ax,ay)
   g.scale(scale,scale)
   if(o.boots){
    // The leather tile is drawn at 7/8 size. Sample inside this
    // transform so a single bright lace cannot blink off as it turns.
    if(stroll)g.imageSmoothingEnabled=true
    if(profile){
     g.rotate(angle)
     Boots.step(g,true,false,far,shin-angle,angle,l/scale)
    }else if(!depth)Boots.oblique(g,back,far,shin,angle,l/scale)
    else{
     const flip=(i?1:-1)*z
     g.scale(flip,1)
     Boots.step(g,false,back,far,shin*flip,f.pitch,l/scale)
    }
   }else{
    const t=far?shade:flesh
    // Leave the ankle open. The instep joins the shin and the sole
    // curls into view as a departing foot pushes off the toes.
    const flip=depth?(i?1:-1)*z:1
    g.rotate(angle);g.scale(flip,1)
    if(depth){
     const pitch=back?f.pitch:-f.pitch
     g.scale(1,1+min(0,pitch)*.18)
     if(back){
      // Looking into the path, the heel hides the toes until it
      // lifts. Roll the underside toward us over the ball of the foot.
      const top=1-13*max(0,pitch)
      const outline=[-5.9,-3,[-7,3,-6.8,6],[-5,9,0,8],[7,9,7,5],[7,1,5.8,-3]]
      paint(t.mid,...outline)
      line(t.ink,1.6,...outline)
      paint(t.low,-6,1,[-6,7,-1,7],4,6,1,4,[-3,5,-4,1])
      line(t.light,1.5,4,1,4,4)
      if(pitch>.02){
       shape(t.low,t.ink,1.3,-6,5,[-4,top+5,-6,top+3],[-6,top-2,5,top-2,5,top+3],
        [4,top+6,7,4,6,6],[4,9,-5,9,-6,5])
       paint(t.mid,-4,top+1,[1,top-1,4,top+2],1,top+5,-3,top+4)
       line(t.deep,1.1,-4,5,[0,3,4,4])
       for(let j=-2;j<5;j+=3)line(t.deep,1,j,5,j+.3,7)
      }
     }else{
      const tip=5-6*max(0,pitch)
      const outline=[-6,-3,[-6,1,-9,3,-8,6],[-8,9,-4,8.3],[-2,9,1,8.3],
       [3,9,5,8],[9,8,9,5],[9,3,6,1,6,-3]]
      paint(t.mid,...outline)
      paint(t.low,-6,0,-7.6,5,-6,8,[0,6,3,8],6,6,[-4,6,-6,0])
      paint(t.light,-3,-2,4,-2,6,3,[1,1,-4,3])
      for(let j=0;j<4;j++){
       const x=-4+3.4*j
       line(t.deep,1.05,x,tip,x+.4,7.8)
       line(t.rim,1,x-2,tip,x-1.6,tip-.3)
      }
      line(t.ink,1.6,...outline)
     }
     g.restore()
     return
    }
    const u=profile?(coat?18:19):15
    const h=profile?(coat?9:8):9
    const toe=back&&!profile?4:h
    const heel=-8
    const reach=back?max(0,f.pitch):0
    const outline=[-6,-3,[-6,1,heel,2,heel,h-3],[heel,h-1,-5,h-.9],3,h-.8,
     [u-1,toe-.35,u+1.1,toe-1,u+1,toe-2.8],[u+1,toe-4.8,u-2,toe-5],[7,1,6,-3]]
    paint(t.mid,...outline)
    paint(t.low,heel+1,3,-5,h-1,5,h-1,u-5,toe-1,2,h-3,-5,2)
    paint(t.light,-2,-1,4,-2,7,1,[3,5,-1,4])
    if(!back){
     line(t.rim,1.4,3,.5,u-2,toe-4)
     for(let j=0;j<3;j++)line(t.deep,1,u-j*3,toe-3,u-j*3-.4,toe-1)
    }else if(reach>0){
     paint(t.low,-6,h-3,[-5,h-8-8*reach,3,h-9-7*reach],6,h-5,5,h-2)
     line(t.deep,1.3,-5,h-3,[-4,h-8-7*reach,3,h-9-6*reach])
    }
    line(t.ink,1.6,...outline)
   }
   g.restore()
  }
  function leg(q){
   const {hx,hy,kx,ky,ax,ay,far}=q
   const t=far?shade:flesh
   // Ink the connected contour before the shorts. The calf rounds out
   // on the trailing side and tapers into the top of the sock.
   const bones=[hx,hy,kx,ky,ax,ay]
   line(t.ink,14.9,...bones)
   line(t.mid,11.8,...bones)
   let l=along(hx,hy,kx,ky)
   paint(t.low,-5.9,l-12,5.8,l-12,5.9,l-2,[0,l-5,-2,l+2],-5.6,l)
   line(t.light,1.45,4.8,l-7,5.3,l-.5)
   g.restore()
   l=along(kx,ky,ax,ay)
   const b=min(11,l*.4),bend=abs(kx-ax)/l
   paint(t.mid,-6,-2,[-6,3,-8,b-3,-7.6,b+1],-4,l-1,5,l,6,2,4,-2)
   paint(t.low,-6,-2,[-6,3,-8,b-2,-7,b+2],-4,l-1,0,l-4,
    [-4,b+3,-4,b],-1,4,[-5,3,-2,-2])
   line(t.ink,1.5,-6.4,-.8,[-6,3,-8.4,b-2,-7.6,b+1],-5,l-2)
   paint(t.light,1,4,[2,2,5,2],4,l*.75,0,l*.57,[2,b,1,4])
   line(t.rim,1.2,4.7,4,4.2,b+1)
   line(t.low,1.2,-.1,1,[1,2,4,1])
   line(t.light,1.7,.5,-1.3,3,-1.3-bend)
   g.restore()
   foot(q)
  }
  function shorts(q){
   const {hx,hy,kx,ky,far,i,f}=q
   const swatch=far?muted:stroll?canvas:twill
   const l=hypot(kx-hx,ky-hy)
   const left=(i?1:-1)*z
   const turn=atan2(hx-kx,ky-hy)*.88
   const h=min(22,max(12,l*.735))
   const center=h*.5
   const s=depth?left:1
   g.save();g.translate(hx,hy);g.rotate(turn);g.scale(s,1)
   const {mid,light,low,ink,deep,rim}=swatch
   const out=depth?9.8:11.1,up=3.6*f.lift*side
   const pull=sin(turn)*s
   shape(mid,ink,1.7,-9-5*pull,-7,[0,-10,out-2-4*pull,-7],out,1,
    [out+1.5,h-6,out-.4,h-4-up],out+.1,h-up,
    [2,h+2,-8,h+2,-10.4,h-1],-10,h-5,[-12,center-2,-10,3])
   paint(low,-9,-3,[-5,4,-3,7],-4,h-9,2,h-6,-4,h-6,
    [-3,h-4,3,h-1],[-6,h,-9,h-1.3],-9,h-6,-10,center)
   paint(deep,-9.4,-1,-8,3,-9,h-7,-6,h-3,-9,h-4,-10,h-11)
   paint(light,1,0,8,-2,9,h-6-up,6,h-7,3,h-10,5,h-8,5,7)
   line(low,1.3,1,h-6,8,h-9-up)
   line(deep,1.25,-9,h-4,[-4,h-.8,1,h-.9,out-1,h-3.4-up])
   line(light,1.2,-2,h-.7,6,h-1.7)
   if(stroll&&!far&&(!depth||back)){
    // One patch pocket. Keep its flap attached to the seat as the
    // knee bends, with a quiet seam in place of a flashing fastener.
    const x=depth?0:hipSide*3
    paint(low,x-5,2,x+4,1,x+4,8,x,10,x-5,8)
    line(light,1.3,x-5,2,x+4,1)
    line(deep,1.15,x-5,3,x,4,x+4,2.5)
   }else if(!far&&(!depth||back)&&h>12){
    const x=depth?1:hipSide*3
    const k=min(8,h*.4)
    paint(low,x-6,1,x+4,0,x+5,k+3,x+1,k+6,x-5,k+5)
    shape(mid,deep,1.1,x-5.4,.5,x+4,.5,x+4,k+3,x,k+4,x-5,k+3)
    line(deep,1.4,x-5,4,x,5,x+4,3)
    line(light,1.5,x-4,2,x+3,1.8)
    line(rim,1.15,x-.4,3.5,x+.3,3.5)
   }else if(!far)line(low,1.3,4,0,[4,5,9,8])
   g.restore()
  }
  if(!depth)arm(1)
  else if(back){arm(1,true);arm(0,true)}
  const bridge=profile?9:depth?16:13
  shape(twill.deep,twill.ink,1.4,waist-bridge,belt-7,waist+bridge,belt-7,
   waist+bridge,belt+5,[waist,belt+12,waist-bridge,belt+5])
  leg(legs[1]);shorts(legs[1])
  leg(legs[0]);shorts(legs[0])
  shirt()
  if(depth)arm(1)
  arm(0)
  if(depth){
   // Join the fly at the waist, above the opening between the cuffs.
   const s=back?-1:1
   line(twill.deep,1.45,waist+1.2*s,belt-1,waist+1.8*s,belt+6,waist-.3,belt+10)
  }
  if(coat)hood()
 }
 return {draw}
})()
