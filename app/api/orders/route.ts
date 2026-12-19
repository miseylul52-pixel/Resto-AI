import {env} from 'cloudflare:workers'
export const dynamic='force-dynamic'
function reply(value:unknown,status=200){return Response.json(value,{status,headers:{'Cache-Control':'no-store'}})}
const err=(error:string,status=400)=>reply({error},status)
const prices=[[52,78],[32,38],[59,62],[64,55],[68,115],[48,54],[55,72],[25,37],[64,85]]
const valid=(x:number,max:number)=>Number.isInteger(x)&&x>=0&&x<=max
export async function GET(){
 const data=await env.DB!.prepare('SELECT id,restaurant,qty,cost,seat,guests,arrival,address,created,status FROM tickets ORDER BY (status<4) DESC,id DESC LIMIT 500').all()
 return reply(data.results)
}
export async function POST(req:Request){
 if(!req.headers.get('content-type')?.startsWith('application/json')||req.headers.get('sec-fetch-site')==='cross-site')return err('So‘rov rad etildi',403)
 const db=env.DB!,p=await req.json().catch(()=>null) as any
 if(!p)return err('So‘rov bo‘sh')
 if(p.action==='update'){
 const {id,from,to,restaurant}=p
 if(!valid(id,1e9)||!valid(restaurant,8)||!valid(from,3)||!(to===from+1||from===0&&to===5))return err('Amal mumkin emas')
 const x=await db.prepare('UPDATE tickets SET status=? WHERE id=? AND status=? AND restaurant=? RETURNING id').bind(to,id,from,restaurant).first()
 return x?reply(x):err('Holat allaqachon o‘zgargan',409)
 }
 const {restaurant:r,qty:q,seat:s,arrival:a,guests:n,key:k}=p
 if(!valid(r,8)||!Array.isArray(q)||q.length!==4||!q.every(v=>valid(v,99))||!valid(n,8)||!n||typeof k!=='string'||!/^[a-z0-9-]{16,60}$/i.test(k))return err('Buyurtma ma’lumotlarini tekshiring')
 let address=null
 if(s===null){
 if(typeof p.address!=='string'||!p.address.trim()||p.address.length>70||!q.some(Boolean))return err('Manzil va taomni tanlang')
 address=p.address.trim()
 }else if(!valid(s,2)||!Number.isSafeInteger(a)||a<=Date.now()||a>Date.now()+366*86400000)return err('Stol va kelajakdagi vaqtni tanlang')
 const cost=[...prices[r],18,8].reduce((sum,v,j)=>sum+v*q[j],0)
 const t=s===null?null:a
 const x=await db.prepare('INSERT OR IGNORE INTO tickets ("key",restaurant,qty,cost,seat,guests,arrival,address,created,status) SELECT ?,?,?,?,?,?,?,?,?,0 WHERE NOT EXISTS (SELECT 1 FROM tickets WHERE restaurant=? AND seat=? AND status<4 AND abs(arrival-?)<3600000) RETURNING id')
 .bind(k,r,JSON.stringify(q),cost,s,n,t,address,Date.now(),r,s,t).first()
 const result=x||await db.prepare('SELECT id FROM tickets WHERE "key"=?').bind(k).first()
 return result?reply(result):err('Bu stol band. Boshqa stol yoki vaqtni tanlang.',409)
}
