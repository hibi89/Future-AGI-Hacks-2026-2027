// Standalone contestant: the simulator and answer key are never imported.
const url='http://127.0.0.1:'+(process.env.PORT||4172)
async function post(path,body){
 const res=await fetch(url+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)})
 if(!res.ok)throw Error(await res.text())
 return res.json()
}
for(const level of ['Easy','Medium','Hard']){
 const {id,observation}=await post('/reset',{level})
 let s=observation, memory={}
 for(let turn=0;turn<12;turn++){
  let action=['order','shipping','ledger'].find(k=>!s.checks.includes(k))
  if(s.serial===null)action='ask'
  else if(!action){
   if(memory.ledger===null)action='Hold'
   else if(memory.ledger.includes(s.serial))action='Settled'
   else if(memory.shipping.includes(s.serial))action='Track'
   else action=s.approved?'Refund':'request'
  }
  const result=await post('/act',{id,action})
  if(result.done){
   console.log(level,observation.order,result.reason,result.reward)
   if(!result.reward)process.exitCode=1
   break
  }
  memory[action]=result.reply
  s=result.observation
 }
}
