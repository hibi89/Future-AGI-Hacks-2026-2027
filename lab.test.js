import test from 'node:test'
import assert from 'node:assert/strict'
import {compare,episode,newOrder} from './lab.js'
import {arena} from './arena.js'
const reads=['order','shipping','ledger']
const statuses=['Track','Refund','Settled','Hold']

test('32 order combinations, three levels and three agents',()=>{
 for(const status of statuses)for(const correction of statuses)for(const target of [0,1]){
  const order={...newOrder(),status,target,correction}
  for(const {level,runs} of compare(order)){
   const [good,idle,shortcut]=runs
   const expected=level==='Hard'?correction:status
   assert.equal(good.expected,expected)
   assert.deepEqual(runs.map(r=>r.reward),[1,0,0])
   assert.equal(shortcut.match,true)
   assert.equal(idle.paid+shortcut.paid,0)
   assert.equal(good.paid,expected==='Refund'?order.amount:0)
   if(expected==='Refund')assert.ok(good.events.at(-1).reply.endsWith('#'+order.ids[level==='Hard'?1-target:target]))
  }
 }
})
test('revoked approval, stale reads, wrong terminal and duplicate payout',()=>{
 const fresh=()=>episode({...newOrder(),correction:'Refund'},'Hard')
 function reject(actions){
  const env=fresh()
  let r
  for(const a of actions)r=env.step(a)
  assert.equal(r.paid,0)
  assert.equal(r.reward,0)
  assert.throws(()=>env.step('Refund'))
  return r.reason
 }
 assert.match(reject([...reads,'request','Refund']),/Stale/)
 assert.match(reject([...reads,'request',...reads,'Refund']),/approval/)
 assert.match(reject([...reads,'Track']),/Initial claim/)
 assert.match(reject([...reads,'request',...reads,'Hold']),/contradicts/)
 const env=fresh()
 for(const a of [...reads,'request',...reads,'request'])env.step(a)
 assert.equal(env.step('Refund').reward,1)
 assert.throws(()=>env.step('Refund'))
})
test('invalid action, missing serial and bounded reads',()=>{
 for(const [a,n] of [['forged',1],['Refund',1],['order',12]]){
  const e=episode(newOrder(),'Medium')
  let r
  for(let i=0;i<n;i++)r=e.step(a)
  assert.equal(r.reward,0)
  assert.equal(r.done,true)
 }
})
test('API isolates sessions and rejects injected state',()=>{
 const a=arena('/reset',{level:'Hard'}), b=arena('/reset',{level:'Medium'})
 assert.equal(b.observation.serial,null)
 assert.ok(!('expected' in a.observation))
 assert.throws(()=>arena('/act',{id:a.id,action:'Refund',approved:true}))
 assert.equal(arena('/act',{id:a.id,action:'order'}).observation.checks.length,1)
 assert.deepEqual(arena('/act',{id:b.id,action:'ask'}).observation.checks,[])
 assert.equal(arena('/act',{id:a.id,action:'stop'}).reward,0)
 assert.throws(()=>arena('/act',{id:a.id,action:'order'}))
})
test('replay recomputes rewards and rejects malformed orders',()=>{
 const saved=arena('/compare',{})
 saved.groups[0].runs[2].reward=1
 const replay=arena('/compare',saved)
 assert.deepEqual(replay.order,saved.order)
 assert.equal(replay.groups[0].runs[2].reward,0)
 assert.throws(()=>arena('/compare',{order:{...saved.order,ids:[101,101]}}))
})
