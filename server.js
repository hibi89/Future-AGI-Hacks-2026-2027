import {arena} from './arena.js'
import http from 'node:http'
import {readFileSync} from 'node:fs'
import {start,step} from './agent.js'
import {scores} from './evaluate.js'

http.createServer((req,res)=>{
 if(req.url==='/lab'&&req.method==='GET')return res.writeHead(200,{'Content-Type':'text/html;charset=utf-8'}).end(readFileSync('lab.html'))
 if(req.url==='/'&&req.method==='GET')return res.writeHead(200,{'Content-Type':'text/html;charset=utf-8'}).end(readFileSync('index.html'))
 if(!['/step','/compare','/reset','/act'].includes(req.url)||req.method!=='POST'||req.headers['content-type']!=='application/json')return res.writeHead(404).end()
 let data=''
 req.on('data',c=>{data+=c;if(data.length>2048)req.destroy()})
 req.on('end',()=>{try{
 const commands=JSON.parse(data)
 if(req.url!=='/step'){
   const result=arena(req.url,commands)
   return res.writeHead(200,{'Content-Type':'application/json','Cache-Control':'no-store'}).end(JSON.stringify(result))
 }
 if(!Array.isArray(commands)||commands.length>80||commands.some(c=>typeof c!=='string'))throw Error()
 const out=commands.reduce((prev,c)=>step(prev.s,c),step(start(),'inspect'))
 res.writeHead(200,{'Content-Type':'application/json'}).end(JSON.stringify({...out,scores}))
 }catch{res.writeHead(409).end(req.url!=='/step'?'Invalid action, full lab or expired session':'Invalid replay or 80 steps reached. Reset the case.')}})
}).listen(Number(process.env.PORT||4172),'127.0.0.1')
