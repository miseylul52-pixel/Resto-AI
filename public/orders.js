let requestKey,role=0,filterR=-1,cache='',sequence=0
const statuses=['Yangi','Tasdiqlandi','Tayyorlanmoqda','Tayyor','Yakunlandi','Rad etildi']
const pages=['Buyurtmalarim','Tadbirkor paneli','Oshxona','Admin paneli']
const esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const fmt=t=>new Date(t).toLocaleString('uz-UZ',{timeZone:'Asia/Tashkent',day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'})
let mine=[]
try{mine=JSON.parse(localStorage.getItem('restoMyTickets')||'[]')}catch{}
async function api(data){
 const response=await fetch('/api/orders',data?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)}:{cache:'no-store'})
 const result=await response.json()
 if(!response.ok)throw Error(result.error||'Serverga ulanib bo‘lmadi')
 return result
}
async function submitOrder(){
 const btn=send
 if(btn.disabled)return
 const arrival=delivery?null:+new Date(when.value+'+05:00')
 const payload={key:requestKey,restaurant:i,qty:basket.slice(),guests:n,seat:delivery?null:seat.selectedIndex,arrival,address:delivery?addr.value:null}
 btn.disabled=true
 try{
 const {id}=await api(payload)
 mine.unshift(id)
 try{localStorage.restoMyTickets=JSON.stringify(mine.slice(0,500))}catch{}
 if(btn.isConnected){basket.fill(0);show('Buyurtma №'+id,'<p>'+places[payload.restaurant][0]+' demo paneliga yetib bordi. Tadbirkor tasdiqlashi kutilmoqda.</p><button class="wide go" onclick="panel(0)">Holatni kuzatish</button><button class="wide" onclick="panel(1)">Tadbirkor paneliga o‘tish</button>')}
 refresh()
 }catch(e){alert(e.message);btn.disabled=false}
}
function panel(which=1){
 role=which;filterR=which===3||which===0||which===1?-1:i;cache=''
 show(pages[role],'<div class="roles inside">'+pages.map((p,j)=>'<button class="'+(j===role?'go':'')+'" onclick="panel('+j+')">'+['Mijoz','Tadbirkor','Oshxona','Admin'][j]+'</button>').join('')+'</div>'+
 (role?'<select aria-label="Restoran" onchange="filterR=+this.value;cache=\'\';renderOrders()"><option value="-1">Barcha restoranlar</option>'+places.map((p,j)=>'<option value="'+j+'" '+(j===filterR?'selected':'')+'>'+p[0]+'</option>').join('')+'</select>':'')+
 '<small id=sync>Serverga ulanmoqda…</small><div id=tickets></div><small>Ochiq demo · Toshkent vaqti · Rollar bitta hisobda sinaladi</small>')
 renderOrders();refresh()
}
async function advance(id,to,btn){
 const o=orders.find(x=>x.id===id)
 btn.disabled=true
 try{await api({action:'update',id,from:o.status,to,restaurant:o.restaurant})}
 catch(e){alert(e.message);btn.disabled=false}
 cache='';refresh()
}
function renderOrders(){
 const root=document.getElementById('tickets');if(!root)return
 const list=orders.filter(o=>(filterR===-1||filterR===o.restaurant)&&(role!==0||mine.includes(o.id))&&(role!==2||(o.status>=1&&o.status<=3&&o.cost>0)))
 let signature=JSON.stringify([role,filterR,list])
 if(signature===cache)return
 cache=signature
 let html=role===3?'<p><b>'+list.length+' ta buyurtma</b> · '+list.filter(o=>o.status<4).length+' ta faol<br>Yakunlangan savdo '+money(list.filter(o=>o.status===4).reduce((s,o)=>s+o.cost,0))+'</p>':''
 if(!list.length)html+='<p>'+(role===2?'Tasdiqlangan taom buyurtmalari shu yerga tushadi.':'Hozircha buyurtma yo‘q.')+'</p>'
 for(const o of list){
 const p=places[o.restaurant],q=JSON.parse(o.qty),s=o.status
 const prep=[20,18,22,20,30,25,25,12,20][o.restaurant]+Math.max(0,Math.ceil((q[0]+q[1]-4)/2))*5
 const schedule=o.cost&&o.seat!==null&&s<3?'<small>Oshxonaga tavsiya · '+fmt(o.arrival-prep*60000)+' da boshlash ('+prep+' daqiqa, taxminiy)</small>':''
 const action=(to,txt)=>'<button class="'+(to===5?'':'go')+'" onclick="advance('+o.id+','+to+',this)">'+txt+'</button>'
 html+='<article class=ticket><div class=row><b>№'+o.id+' · '+p[0]+'</b><span class="state s'+s+'">'+(!o.cost&&s===2?'Mehmonlar keldi':!o.cost&&s===3?'Xizmat tugadi':o.cost&&s===3?(o.seat===null?'Kuryer yo‘lda':'Taom stolga qo‘yildi'):o.cost&&s===4?(o.seat===null?'Yetkazildi':'Xizmat yakunlandi'):statuses[s])+'</span></div><small>Qabul qilindi · '+fmt(o.created)+'</small><p>'+(o.seat===null?'Yetkazish · '+esc(o.address):'<b>'+(o.seat+1)+'-stol</b> · '+o.guests+' kishi · '+(o.cost?'Taom tayyor bo‘lish vaqti ':'Kelish vaqti ')+fmt(o.arrival))+'</p>'+schedule+
 (q.some(Boolean)?q.map((count,j)=>count?'<div class=line><img alt="" src="dish'+dishId(o.restaurant,j)+'.jpg"><b>'+count+' × '+[p[3],p[5],'Mavsumiy salat','Ko‘k choy'][j]+'</b></div>':'').join(''):'Faqat stol band qilish')+
 (role===2?'':'<p>Jami <b>'+money(o.cost)+'</b></p>')+
 '<div class="row">'+(role===1&&s===0?action(1,'Tasdiqlash')+action(5,'Rad etish'):role===1&&s===1&&o.cost?'<button onclick="panel(2);filterR='+o.restaurant+';document.querySelector(\'#body select\').value=filterR;renderOrders()">Oshxonaga o‘tish →</button>':role===2&&s===1?action(2,'Tayyorlashni boshlash'):role===2&&s===2?action(3,o.seat===null?'Kuryerga topshirildi':'Stolga qo‘yildi'):role===1&&s===3?action(4,o.seat===null?'Yetkazildi':'Yakunlash'):role===1&&s===1&&!o.cost?action(2,'Mehmonlar keldi'):role===1&&s===2&&!o.cost?action(3,'Xizmat tugadi'):'')+'</div></article>'
 }
 root.innerHTML=html
}
async function refresh(){
 let version=++sequence
 try{
 const data=await api();if(sequence!==version)return
 orders=data
 const count=data.filter(o=>!o.status).length
 badge.textContent=count?' · '+count:'';document.title=count?'('+count+') Yangi buyurtma · Resto AI':'Resto AI · Toshkent'
 if(document.getElementById('sync'))document.getElementById('sync').textContent='● Yangilandi · '+new Date().toLocaleTimeString('uz-UZ',{timeZone:'Asia/Tashkent'})
 renderOrders()
 }catch{if(document.getElementById('sync'))document.getElementById('sync').textContent='Aloqa uzildi. Qayta ulanmoqda…'}
}
refresh();setInterval(()=>{if(!document.hidden)refresh()},5000)
document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()})
