const selected=new Set()
let only=false,order='starts',direction=-1
const counts={starts:'Старты',joined:'Подписки',leads:'Обращения',regs:'Регистрации',ftd:'FTD',repeats:'Повторы'}
const rates={sj:'Старт → подписка',jl:'Подписка → лид',lr:'Лид → рег.',rf:'Рег. → FTD',sl:'Старт → лид',sf:'Старт → FTD',fr:'FTD → повтор'}
const amountsLabels={deposit:'Депозиты $',spend:'Расходы $',revenue:'Доход $',cost:'Цена FTD $',roi:'ROI'}
const dimensions={source:'Источник',bot:'Бот',utm:'UTM',owner:'Менеджер',day:'Дата старта'}
function dates(f){
 return ['since','until'].map((k,i)=>`<label>${i?'По':'С'}<input type="date" name="${k}" value="${esc(f[k]||'')}"></label>`).join('')
}
function cohort(){
 const amounts=new Map(d.amounts.map(a=>[a.uid,a.cents]))
 const costs=new Map(d.economics.map(a=>[a.client,a]))
 return d.clients.filter(c=>d.bots.find(b=>b.id===c.bot_id)?.kind===(filters.kind||'demo')).map(c=>{
  const ev=eventsFor(c),start=ev.filter(e=>e.kind==='start').map(e=>Date.parse(e.day)).sort((a,b)=>a-b)[0],day=start==null?'':new Date(start+(filters.zone==='MSK'?10800000:0)).toISOString().slice(0,10)
  const utm=[c.source,c.medium,c.campaign,c.term,c.creative].map(t=>t||'—').join(' / ')
  const funds=ev.filter(e=>['ftd','repeat'].includes(e.kind))
  const deposit=funds.every(e=>amounts.has(e.uid))?funds.reduce((s,e)=>s+amounts.get(e.uid),0):null
  return {c,ev,day,bot:botName(c.bot_id),source:c.source,utm,owner:c.owner||'Без менеджера',deposit,...costs.get(c.id)}
 }).filter(r=>(!filters.bot||filters.bot===r.bot)&&r.day&&r.day>=(filters.since||'')&&r.day<=(filters.until||'9999')&&(!filters.source||r.source===filters.source)&&(!filters.owner||r.owner===filters.owner)&&(!filters.campaign||r.c.campaign===filters.campaign))
}
function aggregate(items){
 const total={starts:items.length}
 const has=(r,k)=>r.ev.some(e=>e.kind===k)
 for(const [key,k] of Object.entries({joined:'join',leads:'in',regs:'reg',ftd:'ftd'}))total[key]=items.filter(r=>has(r,k)).length
 total.repeats=items.reduce((s,r)=>s+r.ev.filter(e=>e.kind==='repeat').length,0)
 for(const [key,from,to] of [['sj','start','join'],['jl','join','in'],['lr','in','reg'],['rf','reg','ftd'],['sl','start','in'],['sf','start','ftd'],['fr','ftd','repeat']]){
  const base=items.filter(r=>has(r,from))
  total[key]=base.length?100*base.filter(r=>ordered(r.ev,from,to)).length/base.length:null
 }
 for(const key of ['deposit','spend','revenue'])total[key]=items.length&&items.every(r=>r[key]!=null)?items.reduce((s,r)=>s+r[key],0):null
 total.cost=total.ftd&&total.spend!=null?total.spend/total.ftd:null
 total.roi=total.spend>0&&total.revenue!=null?100*(total.revenue-total.spend)/total.spend:null
 return total
}
function fmt(k,n){
 if(n==null)return '—'
 if(k in rates||k==='roi')return Number(n.toFixed(1))+'%'
 if(k in amountsLabels)return (n/100).toFixed(2)
 return n
}
function grouped(items,key){
 const map=new Map()
 for(const r of items){
  const name=r[key]
  if(!map.has(name))map.set(name,[])
  map.get(name).push(r)
 }
 return [...map].map(([name,items],i)=>({name,items,i,...aggregate(items)}))
}
function analyticsAction(op){
 if(op.startsWith('sort-')){
  const k=op.slice(5)
  direction=order===k?-direction:(k==='name'?1:-1);order=k
 }else if(op==='only'){
  if(!selected.size)throw Error('Сначала отметьте строки в таблице')
  only=!only
 }
 else if(op==='clear'){selected.clear();only=false}
 else if(op.startsWith('pick-')){
  const r=grouped(cohort(),filters.by||'source')[Number(op.slice(5))]
  if(!r)return
  if(selected.has(r.name))selected.delete(r.name);else selected.add(r.name)
  if(!selected.size)only=false
 }else{
  const date=n=>new Date(Date.now()+($('#period [name=zone]').value==='MSK'?10800000:0)-86400000*n).toISOString().slice(0,10)
  filters={...Object.fromEntries(new FormData($('#period'))),since:op==='all'?'':date(Number(op)),until:op==='all'?'':date(op==='1'?1:0)}
  selected.clear();only=false
 }
 render()
}
function stats(){
 const key=filters.by||'source',items=cohort()
 const rows=grouped(items,key)
 const chosen=items.filter(r=>!selected.size||selected.has(r[key]))
 const totals=aggregate(chosen)
 const people=new Set(chosen.map(r=>r.c.telegram_id||r.c.id)).size
 const cols={name:dimensions[key],...counts,...rates,...amountsLabels}
 const sorted=rows.filter(r=>!only||selected.has(r.name)).sort((a,b)=>{
  const x=a[order],y=b[order]
  if(x==null||y==null)return Number(x==null)-Number(y==null)
  return direction*(order==='name'?x.localeCompare(y,'ru'):x-y)
 })
 const daily=grouped(chosen,'day').sort((a,b)=>a.name.localeCompare(b.name))
 const max=Math.max(1,...daily.map(r=>r.starts))
 const options=(k,title,values)=>choice(k,[['',title],...[...new Set(values)].filter(Boolean).map(v=>[v,v])],filters[k])
 return `<article class="dashboard"><div class="line"><h1>Воронка привлечения</h1>
 ${[['0','Сегодня'],['1','Вчера'],['6','7 дней'],['29','30 дней'],['all','Всё время']].map(([n,t])=>btn('chart-'+n,t,'quiet')).join('')}${btn('update','Обновить')}</div>
 <form class="line" data-op="filter" id="period">${choice('zone',[['UTC','UTC'],['MSK','МСК']],filters.zone)}
 ${choice('kind',[['demo','Демоботы'],['telegram','Telegram · тестовые входящие']],filters.kind)}
 ${options('bot','Все боты',d.bots.filter(b=>b.kind===(filters.kind||'demo')).map(b=>b.label))}
 ${options('source','Все источники',d.clients.map(c=>c.source))}
 ${options('campaign','Все кампании',d.clients.map(c=>c.campaign))}
 ${options('owner','Все сотрудники',d.clients.map(c=>c.owner||'Без менеджера'))}
 <label>Группировка ${choice('by',Object.entries(dimensions),key)}</label>${dates(filters)}<button class="primary">Применить</button></form>
 <small>Диалоги по дню первого старта (${filters.zone==="MSK"?"МСК":"UTC"}). Один человек в разных ботах учитывается отдельно. Все последующие события этих клиентов до текущего момента. Только тестовые данные.</small>
 <p>Уникальных Telegram ID · ${people}  /  диалогов со стартом · ${chosen.length}</p><div class="cards">${Object.entries({...counts,sf:rates.sf}).map(([k,t])=>`<div class="box"><small>${t}</small><b>${fmt(k,totals[k])}</b></div>`).join('')}</div>
 <div class="pair"><div class="viz"><h3>Динамика по дате старта</h3><small>Старты и клиенты с FTD</small><div class="bars">
 ${daily.map(r=>`<div><small>${r.name}</small><span class="bar" style="width:${r.starts/max*100}%"><i style="width:${r.ftd/r.starts*100}%"></i></span><b>${r.starts} / ${r.ftd}</b></div>`).join('')||'Нет данных'}</div></div>
 <div class="viz"><h3>Экономика · USD</h3><div class="line">${Object.entries(amountsLabels).map(([k,t])=>`<div><small>${t}</small><strong>${fmt(k,totals[k])}</strong></div>`).join('')}</div><small>Прочерк означает, что данных недостаточно. Депозит не включается в доход.</small></div></div>
 <div class="line toolbar"><h2>${dimensions[key]} · ${sorted.length}</h2>${btn('chart-only',only?'Показать все':'Только выбранные ('+selected.size+')')}${btn('chart-clear','Сбросить выбор','quiet')}<small>${selected.size?'Итоги по выбранным строкам':'Итоги по всем строкам'}</small></div>
 ${key==='utm'?'<p>UTM · source / medium / campaign / term / content</p>':''}
 <div class="scroll"><table><thead><tr>${Object.entries(cols).map(([k,t])=>'<th>'+btn('chart-sort-'+k,t+(order===k?(direction>0?' ↑':' ↓'):''))+'</th>').join('')}</tr></thead>
 <tbody>${sorted.map(r=>`<tr class="${selected.has(r.name)?'picked':''}"><td><label><input type="checkbox" data-row="${r.i}" ${selected.has(r.name)?'checked':''}> ${esc(r.name)}</label></td>${Object.keys(cols).slice(1).map(k=>'<td>'+fmt(k,r[k])+'</td>').join('')}</tr>`).join('')}</tbody></table></div>
 ${sorted.length?'':'<p>Нет строк для выбранных условий</p>'}
 <small>Подписка учитывает факт вступления. Лид — клиент с обращением. Конверсия показывает долю людей с обоими событиями среди людей с первым. Повторы считаются по операциям. Менеджер — текущий ответственный. ROI = (доход − расходы) / расходы × 100%.</small></article>`
}
document.addEventListener('change',e=>{if(e.target.dataset.row!==undefined)analyticsAction('pick-'+e.target.dataset.row)})
