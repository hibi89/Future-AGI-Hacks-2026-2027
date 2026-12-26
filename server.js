import http from 'node:http'
import {readFileSync} from 'node:fs'
import {start,step} from './agent.js'
import {scores} from './evaluate.js'

http.createServer((req,res)=>{
 if(req.url==='/'&&req.method==='GET')return res.writeHead(200,{'Content-Type':'text/html;charset=utf-8'}).end(readFileSync('index.html'))
 if(req.url!=='/step'||req.method!=='POST'||req.headers['content-type']!=='application/json')return res.writeHead(404).end()
 let data=''
 req.on('data',c=>{data+=c;if(data.length>2048)req.destroy()})
 req.on('end',()=>{try{
 const commands=JSON.parse(data)
 if(!Array.isArray(commands)||commands.length>80||commands.some(c=>typeof c!=='string'))throw Error()
 const out=commands.reduce((prev,c)=>step(prev.s,c),step(start(),'inspect'))
 res.writeHead(200,{'Content-Type':'application/json'}).end(JSON.stringify({...out,scores}))
 }catch{res.writeHead(409).end('Invalid replay or 80 steps reached. Reset the case.')}})
}).listen(Number(process.env.PORT||4172),'127.0.0.1')
