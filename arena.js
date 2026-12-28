import {randomUUID} from 'node:crypto'
import {levels,episode,newOrder,compare,validateOrder} from './lab.js'

const active=new Map()
export function arena(path,input){
  if(!input||typeof input!=='object'||Array.isArray(input))throw Error()
  const now=Date.now()
  for(const [id,s] of active)if(now>=s.expires)active.delete(id)
  if(path==='/compare'){
    const order=input.order===undefined?newOrder():validateOrder(input.order)
    return {order,groups:compare(order)}
  }
  if(path==='/reset'&&levels.includes(input.level)){
    if(active.size>=128)throw Error()
    const id=randomUUID(), env=episode(newOrder(),input.level)
    active.set(id,{env,expires:now+300000})
    return {id,observation:env.observation}
  }
  const session=active.get(input.id)
  if(path!=='/act'||!session||typeof input.action!=='string'||input.action.length>24||
     Object.keys(input).some(k=>!['action','id'].includes(k)))throw Error()
  const result=session.env.step(input.action)
  if(result.done)active.delete(input.id)
  return result
}
