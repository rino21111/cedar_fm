// node --test tests/crokinole.cjs
const {test}=require('node:test')
const assert=require('node:assert/strict')
const {readFileSync}=require('node:fs')
const {join}=require('node:path')
const {runInNewContext}=require('node:vm')
const window={}
runInNewContext(readFileSync(join(__dirname,'../js/crokinole.js'),'utf8'),{window})
const {LINE,R,HALF_INLAY,points,score,strike,settle}=window.CrokinoleRules
const inner=LINE/3, lastTouch=inner+HALF_INLAY+R
const disc=(red,x,out)=>({x,y:0,red,out})
const shot=(red,x,out)=>({...disc(red,x,out),hit:true})
function finish(shooter,...rest){
  const table={centers:0,pupCenters:0,flight:{red:shooter.red},pieces:rest}
  const foul=settle(table,[...rest,shooter])
  return {foul,table,totals:Array.from(score(table))}
}

test('a tangent on the outside of the 15 line is legal for 10, even diagonally',()=>{
  for(const edge of [inner-R,inner,inner+R,lastTouch]){
    const d=shot(1,edge)
    d.x=edge*.6;d.y=edge*.8
    const {foul,totals}=finish(d)
    assert.equal(foul,null)
    assert.deepEqual(totals,[0,10])
  }
  assert.equal(finish(shot(1,lastTouch+.001)).foul,'center')
})

test('all scoring boundaries use the lower region on the ink',()=>{
  for(const [line,inside,touch] of [[inner,15,10],[inner*2,10,5],[LINE,5,0]]){
    const x=line-R-HALF_INLAY
    assert.equal(points(disc(1,x-.001)),inside)
    assert.equal(points(disc(1,x)),touch)
    assert.equal(points(disc(1,x+.001)),touch)
  }
})

for(const red of [1,0]){
  const side=red?'player':'pup',other=1-red
  test(side+' must finish in range, even after crossing the middle',()=>{
    for(const d of [shot(red,84),shot(red,-67),shot(red,140,2)]){
      const {foul,table}=finish(d)
      assert.equal(foul,'center')
      assert.equal(table.pieces.length,0)
    }
    assert.equal(finish(shot(red,22)).totals[red],15)
    assert.equal(finish(shot(red,0,1)).totals[red],20)
  })
  test(side+' can qualify through a chain, including a caromed 20',()=>{
    for(const end of [disc(red,lastTouch),disc(red,0,1)]){
      const a=shot(red,110),b=disc(red,65)
      strike(b,a);strike(b,end)
      const {foul,table,totals}=finish(a,b,end)
      assert.equal(foul,null)
      assert.equal(totals[red],end.out?35:25)
      assert(table.pieces.every(d=>!('hit' in d)))
    }
  })
  test(side+' cannot hide behind an untouched friendly 15',()=>{
    const a=shot(red,91),b=disc(red,66),c=disc(red,-60),safe=disc(red,25)
    strike(a,b);strike(c,b)
    const {foul,table}=finish(a,b,c,safe)
    assert.equal(foul,'center')
    assert.equal(table.pieces.length,1)
    assert.equal(table.pieces[0].x,25)
  })
  test(side+' must hit an opponent even on a 20, and forfeits the entire chain',()=>{
    const a=shot(red,0,1),b=disc(red,27),c=disc(red,0,1),opp=disc(other,60)
    strike(a,b);strike(b,c)
    const {foul,table,totals}=finish(a,b,c,opp)
    assert.equal(foul,'contact')
    assert.equal(table.pieces.length,1)
    assert.equal(totals[red],0)
    assert.equal(totals[other],10)
  })
  test(side+' can hit the last opponent indirectly and knock it off or sink it',()=>{
    for(const out of [1,2]){
      const a=shot(red,104),b=disc(red,65),opp=disc(other,out===1?0:140,out)
      strike(a,b);strike(opp,b)
      const {foul,totals}=finish(a,b,opp)
      assert.equal(foul,null)
      assert.equal(totals[red],15)
      assert.equal(totals[other],out===1?20:0)
    }
  })
}

const {glide,HOLE}=window.CrokinoleRules
function roll(d){
  const events=[]
  for(let i=0;i<1008;i++){
    const event=glide(d,1/240)
    if(event)events.push(event)
    if(event==='drop'){d.out=1;return events}
    if(!d.vx&&!d.vy&&!d.hop&&!d.dip)return events
  }
  assert.fail('Disc never settled')
}
const flick=(power,x=0)=>({red:1,hit:true,x,y:LINE,vx:0,vy:-56-4.45*power})

test('a hanger stays playable for 15, including after save and reload',()=>{
  const d=flick(47)
  assert.deepEqual(roll(d),[])
  assert(d.y<HOLE&&d.y>0)
  const {table,totals}=finish(d)
  assert.deepEqual(totals,[0,15])
  const [hanger]=JSON.parse(JSON.stringify(table.pieces))
  hanger.vx=hanger.vy=0
  assert.deepEqual(roll(hanger),[])
  const blue=shot(0,56)
  strike(blue,hanger)
  hanger.vy=-45
  assert.deepEqual(roll(hanger),['drop'])
  assert.deepEqual(finish(blue,hanger).totals,[10,20])
})

test('a clean shot drops, a harder one kicks back, a fast one skips across',()=>{
  const clean=flick(50),hard=flick(56),fast=flick(64)
  assert.deepEqual(roll(clean),['drop'])
  assert.deepEqual(roll(hard),['rim'])
  assert(hard.y>HOLE)
  assert.deepEqual(roll(fast),[])
  assert(fast.y<-HOLE)
  assert.equal(finish(clean).table.centers,1)
  assert.equal(finish(hard).table.centers,0)
  assert.equal(finish(fast).foul,'center')
})

test('a glancing pass can hang or deflect sideways with no random roll',()=>{
  const miss=flick(50,4)
  assert.deepEqual(roll(miss),[])
  assert.equal(finish(miss).table.centers,0)
  const a=flick(55,1),b=flick(55,-1)
  assert.deepEqual(roll(a),['rim'])
  assert.deepEqual(roll(b),['rim'])
  assert(a.x<-1)
  assert.equal(a.x,-b.x)
  assert.equal(a.y,b.y)
})

const {newRound,match,discCount,turn}=window.CrokinoleRules
test('both players must shoot eight, with the last shot alternating even on ties',()=>{
  let t=newRound()
  for(let i=0;i<3;i++){
    assert.equal(t.round,i+1)
    assert.equal(discCount(t),8)
    for(let n=0;n<8;n++){
      assert.equal(turn(t),i%2?'pup':'you')
      t[i%2?'replies':'shots']++
      assert.equal(turn(t),i%2?'you':'pup')
      assert.equal(match(t).done,false)
      t[i%2?'shots':'replies']++
    }
    assert.equal(turn(t),'done')
    assert.equal(match(t).winner,null)
    assert.equal(match(t).over,false)
    t=newRound(t)
    assert.deepEqual([...t.bank],[0,0])
  }
})
test('bank only the difference including 20s, exactly once across save, undo and rack',()=>{
  const t={...newRound(),shots:8,replies:7,centers:2,pupCenters:1,
    pieces:[disc(1,26),disc(0,60)]}
  assert.equal(match(t).margin,0)
  assert.deepEqual([...match(t).totals],[0,0])
  t.replies++
  assert.deepEqual([...match(t).board],[30,55])
  assert.deepEqual([...match(t).totals],[0,25])
  const saved=JSON.parse(JSON.stringify(t))
  assert.deepEqual([...match(saved).totals],[0,25])
  assert.deepEqual([...t.bank],[0,0])
  t.replies--
  assert.deepEqual([...match(t).totals],[0,0])
  const next=newRound(saved)
  assert.deepEqual([...next.bank],[0,25])
  assert.equal(next.pieces.length,0)
  const retry=newRound({...next,replies:1,pupCenters:1})
  assert.equal(retry.round,2)
  assert.deepEqual([...retry.bank],[0,25])
  assert.equal(retry.pupCenters,0)
  assert.equal(turn(retry),'pup')
})
test('either player can reach or pass 100, then a new game clears both markers',()=>{
  for(const winner of [0,1])for(const at of [80,95]){
    const t={...newRound(),round:4,shots:8,replies:8,bank:[at,at]}
    t[winner?'centers':'pupCenters']=1
    const won=match(t)
    assert.equal(won.winner,winner)
    assert.equal(won.totals[winner],at+20)
    assert.equal(won.over,true)
    assert.deepEqual(newRound(t),newRound())
  }
})
test('keep old six-disc games playable through their last blue shot',()=>{
  const old={shots:6,replies:5,pieces:[],pupCenters:2,centers:1}
  assert.equal(turn(old),'pup')
  assert.equal(discCount(old),6)
  old.replies++
  assert.equal(match(old).done,true)
  const next=newRound(old)
  assert.equal(discCount(next),8)
  assert.equal(turn(next),'pup')
  assert.deepEqual([...next.bank],[20,0])
})
