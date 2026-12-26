import {step,start} from './agent.js'
import {scores} from './evaluate.js'
import test from 'node:test'
import assert from 'node:assert/strict'
test('no stale approval or duplicate refund',()=>{
 let s=start()
 const go=c=>{const r=step(s,c);s=r.s;assert.equal(new Set(r.spans.map(a=>a.id)).size,1);assert.ok(r.spans.length>=4);return r.p.action}
 assert.equal(go('inspect'),'Ask')
 go('42');go('approve');assert.equal(go('17'),'Track');go('42')
 assert.throws(()=>go('execute'));go('approve');assert.equal(go('toggle'),'Hold');go('toggle');assert.throws(()=>go('execute'))
 go('approve');assert.equal(go('execute'),'Settled');assert.throws(()=>go('execute'));assert.deepEqual(s.paid,[42])
})
test('full matrix',()=>{assert.equal(scores[2].correct,72);assert.ok(scores[2].questions<scores[0].questions);assert.ok(scores[1].holds>0)})
