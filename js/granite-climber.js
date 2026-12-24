// A grip lives on the rock. Move the climber around it, using the same boots,
// hands, jacket, head and little passenger as the rest of the mountain.
window.GraniteClimber=(()=>{
 'use strict'
 const {abs,min,max,hypot,sin,cos,PI,floor}=Math
 const {clamp,ease,mix}=Climb
 // Each palm stays fixed for most of the reach. Use distance along the
 // crack rather than elapsed time so a reversal doesn't swap support hands.
 function move(x,phase){
  const u=x/12+phase,f=u-floor(u),s=clamp((f-.29)/.42)
  return [12*(ease(s)-f),sin(s*PI)]
 }
 function stance(a,p,o,x,y){
  const pull=p.kind==='pull',q=clamp(p.q),t=a.clock
  const speed=pull?0:clamp(abs(a.vx)/75)
  const step=p.x*p.side
  const [near,lift]=move(step,0),[far,rise]=move(step,.5)
  const take=pull?0:1-ease(q),swing=take*(1+sin(q*PI))
  // A short catch starts with the lip already near the waist. Fold at
  // the hips straight away instead of reaching down with a hanging pose.
  const press=max(pull?ease((q-.05)/.53):0,ease((36+y)/22))
  const stand=pull?ease((q-.57)/.43):0
  const high=sin(PI*press),dip=press*(1-stand)*(.38+.62*ease((23+y)/14))
  // Hang back under the weight of the pack. Pull with the nearer hand,
  // then fold over the lip and let the high knee take the weight.
  o.y=(-7+1.55*swing+.36*cos(PI*step/6)*speed+.42*sin(t*3.2)-.35*max(0,-y-40))*(1-press)
  o.lean=(-.07+.14*clamp((x-12)/5))*(1-press)+.47*dip
  o.hip=3.25*dip-.9*high
  o.hy=.9*dip+.6*high
  o.hx=-.5*(1-press)
  o.nod=-.34*(1-press)+.31*dip
  o.wide=.46*dip;o.turn=0
  const l=p.side>0?p.l:p.r,r=p.side>0?p.r:p.l
  const hand=u=>clamp(x+u,((l??p.x)-a.x)*p.side,((r??p.x)-a.x)*p.side)
  const release=pull?ease((q-.45)/.37):0
  const lip=y-o.y
  // At full extension the leading hand catches first. Bring the trailing
  // hand up beside it as the swing carries him in under the hold.
  const out=ease((x-14)/7)
  // Roll from fingertips onto the palm when pressing down over the edge.
  o.cx=mix(hand(near*speed+2.5*press)-7*out,-.4,stand)
  o.cy=mix(lip-.4-lift*speed*3+5*out,-9.6,stand)
  o.dx=mix(hand((3.7+far*speed)*(1-out)),5.4,release)
  o.dy=mix(lip-.6-rise*speed*3,-10,release)
  o.overhead=o.cy<-18
  // The toe brushes the face until it clears the rim. Once planted, lock
  // the sole to the shelf while the pelvis and the back boot follow.
  const over=pull?ease((lip+8)/7):0
  const toe=mix(clamp(x-6.4+far*speed,0,10),min(9,x+1.6),over)
  o.ax=mix(toe,3.4,ease((stand-.12)/.88))
  o.ay=mix(-4-1.7*swing-2*rise*speed,max(-6,lip)*(1-stand)-sin(over*PI)*.85,over)
  o.bx=mix(-1.8-3.2*swing+.65*near*speed,-3.4,press)
  o.by=mix(.4-2.3*lift*speed,1.2,press)*(1-stand)-2.5*sin(PI*stand)
 }
 function reach(a,p,o,x,y){
  const u=ease(p.q)
  o.nod=mix(o.nod,-.36,u)
  o.hx=mix(o.hx,-.9,u)
  o.lean=mix(o.lean,.06,u)
  o.y=mix(o.y,-5*clamp((-y-24)/18),u)
  const grip=y-o.y-.4
  // Reach towards the actual seam. A catch at full extension straightens
  // the arm, while a close brush past a ledge leaves the elbow bent.
  const k=min(1,22/max(1,hypot(x-2,grip+18)))
  o.dx=mix(o.dx,2+(x-2)*k,u)
  o.dy=mix(o.dy,-18+(grip+18)*k,u)
  const follow=ease((p.q-.27)/.73)
  o.cx=mix(o.cx,x*k,follow)
  o.cy=mix(o.cy,-18+(grip+18)*k,follow)
  o.overhead=o.cy<-18
  o.ax=mix(o.ax,5,follow)
  o.ay=mix(o.ay,-5,follow)
 }
 function brace(a,p,o,x){
  const load=ease(p.q),slide=clamp(a.vy/85)
  o.lean=-.1-.03*load
  o.nod=-.31+.24*slide
  o.hip=1.6*load;o.turn=0
  o.cx=x-.3;o.cy=-18-3*load
  o.dx=x-.4;o.dy=-29-3*slide
  o.ax=x-6;o.ay=-5-2*load
  o.bx=x-6;o.by=-.5-.6*slide
 }
 function draw(g,a,p){
  const rig=WindwardClimber
  if(!p||p.side!==a.face)return rig.paint(g,null,a,0)
  const o={...rig.now}
  const x=(p.x-a.x)*p.side,y=p.y-a.y
  if(p.kind==='reach')reach(a,p,o,x,y)
  else if(p.kind==='brace')brace(a,p,o,x)
  else stance(a,p,o,x,y)
  rig.paintPose(g,a,o)
 }
 return {draw}
})()
