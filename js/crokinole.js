/* NCA rules 3 and 6, https://nationalcrokinoleassociation.com/resources/
   Ring radii are measured to the middle of the painted lines. */
window.CrokinoleRules=(()=>{
  'use strict';
  const LINE=127, R=7.1, HOLE=7.7, HALF_INLAY=.72;
  const inner=LINE/3, epsilon=1e-9;

  // A flat disc can hang over the opening as long as wood supports its
  // center of mass. At the tipping point the chord of support is a diameter.
  const TIP=Math.sqrt(HOLE*HOLE-R*R);
  const DROP_TIME=.088, LIP_TIME=.035, HOP_TIME=.14;

  function glide(d,dt){
    const v=Math.hypot(d.vx,d.vy);
    if(v){
      const drag=Math.max(0,1-(210/v+.45)*dt);
      d.vx*=drag;d.vy*=drag;
      d.x+=d.vx*dt;d.y+=d.vy*dt
    }
    const r=Math.hypot(d.x,d.y);
    // A deflected disc has to land again before the lip can catch it.
    if(d.hop>0){
      d.hop=Math.max(0,d.hop-dt);
      if(d.hop)return
    }
    if(r>=TIP&&!d.dip)return;
    const inside=r<TIP;
    let tail=0; // Part of this step before entry or after exit.
    if(inside!==!!d.dip){
      // Intersect this step with the circle of support. Counting whole
      // frames here can make a faster shot bounce when a slower one skips.
      const speed2=d.vx*d.vx+d.vy*d.vy;
      if(speed2){
        const dot=d.x*d.vx+d.y*d.vy;
        const root=Math.sqrt(Math.max(0,dot*dot-speed2*(r*r-TIP*TIP)));
        const since=(dot+(inside?root:-root))/speed2;
        tail=Math.max(0,Math.min(dt,inside?dt-since:since))
      }
    }
    // A stopped disc that's lost its support still finishes falling.
    const time=(d.dip||0)+dt-tail;
    if(time>=DROP_TIME)return 'drop';
    if(inside){
      d.dip=time
    }else{
      d.dip=0;
      if(time<LIP_TIME)return; // Skimmed across without catching the wall.
      const x=d.x-d.vx*tail,y=d.y-d.vy*tail;
      const radius=Math.hypot(x,y);
      const nx=x/radius,ny=y/radius;
      const outward=d.vx*nx+d.vy*ny;
      if(outward<=0)return;
      // The far rim reverses the normal component. An off-axis shot
      // retains its tangent, sending the disc out at an angle.
      d.vx-=1.8*outward*nx;
      d.vy-=1.8*outward*ny;
      d.x=x+d.vx*tail;d.y=y+d.vy*tail;
      d.hop=HOP_TIME;
      return 'rim'
    }
  }

  function points(d){
    // The entire base must clear the ink to earn the higher score.
    const edge=Math.hypot(d.x,d.y)+R+HALF_INLAY+epsilon;
    return edge<inner?15:edge<2*inner?10:edge<LINE?5:0
  }
  function score(table){
    const total=[table.pupCenters*20,table.centers*20];
    for(const d of table.pieces)total[d.red]+=points(d);
    return total
  }
  // Save the score *entering* a round. Its result is always derived from
  // the settled discs, even after reopening the table or undoing a shot.
  const TARGET=100;
  const discCount=table=>table.round?8:6; // Pre-match saves used six per side.
  function turn(table){
    const n=discCount(table);
    if(table.shots>=n&&table.replies>=n)return 'done';
    // Alternate the hammer (last shot). The pup leads even rounds.
    const blue=table.shots>table.replies||
      (table.shots===table.replies&&table.round%2===0);
    return blue?'pup':'you'
  }
  function match(table){
    const round=table.round||1,board=score(table);
    const totals=table.bank?[...table.bank]:[0,0];
    const done=turn(table)==='done';
    const margin=done?Math.abs(board[1]-board[0]):0;
    const winner=margin?Number(board[1]>board[0]):null;
    if(margin)totals[winner]+=margin;
    return {round,board,done,margin,winner,totals,over:margin>0&&totals[winner]>=TARGET}
  }
  function newRound(table){
    const last=table&&match(table);
    const carry=last&&!last.over;
    return {
      round:carry?last.round+Number(last.done):1,
      bank:carry?last.totals:[0,0],
      pieces:[],line:0,angle:0,power:44,centers:0,shots:0,replies:0,pupCenters:0
    }
  }
  function strike(a,b){
    // The shooter starts marked. Only an actual disc impact extends its chain.
    if(a.hit||b.hit)a.hit=b.hit=true
  }
  function settle(table,pieces){
    // table.pieces is the pre-shot layout. The simulation keeps even discs
    // that fell into the hole (out=1) or went into the ditch (out=2).
    const opponent=d=>d.red!==table.flight.red;
    const mustHit=table.pieces.some(opponent);
    const valid=mustHit ? pieces.some(d=>d.hit&&opponent(d)) :
      pieces.some(d=>d.hit&&(d.out===1||(!d.out&&Math.hypot(d.x,d.y)<=inner+HALF_INLAY+R+epsilon)));

    table.pieces=[];
    for(const d of pieces){
      if(!valid&&d.hit)continue;
      if(d.out===1){
        if(d.red)table.centers++;
        else table.pupCenters++
      }else if(!d.out&&points(d)>0){
        table.pieces.push({x:d.x,y:d.y,red:d.red})
      }
    }
    return valid?null:mustHit?'contact':'center'
  }
  return {LINE,R,HOLE,HALF_INLAY,HOP_TIME,glide,points,score,strike,settle,TARGET,discCount,turn,match,newRound}
})();
