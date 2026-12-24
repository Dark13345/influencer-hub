const roles={admin:'Администратор',lead:'Тимлид',sales:'Менеджер'}
let inbox={},group='all',noticeTimer
const eventsFor=c=>d.events.filter(e=>e.client===c.id)
const labelsOf=c=>c.tags.split(',').map(t=>t.trim()).filter(Boolean)
const lastOf=c=>eventsFor(c).at(-1)
const unread=c=>eventsFor(c).filter(e=>e.seq>c.read_seq&&['in','transfer'].includes(e.kind)).length
const badge=t=>'<span class="tag tint'+(t.codePointAt(0)%4)+'">'+esc(t)+'</span>'
const stages=()=>[...new Set(['Новый','Диалог начат','Регистрация предложена','Ожидание ID','ID проверяется','Передан менеджеру','Сопровождение','Закрыт',...d.clients.map(c=>c.stage)])]
const selectAll=(key,title,values)=>choice(key,[['',title],...values.map(v=>[v,v])],inbox[key])
const groups={all:'Все',mine:'Мои',free:'Свободные',active:'Активные',stop:'Отказы',new:'Непрочитанные'}
function inGroup(c,g){
 return {all:true,mine:c.owner===d.name,free:!c.owner,active:c.mode!=='stop',stop:c.mode==='stop',new:!!unread(c)}[g]
}
function sidebar(){
 return `<article class="sidebar"><div class="line"><h2>Чаты · ${d.clients.filter(scoped).length}</h2>${btn('update','Обновить','quiet')}</div>
 ${choice('botScope',[['','Все боты'],...botOptions()],botScope)}
 <input id="search"  placeholder="Имя, источник, тег" value="${esc(query)}">
 <div class="groups">${Object.entries(groups).map(([v,t])=>btn('group-'+v,t+' '+d.clients.filter(c=>scoped(c)&&inGroup(c,v)).length,group===v?'selected':'')).join('')}</div>
 <details><summary>Фильтры ${Object.values(inbox).filter(Boolean).length||''}</summary>
 <form data-op="inbox">${selectAll('stage','Все этапы',stages())}${selectAll('tag','Все метки',[...new Set(d.clients.flatMap(labelsOf))])}
 ${selectAll('owner','Все сотрудники',d.team.map(t=>t.name))}
 <small>Последнее событие · UTC</small>${dates(inbox)}<button>Применить</button> ${btn('clearInbox','Сбросить')}</form></details>
 <div class="list"></div></article>`
}
function list(){
 const chats=d.clients.filter(c=>{
 const day=lastOf(c)?.day.slice(0,10)||''
 return scoped(c)&&inGroup(c,group)&&(!inbox.stage||inbox.stage===c.stage)&&(!inbox.tag||labelsOf(c).includes(inbox.tag))&&
 (!inbox.owner||inbox.owner===c.owner)&&day>=(inbox.since||'')&&day<=(inbox.until||'9999')&&
 [c.id,c.name,c.tags,c.owner,c.source,c.stage].join(' ').toLowerCase().includes(query.toLowerCase())
 }).sort((a,b)=>(lastOf(b)?.seq||0)-(lastOf(a)?.seq||0))
 $('.list').innerHTML=chats.map(c=>{
 const e=lastOf(c),n=unread(c)
 return `<button data-a="chat${c.id}" class="chat ${c.id===id?'selected':''}"><span class="avatar tint${c.id%4}">${esc(c.name.slice(0,1))}</span>
 <span class="summary"><b>${esc(c.name)}</b> ${n?'<em>'+n+'</em>':''}<small>${esc(e?.detail||'Нет сообщений')}</small><small>${esc(botName(c.bot_id))} · ${esc(c.owner||'Свободен')} · ${modes[c.mode]}</small>${labelsOf(c).map(badge).join('')}</span>
 <small>${e?.day.slice(11,16)||''}</small></button>`
 }).join('')||'<p>Чаты не найдены</p>'
}
function profile(c,ev,can){
 const actual=['reg','ftd','repeat'].filter(k=>ev.some(e=>e.kind===k)).map(k=>badge(kinds[k])).join('')
 const ec=d.economics?.find(r=>r.client===id)
 const money=k=>ec?.[k]==null?'':ec[k]/100
 return `<article class="profile"><h2>Карточка клиента</h2>
 <small>${esc(botName(c.bot_id))} · Telegram ID ${esc(c.telegram_id||'—')}</small>
 <small>Первый источник</small><h3>${esc(c.source)} · ${esc(c.campaign)}</h3>
 <small>События симулятора</small><p>${actual||'Нет событий брокера'}</p>
 <small>Ответственный</small><b>${esc(c.owner||'Не назначен')}</b>
 ${!c.owner?btn('claim','Забрать себе'):''}
 ${can?`<form data-op="assign" class="line">${choice('target',[['','Свободный чат'],...d.team.filter(t=>t.active).map(t=>[t.name,t.name])],c.owner)}
 <input type="hidden" name="previous" value="${esc(c.owner)}"><button>Передать</button></form>
 <hr><form data-op="card"><label>Этап сотрудника${choice('stage',stages().map(t=>[t,t]),c.stage)}</label>
 ${field('tags','Метки через запятую',c.tags)}${labelsOf(c).map(badge).join('')}
 <label>Внутренняя заметка<textarea rows="2" name="notes">${esc(c.notes)}</textarea></label>
 <button class="primary">Сохранить</button></form>`:''}
 <details><summary>UTM и идентификатор</summary>${esc(c.registration)}</details>
 ${d.level==='sales'?'':`<details><summary>Экономика · USD</summary><form data-op="economics">${field('spend','Расход на привлечение',money('spend'))+field('revenue','Доход проекта',money('revenue'))}<button>Записать суммы</button></form></details>`}</article>`
}
function staff(){
 return `<article><h1>Команда</h1><p>Менеджер работает со своими чатами и может забрать свободный. Тимлид видит все чаты, отчёты, очередь и публикации.</p>
 <form data-op="initial" class="line"><b>Новые диалоги</b>${choice('mode',[['auto','Авто · демо'],['human','Сразу оператору']],d.initial)}<button>Применить режим</button></form><hr>
 ${d.team.map(t=>`<hr><div class="line"><b>${esc(t.name)}</b>${badge(roles[t.role])}${t.active?'Доступ открыт':'Доступ закрыт'}</div>
`).join('')}</article>`
}
async function markRead(){
 const c=d.clients.find(c=>c.id===id)
 if(!c||!unread(c))return
 const seq=lastOf(c).seq
 await api('/action',{op:'read',id,seq,uid:crypto.randomUUID()})
 c.read_seq=seq
}
