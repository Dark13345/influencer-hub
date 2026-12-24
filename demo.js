const sample={"name": "Демо", "level": "admin", "team": [{"name": "Демо", "role": "admin", "active": 1}, {"name": "Саша", "role": "sales", "active": 1}], "clients": [{"id": 1, "name": "Анна", "source": "Видео", "campaign": "demo", "ref": "demo-1", "mode": "auto", "owner": "", "tags": "", "stage": "Новый", "notes": "", "medium": "telegram", "term": "", "creative": "", "bot_id": 0, "telegram_id": 1, "read_seq": 0, "registration": "https://broker.invalid/register?utm_source=%D0%92%D0%B8%D0%B4%D0%B5%D0%BE&utm_medium=telegram&utm_campaign=demo&utm_term=&utm_content=&sub_id=demo-1"}, {"id": 2, "name": "Максим", "source": "Канал", "campaign": "demo", "ref": "demo-2", "mode": "human", "owner": "Саша", "tags": "", "stage": "Новый", "notes": "", "medium": "telegram", "term": "", "creative": "", "bot_id": 0, "telegram_id": 2, "read_seq": 0, "registration": "https://broker.invalid/register?utm_source=%D0%9A%D0%B0%D0%BD%D0%B0%D0%BB&utm_medium=telegram&utm_campaign=demo&utm_term=&utm_content=&sub_id=demo-2"}, {"id": 3, "name": "Мира", "source": "Видео", "campaign": "demo", "ref": "demo-3", "mode": "auto", "owner": "", "tags": "", "stage": "Новый", "notes": "", "medium": "telegram", "term": "", "creative": "", "bot_id": 2, "telegram_id": 3, "read_seq": 0, "registration": "https://broker.invalid/register?utm_source=%D0%92%D0%B8%D0%B4%D0%B5%D0%BE&utm_medium=telegram&utm_campaign=demo&utm_term=&utm_content=&sub_id=demo-3"}, {"id": 4, "name": "Лев", "source": "Подкаст", "campaign": "demo", "ref": "demo-4", "mode": "stop", "owner": "", "tags": "", "stage": "Новый", "notes": "", "medium": "telegram", "term": "", "creative": "", "bot_id": 2, "telegram_id": 4, "read_seq": 0, "registration": "https://broker.invalid/register?utm_source=%D0%9F%D0%BE%D0%B4%D0%BA%D0%B0%D1%81%D1%82&utm_medium=telegram&utm_campaign=demo&utm_term=&utm_content=&sub_id=demo-4"}], "events": [{"seq": 1, "uid": "start1", "client": 1, "kind": "start", "detail": "Видео / demo", "day": "2026-12-22T11:52:38+00:00"}, {"seq": 2, "uid": "start2", "client": 2, "kind": "start", "detail": "Канал / demo", "day": "2026-12-23T11:52:38+00:00"}, {"seq": 3, "uid": "start3", "client": 3, "kind": "start", "detail": "Видео / demo", "day": "2026-12-24T11:52:38+00:00"}, {"seq": 4, "uid": "start4", "client": 4, "kind": "start", "detail": "Подкаст / demo", "day": "2026-12-24T11:52:38+00:00"}, {"seq": 5, "uid": "back", "client": 1, "kind": "start", "detail": "Канал / return", "day": "2026-12-24T11:52:38+00:00"}, {"seq": 6, "uid": "aaa3deb92d71c9c799f8b9d574e6df5a", "client": 1, "kind": "join", "detail": "Тестовый вход в публичный канал", "day": "2026-12-24T11:52:38+00:00"}, {"seq": 7, "uid": "account:a1", "client": 1, "kind": "reg", "detail": "Симулятор брокера", "day": "2026-12-24T11:52:38+00:00"}, {"seq": 8, "uid": "93595b5b552499ef3278e47dd01f7bf7", "client": 2, "kind": "join", "detail": "Тестовый вход в публичный канал", "day": "2026-12-24T11:52:38+00:00"}, {"seq": 9, "uid": "account:a2", "client": 2, "kind": "reg", "detail": "Симулятор брокера", "day": "2026-12-24T11:52:38+00:00"}, {"seq": 10, "uid": "payment:ftd", "client": 1, "kind": "ftd", "detail": "Симулятор брокера", "day": "2026-12-24T11:52:38+00:00"}, {"seq": 11, "uid": "payment:repeat", "client": 1, "kind": "repeat", "detail": "Симулятор брокера", "day": "2026-12-24T11:52:38+00:00"}, {"seq": 12, "uid": "msg1", "client": 1, "kind": "in", "detail": "Как пополнить повторно?", "day": "2026-12-24T11:52:38+00:00"}, {"seq": 13, "uid": "d8afd43286eff763b844942a26ade9ac", "client": 1, "kind": "bot", "detail": "Что уточнить о повторном пополнении? Условия проверит сотрудник.", "day": "2026-12-24T11:52:38+00:00"}, {"seq": 14, "uid": "msg2", "client": 2, "kind": "in", "detail": "Я оплатил", "day": "2026-12-24T11:52:38+00:00"}, {"seq": 15, "uid": "b6e43f9b4bc6c60cead18ae6fc6ab677", "client": 2, "kind": "system", "detail": "Нужна проверка сотрудником", "day": "2026-12-24T11:52:38+00:00"}, {"seq": 16, "uid": "msg3", "client": 3, "kind": "in", "detail": "Как зарегистрироваться?", "day": "2026-12-24T11:52:38+00:00"}, {"seq": 17, "uid": "b57c1dddb8f6580b0cb19abd9033371a", "client": 3, "kind": "bot", "detail": "Вот учебная ссылка на регистрацию. Она не открывает реальный счёт. https://broker.invalid/register?utm_source=%D0%92%D0%B8%D0%B4%D0%B5%D0%BE&utm_medium=telegram&utm_campaign=demo&utm_term=&utm_content=&sub_id=RsfJ0kLL-0rz87LFc1tlRabR", "day": "2026-12-24T11:52:38+00:00"}, {"seq": 18, "uid": "msg4", "client": 4, "kind": "in", "detail": "Не пишите мне", "day": "2026-12-24T11:52:38+00:00"}, {"seq": 19, "uid": "a345306d810e8c36485893d50b33bd6c", "client": 4, "kind": "system", "detail": "Отказ. Исходящие заблокированы", "day": "2026-12-24T11:52:38+00:00"}], "initial": "auto", "projects": [{"id": 1, "name": "Атлас"}, {"id": 2, "name": "Орбита"}], "project": 1, "ownerAccess": true, "profile": {"id": 1, "influencer": "", "public": "", "vip": "", "broker": "", "host": "broker.invalid", "affiliate": "", "parameter": "sub_id"}, "destinations": {"Публичный": "", "VIP": ""}, "seller": {"version": 0, "config": {"style": "neutral", "emoji": false, "manual": [], "templates": {"hello": "Что вас интересует — регистрация или помощь со счётом?", "offer": "Могу рассказать о регистрации и помочь с вопросами по счёту. С чего начнём?", "signup": "Вот учебная ссылка на регистрацию. Она не открывает реальный счёт.", "registered": "По какому шагу после регистрации нужна помощь?", "first": "Что уточнить о первом пополнении? Не присылайте пароли и коды.", "after": "Уточните, пожалуйста, какой вопрос возник по счёту после первого пополнения.", "repeat": "Что уточнить о повторном пополнении? Условия проверит сотрудник.", "doubt": "Что вызывает сомнения? Можно обсудить вопросы с сотрудником без обязательств.", "budget": "Не стоит торопиться с пополнением. Можем закончить разговор или обсудить общие вопросы."}, "faq": [{"question": "Что такое FTD?", "answer": "FTD — первое пополнение счёта клиента.", "stage": "any"}]}, "history": []}, "routes": [{"origin": "demo", "dest": "VIP", "mode": "manual"}, {"origin": "demo", "dest": "Публичный", "mode": "manual"}], "bindings": [], "rules": [{"term": "@old_demo", "value": "@our_demo"}, {"term": "https://old.invalid/", "value": "https://our.invalid/"}], "assets": [], "history": [], "posts": [{"origin": "demo", "mid": 2, "dest": "VIP", "revision": 1, "body": "Фото без согласованной замены", "draft": "", "state": "review", "token": "", "media": "photo", "asset": null, "reason": "Нужно выбрать фото", "live": null, "live_asset": null}, {"origin": "demo", "mid": 1, "dest": "Публичный", "revision": 1, "body": "Контакт @old_demo → https://old.invalid/", "draft": "Контакт @our_demo → https://our.invalid/", "state": "ready", "token": "", "media": "", "asset": null, "reason": "", "live": null, "live_asset": null}], "jobs": [], "journal": [], "amounts": [{"uid": "payment:ftd", "cents": 10000}, {"uid": "payment:repeat", "cents": 5000}], "economics": [{"client": 1, "spend": 1200, "revenue": 6000}, {"client": 2, "spend": 800, "revenue": 0}, {"client": 3, "spend": 1200, "revenue": 0}, {"client": 4, "spend": 800, "revenue": 0}], "botTags": [], "bots": [{"id": 0, "label": "Основной · демо", "kind": "demo", "active": 1, "initial": "auto", "last_seen": null, "configured": false}, {"id": 2, "label": "Вебинар · демо", "kind": "demo", "active": 1, "initial": "auto", "last_seen": null, "configured": false}]};
const spaces=[sample,structuredClone(sample)]
for(const x of spaces)x.offers=[]
sample.clients[0].suggestions={goal:'Как пополнить повторно?'}
sample.events.find(e=>e.kind==='in').attachment={kind:'photo'}
const second=spaces[1]
second.project=2
second.clients=second.clients.slice(2)
second.clients.forEach((c,i)=>c.name=['Полина','Иван'][i])
second.events=second.events.filter(e=>second.clients.some(c=>c.id===e.client))
second.bots=second.bots.slice(1)
second.posts=[]
second.history=[]
for(const w of spaces){
 for(const e of w.events)e.day=new Date(Date.now()-[0,2,1,0,5][e.client]*86400000-(w.events.length-e.seq)*60000).toISOString()
 w.jobs=[]
}
function previewReply({messages,config,phase}){
 let mode='auto'
 return messages.map(msg=>{
 const q=msg.toLowerCase().trim()
 if(/стоп|не пиш|отпис|отказ/.test(q))mode='stop'
 else if(mode==='auto'&&(config.manual.includes(phase)||/оплатил|перевёл|гарант|менеджер|оператор/.test(q)))mode='human'
 const faq=config.faq.find(f=>[phase,'any'].includes(f.stage)&&f.question.toLowerCase().trim()===q)
 const topic=/привет|здравств/.test(q)?'hello':/регистр/.test(q)?'signup':/попол|депозит/.test(q)?(['ftd','repeat'].includes(phase)?'repeat':'first'):null
 if(mode==='auto'&&!topic&&!faq&&!q.includes('ftd'))mode='human'
 return mode!=='auto'?{mode,reason:mode==='stop'?'Отказ':'Передача сотруднику'}:{reason:'Демо',reply:faq?.answer||config.templates[topic]||'FTD — первое пополнение.'}
 })
}
async function api(url,v){
 const w=spaces[(currentProject||1)-1]
 if(url.startsWith('/state'))return url.includes('?')?spaces[Number(url.split('=')[1])-1]:w
 if(url==='/projects/report'){
  const prev=[d,filters]
  try{return spaces.map(s=>{
   d=s;filters=v
   const items=cohort(),rows=new Map()
   for(const item of items){
    const {source,medium,campaign,term,creative}=item.c
    const tags={source,medium,campaign,term,creative},key=JSON.stringify(tags)
    if(!rows.has(key))rows.set(key,{tags,list:[]})
    rows.get(key).list.push(item)
   }
   const groups=Array.from(rows.values(),({tags,list})=>{
    const both=(a,b)=>list.filter(r=>[a,b].every(k=>r.ev.some(e=>e.kind===k))).length
    const steps=Object.fromEntries(Object.entries({sj:['start','join'],jl:['join','in'],lr:['in','reg'],rf:['reg','ftd'],sl:['start','in'],sf:['start','ftd']}).map(([k,[a,b]])=>['o_'+k,list.filter(r=>ordered(r.ev,a,b)).length]))
    return {...tags,...aggregate(list),...steps,join_lead:both('join','in'),lead_reg:both('in','reg'),reg_ftd:both('reg','ftd')}
   })
   return {...sample.projects[s.project-1],...aggregate(items),groups}
  })}
  finally{[d,filters]=prev}
 }
 if(url==='/seller/preview')return previewReply(v)
 if(url==='/seller/save'){
  const t=w.seller
  t.config=v.config
  t.history.unshift({version:++t.version,actor:w.name,stamp:new Date().toISOString().slice(0,19)})
  return t
 }
 if(url!=='/action')throw Error('Недоступно в демо')
 const c=w.clients.find(x=>x.id===v.id)
 const has=k=>eventsFor(c).some(e=>e.kind===k)
 function add(kind,detail){
  w.events.push({kind,detail,uid:v.uid,seq:w.events.at(-1).seq+1,client:c.id,day:new Date().toISOString()})
 }
 if(c?.blocked&&['out','auto','link'].includes(v.op))throw Error('Клиент заблокирован')
 switch(v.op){
 case 'scope':w.team.find(t=>t.name===v.employee).ids=v.ids;break
 case 'block':c.blocked=w.name;if(c.mode!=='stop')c.mode='human';break
 case 'unblock':c.blocked='';break
 case 'dismiss':c.suggestions={};break
 case 'dossier':c.info=Object.fromEntries(Object.keys(fieldsProfile).filter(k=>v[k]).map(k=>[k,v[k]]));break
 case 'offer':
  if(w.offers.some(o=>o.client===c.id)||v.target===w.name)throw Error('Проверьте получателя или отмените запрос')
  w.offers.push({ref:v.uid,client:c.id,actor:w.name,target:v.target});break
 case 'resolve':{
  const o=w.offers.find(x=>x.ref===v.ref)
  if(v.decision==='accept')w.clients.find(x=>x.id===o.client).owner=o.target
  w.offers=w.offers.filter(x=>x!==o);break
 }
 case 'read':c.read_seq=v.seq;break
 case 'claim':case 'assign':c.owner=v.target??w.name;add('transfer',c.owner||'Свободный чат');break
 case 'card':Object.assign(c,{stage:v.stage,tags:v.tags,notes:v.notes});break
 case 'human':case 'auto':case 'stop':
  if(c.mode!=='stop'){c.mode=v.op;add('system',modes[v.op])}break
 case 'out':case 'link':
  if(c.mode==='human')add('out',w.name+' · '+(v.op==='link'?c.registration:v.body));break
 case 'in':
  add('in',v.body)
  if(/не пиш|стоп|отпис|отказ/i.test(v.body)){c.mode='stop';add('system','Исходящие заблокированы')}
  break
 case 'join':case 'reg':case 'click':case 'ftd':case 'repeat':{
  const k=v.op
  if(['reg','join','ftd'].includes(k)&&has(k))throw Error('Событие уже учтено')
  if(['ftd','repeat'].includes(k)){
   if(!has(k==='ftd'?'reg':'ftd'))throw Error(k==='ftd'?'Сначала добавьте регистрацию':'Сначала добавьте FTD')
   const n=Number(v.amount.replace(',','.'))
   if(!(n>0&&n<=1e8))throw Error('Укажите сумму в USD')
   w.amounts.push({uid:v.uid,cents:Math.round(n*100)})
  }
  add(k,'Симулятор · '+kinds[k]);break
 }
 case 'economics':{
  const values=[v.spend,v.revenue].map(x=>Number(x.replace(',','.')))
  if(values.some(x=>!Number.isFinite(x)||x<0))throw Error('Проверьте суммы')
  w.economics=w.economics.filter(x=>x.client!==c.id)
  w.economics.push({client:c.id,spend:Math.round(values[0]*100),revenue:Math.round(values[1]*100)});break
 }
 case 'publish':{
  const p=w.posts.find(p=>p.mid===v.mid&&p.dest===v.dest)
  if(p.media||!v.body.trim())throw Error('Требуется материал')
  p.live=v.body;p.state='done'
  w.history.unshift({actor:w.name,note:'Одобрен учебный пост #'+p.mid,stamp:new Date().toISOString().slice(0,19)});break
 }
 case 'bot_mode':Object.assign(w.bots.find(b=>b.id===+v.bid),{initial:v.initial,active:+v.active});break
 case 'initial':w.initial=v.mode;break
 default:throw Error('Недоступно в демо')
 }
 return {}
}
sample.jobs.push({id:1,name:'Анна',client:1,state:'cancelled',body:'Остались вопросы по регистрации?',attempts:0})
sample.journal.push({stamp:Date.now()/1000,job:1,note:'Учебный пример · напоминание отменено до отправки'})
