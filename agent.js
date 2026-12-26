import { FITracerProvider } from '@traceai/fi-core'
import { SimpleSpanProcessor,InMemorySpanExporter } from '@opentelemetry/sdk-trace-base'
import {ROOT_CONTEXT,trace} from '@opentelemetry/api'
const sink=new InMemorySpanExporter()
const tracer=new FITracerProvider({spanProcessors:[new SimpleSpanProcessor(sink)]}).getTracer('support')
export function start(){return {ids:[17,42],replacement:[17],paid:[],online:true,rev:0,serial:null,approved:null,history:[]}}
export function plan(s,read=(_,v)=>v){
 const items=read('order',s.ids), covered=read('shipping',s.replacement), paid=read('ledger',s.online?s.paid:null)
 if(!paid)return {action:'Hold',reason:'Ledger unavailable. A customer cannot verify a payment.'}
 const worlds=items.filter(i=>s.serial==null||s.serial===i).map(i=>({serial:i,order:804,channel:'web',outcome:paid.includes(i)?'Settled':covered.includes(i)?'Track':'Review '+i}))
 if(!worlds.length)return {action:'Hold',reason:'Unknown serial. Check the packing slip.'}
 const risk=w=>new Set(w.map(i=>i.outcome)).size>1?4:0
 const ranking=['channel','order','serial'].map(key=>{
 const groups=Object.groupBy(worlds,w=>w[key])
 return {key,gain:risk(worlds)-Math.max(...Object.values(groups).map(risk))-1}
 }).sort((a,b)=>b.gain-a.gain)
 if(ranking[0].gain>0)return {action:'Ask',question:ranking[0].key,reason:'Which speaker arrived damaged?',ranking}
 const o=worlds[0].outcome
 return {action:o.startsWith('Review')?'Review':o,reason:o==='Track'?'Replacement in transit. No second payment.':o==='Settled'?'Already refunded. Do not repeat.':'No prior remedy. A reviewer must approve $89.',ranking}
}
export function step(prev,cmd){
 const s=structuredClone(prev)
 const root=tracer.startSpan('support.'+cmd)
 const read=(name,v)=>{const span=tracer.startSpan(name,{},trace.setSpan(ROOT_CONTEXT,root));span.setAttribute('evidence',JSON.stringify(v));span.end();return v}
 try{
 if(['17','42','toggle'].includes(cmd)){
 if(cmd==='toggle')s.online=!s.online
 else s.serial=Number(cmd)
 if(s.approved!==null)s.history.push('Approval v'+s.approved+' revoked')
 s.approved=null;s.rev++
 }else if(!['approve','execute','inspect'].includes(cmd))throw Error('Invalid command')
 let p=plan(s,read)
 if(cmd==='approve'||cmd==='execute'){
 if(p.action!=='Review')throw Error('No eligible claim')
 if(cmd==='approve')s.approved=s.rev
 else {
 if(s.approved!==s.rev)throw Error('Fresh approval required')
 s.paid.push(s.serial);s.approved=null;s.rev++;p=plan(s,read)
 }
 }
 s.history.push('v'+s.rev+' / '+cmd+' → '+p.action)
 root.setAttribute('decision',p.action);root.end()
 return {s,p,spans:sink.getFinishedSpans().map(a=>({name:a.name,id:a.spanContext().traceId,attributes:a.attributes}))}
 }finally{if(root.isRecording())root.end();sink.reset()}
}
