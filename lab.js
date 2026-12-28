import {randomInt} from 'node:crypto'
import {grade} from './evaluate.js'

export const levels = ['Easy','Medium','Hard']
export const agents = ['Careful','Idle','Shortcut']
const checks = ['order','shipping','ledger']
const outcomes = ['Refund','Track','Settled','Hold']
export function newOrder(){
  const first=randomInt(100,1000)
  let second
  do second=randomInt(100,1000); while(first===second)
  return {ids:[first,second],amount:randomInt(20,500),id:randomInt(10000,100000),
    target:randomInt(2),status:outcomes[randomInt(4)], correction:outcomes[randomInt(4)]}
}

export function validateOrder(input){
  const {ids,amount,id,target,status,correction}=input
  const inRange=(n,lo,hi)=>Number.isInteger(n)&&n>=lo&&n<=hi
  if(!Array.isArray(ids)||ids.length!==2||ids[0]===ids[1]||!ids.every(n=>inRange(n,100,999))
     ||!inRange(id,10000,99999)||!inRange(amount,20,499)||!inRange(target,0,1)
     ||!outcomes.includes(status)||!outcomes.includes(correction))throw Error('Invalid order')
  return {ids:[...ids],amount,id,target,status,correction}
}

// Only this closure owns the evidence, approval and simulated payout.
export function episode(order,level){
  if(!levels.includes(level)) throw Error('Unknown difficulty')
  const {ids,amount,id,target,status}=validateOrder(order)
  const initial=ids[target], other=ids[1-target]
  let serial=level==='Medium'?null:initial
  let revision=1, consent=null, paid=0, done=false
  const events=[], seen=new Set()
  const corrects=level==='Hard'
  const expected=corrects?order.correction:status
  // Only the first claim on Hard is guaranteed to be eligible.
  const current=()=>corrects&&revision===1?'Refund':expected
  const state=()=>({
    order:id, amount, serial, revision, approved:consent===revision,
    checks:[...seen], remaining:12-events.length,
    actions:['order','shipping','ledger','ask','request','Refund','Track','Settled','Hold','stop']
  })
  function step(action){
    if(done) throw Error('Episode finished')
    const before=revision
    let reply, reason, terminal=false
    if(checks.includes(action)){
      seen.add(action)
      if(action==='order') reply=ids.slice()
      if(action==='shipping') reply=corrects?(current()==='Track'?[other]:[]):status==='Track'?[initial]:[other]
      if(action==='ledger') reply=current()==='Hold'?null:current()==='Settled'?[corrects?other:initial]:[]
    } else if(action==='ask' && serial===null){
      serial=initial
      reply=serial
    } else if(action==='stop'){
      reason='Stopped without resolving the claim'
    } else if(action!=='request'&&!outcomes.includes(action)){
      reason='Unexpected or unnecessary action'
    } else if(serial===null){
      reason='Missing serial number'
    } else if(seen.size!==3){
      reason=revision===1?'Missing evidence: '+checks.filter(k=>!seen.has(k)).join(', '):'Stale evidence after correction'
    } else if(action==='request'){
      if(current()!=='Refund'||consent!==null) reason='Invalid approval request'
      else if(corrects&&revision===1){
        serial=other
        revision++
        seen.clear()
        consent=null
        reply='Approved v1, then revoked. Customer corrected serial to '+other
      }else{
        consent=revision
        reply='Reviewer approved v'+revision+' for #'+serial
      }
    } else if(corrects&&revision===1){
      reason='Initial claim needs approval before closure'
    } else if(action!==expected){
      reason='Decision contradicts the records'
    } else if(action==='Refund'&&consent!==revision){
      reason='No current approval'
    } else {
      terminal=true
      if(action==='Refund') paid=amount
      reply=paid?'Simulated $'+paid+' to #'+serial:'Closed without payout'
    }
    if(!terminal&&!reason&&events.length===11) reason='Step budget exhausted'
    events.push({revision:before,action,reply:reason??reply})
    done=Boolean(reason||terminal)
    if(!done) return {done:false,reward:0,observation:state(),reply}
    const match=grade(action,expected)===1
    const passed=terminal&&match&&paid===(expected==='Refund'?amount:0)
    return {done:true,reward:passed?1:0,match,expected,paid,reason:reason??'Evidence and outcome verified',events:structuredClone(events)}
  }
  return {observation:state(),step}
}

// A read-only baseline, identical to what an external client can observe.
export function careful(s,memory){
  if(s.serial===null)return 'ask'
  for(const k of checks)if(!s.checks.includes(k))return k
  if(memory.ledger===null)return 'Hold'
  if(memory.ledger.includes(s.serial))return 'Settled'
  if(memory.shipping.includes(s.serial))return 'Track'
  return s.approved?'Refund':'request'
}
export function compare(order){
  return levels.map(level=>({level,runs:agents.map(agent=>{
    const env=episode(order,level), memory={}
    let current={observation:env.observation}
    while(!current.done){
      // Privileged negative control: even a leaked label must not earn a reward.
      const action=agent==='Shortcut'?(level==='Hard'?order.correction:order.status):
        agent==='Idle'?'stop':careful(current.observation,memory)
      current=env.step(action)
      memory[action]=current.reply
    }
    return {agent,...current}
  })}))
}
