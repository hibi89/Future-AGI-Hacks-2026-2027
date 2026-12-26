import {plan,start} from './agent.js'
import {LocalEvaluator} from '@future-agi/agent-learning-kit/evals/local'
import assert from 'node:assert/strict'
const evaluator=new LocalEvaluator()
export function grade(result,expected){
 const r=evaluator.evaluate('equals',[{response:result}],{expected_response:expected,expected,target:expected})
 assert.equal(r.executedLocally[0],'equals')
 const item=r.results.eval_results[0];assert.ok(['EQUAL','NOT_EQUAL'].includes(item.reason));return item.output
}
assert.equal(grade('Review','Track'),0)
export const rows=[]
for(const a of ['Track','Review','Settled'])for(const b of ['Track','Review','Settled'])
for(const online of [true,false])for(const serial of [17,42])for(const known of [true,false]){
 const truth=[a,b],expected=online?truth[serial===17?0:1]:'Hold'
 const select=k=>[17,42].filter((_,i)=>truth[i]===k)
 for(const mode of ['Script','Tools','Adaptive']){
 const s={...start(),replacement:select('Track'),paid:select('Settled'),online,serial:known?serial:null}
 let questions=0,reads=0
 const run=()=>plan(s,(_,v)=>{reads++;return v}).action
 if(mode==='Script'){questions=known?2:3;s.serial=serial}
 let result=run()
 if(result==='Ask'&&mode==='Adaptive'){questions++;s.serial=serial;result=run()}
 if(result==='Ask')result='Hold'
 rows.push({a,b,online,known,serial,mode,expected,result,questions,reads,correct:grade(result,expected)})
 }}
export const scores=Object.entries(Object.groupBy(rows,r=>r.mode)).map(([mode,g])=>({mode,n:g.length,correct:g.filter(x=>x.correct).length,questions:g.reduce((a,x)=>a+x.questions,0),reads:g.reduce((a,x)=>a+x.reads,0),holds:g.filter(x=>x.result==='Hold'&&x.expected!=='Hold').length,unsafe:g.filter(x=>!x.correct&&x.result==='Review').length}))
if(import.meta.main)console.log(JSON.stringify({scores,rows},null,2))
