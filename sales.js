const roles={viewer:'Наблюдатель',admin:'Администратор',lead:'Тимлид',sales:'Менеджер'}
let inbox={},group='all',noticeTimer
const eventsFor=c=>d.events.filter(e=>e.client===c.id)
const labelsOf=c=>c.tags.split(',').map(t=>t.trim()).filter(Boolean)
const lastOf=c=>eventsFor(c).at(-1)
const unread=c=>eventsFor(c).filter(e=>e.seq>c.read_seq&&['in','transfer'].includes(e.kind)).length
const badge=t=>'<span class="tag tint'+(t.codePointAt(0)%4)+'">'+esc(t)+'</span>'
const stages=()=>[...new Set(['Новый','Диалог начат','Регистрация предложена','Ожидание ID','ID проверяется','Передан менеджеру','Сопровождение','Закрыт',...d.clients.map(c=>c.stage)])]
const selectAll=(key,title,values)=>choice(key,[['',title],...values.map(v=>[v,v])],inbox[key])
const groups={blocked:'Блок',all:'Все',mine:'Мои',free:'Свободные',active:'Активные',stop:'Отказы',new:'Непрочитанные'}
function inGroup(c,g){
 return {blocked:!!c.blocked,all:true,mine:c.owner===d.name,free:!c.owner,active:!c.blocked&&c.mode!=='stop',stop:c.mode==='stop',new:!!unread(c)}[g]
}

let crmCollapsed=false
const modeText={auto:'отвечает бот',human:'оператор',stop:'отказ'}
const navPaths=[
'M4 4h16v13H9l-5 4z M8 9h8 M8 13h5',
'M4 20V9 M10 20V4 M16 20v-7 M22 20H2',
'M3 4h18v16H3z M7 8h10 M7 12h10 M7 16h6',
'M12 3a9 9 0 1 0 .1 0 M12 7v5l4 2',
'M2 20v-2a5 5 0 0 1 5-5h3a5 5 0 0 1 5 5v2 M8.5 4a3 3 0 1 0 .1 0 M16 5a3 3 0 0 1 0 6 M18 14q4 1 4 6',
'M11 3q0 9 9 9-9 0-9 9 0-9-9-9 9 0 9-9 M19 2v5 M16.5 4.5h5',
'M4 7h16v13H4z M12 7V3 M9 12v2 M15 12v2 M2 11v5 M22 11v5',
'M3 3h7v8H3z M14 3h7v5h-7z M3 15h7v6H3z M14 12h7v9h-7z']
function crmChrome(){
 document.body.classList.toggle('crm-mode',!tab)
 $('#botpick')?.remove()
 if(tab)return
 $('header strong').insertAdjacentHTML('afterend',`<label id="botpick">Бот ${choice('botScope',[['','Все боты'],...botOptions()],botScope)}</label>`)
 document.querySelectorAll('#nav>button').forEach((el,i)=>{
  el.setAttribute('aria-label',el.textContent)
  el.title=el.textContent
  el.insertAdjacentHTML('afterbegin',`<svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"><path d="${navPaths[i]}"/></svg>`)
 })
}
function sidebar(){
 return `<article class="sidebar">
 <div class="chat-tools"><h2>Чаты · ${d.clients.filter(scoped).length}</h2><button type="button" data-a="update" aria-label="Обновить" title="Обновить">↻</button>
 <button type="button" data-a="tagsPanel">Теги</button></div>
 <div class="inbox-info"><span id="badgeCount"></span><button type="button" id="notifyToggle">${canNotify()?'Отключить уведомления':'Включить уведомления'}</button></div>${transferPanel()}
 <input id="search" aria-label="Поиск по чатам" placeholder="Поиск по имени, Telegram ID или метке" value="${esc(query)}">
 <details class="find-options"><summary>Фильтр ${Object.values(inbox).filter(Boolean).length||''}</summary>
 <form data-op="inbox" id="inbox-form">${selectAll('stage','Все этапы',stages())}<label>Метки · все выбранные<select name="tag" multiple size="3">${[...new Set(d.clients.filter(scoped).flatMap(labelsOf))].map(t=>'<option '+((inbox.tags||[]).includes(t)?'selected':'')+'>'+esc(t)+'</option>').join('')}</select></label>
 ${selectAll('mode','Все режимы',Object.values(modeText))}${selectAll('source','Все источники',[...new Set(d.clients.map(c=>c.source))])}
 ${selectAll('owner','Все сотрудники',d.team.map(t=>t.name))}
 <div class="groups">${['mine','free','new'].map(k=>btn('group-'+k,groups[k],group===k?'selected':'')).join('')}</div>
 <button class="primary">Применить</button> ${btn('clearInbox','Сбросить')}</form></details>
 <div class="chat-range">${dates(inbox).replaceAll('<input ','<input form="inbox-form" ')}<button type="button" data-a="clearInbox" aria-label="Очистить фильтры" title="Очистить фильтры">×</button></div>
 <div class="groups tabs">${['all','active','stop','blocked'].map(k=>btn('group-'+k,groups[k]+' '+d.clients.filter(c=>scoped(c)&&inGroup(c,k)).length,group===k?'selected':'')).join('')}</div>
 <div class="list"></div></article>`
}
function avatar(c){
 return `<span class="avatar shade${c.id%5}" aria-hidden="true">${esc(Array.from(c.name||'?')[0].toUpperCase())}</span>`
}
function chatItem(c){
 const e=lastOf(c),n=unread(c)
 return `<button data-a="chat${c.id}" class="chat ${c.id===id?'selected':''}">${avatar(c)}
 <span class="summary"><time>${e?.day.slice(11,16)||''}</time><b>${esc(c.name)}</b>
 <small>${esc(e?.detail||'Нет сообщений')}</small>${n?'<em>'+n+'</em>':''}
 <small>ID ${esc(c.telegram_id||'—')} · ${esc(botName(c.bot_id))}</small>
 <small class="step">${esc(c.stage)}</small>
 <span class="chip">${esc(c.owner||'Свободен')}</span> <span class="chip">${modeText[c.mode]}</span>${c.blocked?badge('Блок'):''} ${labelsOf(c).map(badge).join('')}</span></button>`
}
function customerSummary(c,ev){
 const first=k=>ev.find(e=>e.kind===k)
 const date=e=>e?new Date(e.day).toLocaleString('ru-RU',{dateStyle:'short',timeStyle:'short',timeZone:'UTC'}):'—'
 const row=(k,v)=>`<div class="fact"><span>${esc(k)}</span><b>${esc(v||'—')}</b></div>`
 return `<div class="person">${avatar(c)}<b>${esc(c.name)}</b>${avatarAction(c)}</div>
 <h3>Работа с клиентом</h3>${row('Ответственный',c.owner||'Свободен')}${row('Режим',modeText[c.mode])}${row('Статус диалога',c.stage)}
 <h3>Клиент</h3>${row('Telegram ID',c.telegram_id)}${c.username?row('Имя в Telegram','@'+c.username):''}${row('Бот',botName(c.bot_id))}${row('Первый источник',c.source)}${row('Кампания',c.campaign)}
 <h3>Диалог · UTC</h3>${row('Первый старт',date(first('start')))}${row('Последнее обращение',date(ev.filter(e=>e.kind==='in').at(-1)))}
 <h3>Путь по воронке · ${d.bots.find(b=>b.id===c.bot_id)?.kind==='demo'?'симулятор':'тест'}</h3>
 ${['join','in','reg','ftd','repeat'].map(k=>row(k==='in'?'Лид':kinds[k],date(first(k)))).join('')}
 <h3>Профиль клиента</h3>`
}
function chatHeader(c,bot,can){
 const auto=c.mode==='auto'
 return `<div class="chat-head">
 <div class="identity"><h1>${esc(c.name)}</h1><small>${esc(c.owner||'Ответственного нет')} · ${esc(bot.label)}</small></div>
 <label>Статус ${can?choice('stage',stages().map(t=>[t,t]),c.stage).replace('<select ','<select id="chatStage" '):esc(c.stage)}</label>
 ${!bot.active?'Бот на паузе':onlyView()?'Только просмотр':c.blocked?'Чёрный список':!can?'Заберите чат для ответа':c.mode==='stop'?'<span>Исходящие заблокированы</span>':`<button class="auto-switch" data-a="${auto?'human':'auto'}" aria-pressed="${auto}" aria-label="${auto?'Взять диалог':'Вернуть авто'}" title="${auto?'Взять диалог':'Вернуть авто'}">Автообработка <i></i></button>`}
 <button data-a="profileToggle" aria-expanded="${!crmCollapsed}">Карточка</button>
 <button data-a="copy">Копировать диалог</button></div>`
}
function timeline(ev){
 let day=''
 return ev.map(e=>{
 const next=e.day.slice(0,10)
 const divider=day===next?'':`<div class="day">${new Date(e.day).toLocaleDateString('ru-RU',{day:'numeric',month:'long',timeZone:'UTC'})}</div>`
 day=next
 const style=['out','bot','reminder'].includes(e.kind)?'me':e.kind==='in'?'incoming':'event'
 const delivery=({confirmed:'· Telegram принял',review:'· Требуется сверка',cancelled:'· Отменено'})[e.delivery]||''
 return `${divider}<div class="msg ${style}">${esc(e.detail)}${mediaMarkup(e)}<small>${esc(kinds[e.kind]||e.kind)} · ${e.day.slice(11,16)} UTC ${delivery}</small></div>`
 }).join('')
}
document.addEventListener('change',e=>{
 if(e.target.closest('.chat-range'))handle('inbox',{...Object.fromEntries(new FormData($('#inbox-form'))),tags:new FormData($('#inbox-form')).getAll('tag')})
 if(e.target.id==='chatStage'){
  const c=d.clients.find(x=>x.id===id)
  handle('stageChange',{stage:e.target.value,tags:c.tags,notes:c.notes})
 }
})


function list(){
 const chats=d.clients.filter(c=>{
 const day=lastOf(c)?.day.slice(0,10)||''
 return scoped(c)&&inGroup(c,group)&&(!inbox.stage||inbox.stage===c.stage)&&(inbox.tags||[]).every(t=>labelsOf(c).includes(t))&&(!inbox.source||c.source===inbox.source)&&(!inbox.mode||modeText[c.mode]===inbox.mode)&&
 (!inbox.owner||inbox.owner===c.owner)&&day>=(inbox.since||'')&&day<=(inbox.until||'9999')&&
 [c.id,c.telegram_id,c.username,c.name,c.tags,c.owner,c.source,c.stage].join(' ').toLowerCase().includes(query.toLowerCase())
 }).sort((a,b)=>(lastOf(b)?.seq||0)-(lastOf(a)?.seq||0))
 $('.list').innerHTML=chats.map(chatItem).join('')||'<p>Чаты не найдены</p>'
}
function profile(c,ev,can){
 const ec=d.economics?.find(r=>r.client===id)
 const money=k=>ec?.[k]==null?'':ec[k]/100
 return `<article class="profile">${customerSummary(c,ev)}
 ${dossier(c,can)}${!onlyView()&&!c.owner?btn('claim','Забрать себе'):''}
 ${can?`<form data-op="assign" class="line">${choice('target',[['','Свободный чат'],...d.team.filter(t=>t.active&&t.role!=='viewer').map(t=>[t.name,t.name])],c.owner)}
 <input type="hidden" name="previous" value="${esc(c.owner)}"><button>${c.owner?'Предложить передачу':'Передать'}</button></form>
 <hr><form data-op="card"><input type="hidden" name="stage" value="${esc(c.stage)}">${field('tags','Метки через запятую',c.tags)}${labelsOf(c).map(badge).join('')}
 <label>Внутренняя заметка<textarea rows="2" name="notes">${esc(c.notes)}</textarea></label>
 <button class="primary">Сохранить</button></form>`:''}
 <details><summary>UTM и идентификатор</summary>${esc(c.registration)}</details>
  ${onlyView()||d.level==='sales'?'':`<details><summary>Экономика · USD</summary><form data-op="economics">${field('spend','Расход на привлечение',money('spend'))+field('revenue','Доход проекта',money('revenue'))}<button>Записать суммы</button></form></details>`}</article>`
}
function staff(){
 return `<article><h1>Команда</h1><p>Менеджер работает со своими чатами и может забрать свободный. Наблюдатель видит CRM и аналитику без редактирования. Ограничение по ботам оставляет тимлиду CRM и аналитику выбранных ботов.</p>
 <form data-op="initial" class="line"><b>Новые диалоги</b>${choice('mode',[['auto','Авто · демо'],['human','Сразу оператору']],d.initial)}<button>Применить режим</button></form><hr>
 ${d.team.map(t=>`<hr><div class="line"><b>${esc(t.name)}</b>${badge(roles[t.role])}${scopeForm(t)}${t.active?'Доступ открыт':'Доступ закрыт'}</div>
`).join('')}</article>`
}
async function markRead(){
 const c=d.clients.find(c=>c.id===id)
 if(!c||!unread(c))return
 const seq=lastOf(c).seq
 await api('/action',{op:'read',id,seq,uid:crypto.randomUUID()})
 c.read_seq=seq
}
