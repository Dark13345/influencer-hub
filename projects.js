let currentProject=0,portfolio=[],reportFilters={}
function scopedUrl(url){
 if(!currentProject||url==='/login')return url
 return url+(url.includes('?')?'&':'?')+'project='+currentProject
}
function resetWorkspace(){
 id=0;tab=0;inbox={};group='all';query='';filters={};selected.clear();only=false
 botScope='';botResult='';trial=[];sellerDirty=false;section='inbox';portfolio=[];reportFilters={};resetReport()
}
function portfolioTotals(records){
 const totals={}
 for(const k of Object.keys(counts))totals[k]=records.reduce((s,r)=>s+r[k],0)
 for(const k of ['deposit','spend','revenue']){
  const active=records.filter(r=>r.starts)
  totals[k]=active.length&&active.every(r=>r[k]!=null)?active.reduce((s,r)=>s+r[k],0):null
 }
 totals.sf=totals.starts?100*records.reduce((a,r)=>a+(r.groups?r.groups.reduce((n,g)=>n+g.o_sf,0):r.o_sf),0)/totals.starts:null
 totals.roi=totals.spend>0&&totals.revenue!=null?100*(totals.revenue-totals.spend)/totals.spend:null
 return totals
}

const periodDates=(n,zone=reportFilters.zone)=>{
 const today=Date.now()+(zone==='MSK'?10800000:0)
 const day=offset=>new Date(today-86400000*offset).toISOString().slice(0,10)
 return {since:day(n),until:day(n===1?1:0)}
}
const funnelMetrics={starts:'Старты',joined:'Подписки',leads:'Лиды',regs:'Регистрации',ftd:'FTD'}
const funnelRates={sj:'Старт→Подп.',jl:'Подп.→Лид',lr:'Лид→Рег.',rf:'Рег.→FTD',sl:'Старт→Лид',sf:'Старт→FTD'}
const ratios={sj:['joined','starts'],jl:['join_lead','joined'],lr:['lead_reg','leads'],rf:['reg_ftd','regs'],sl:['leads','starts'],sf:['ftd','starts']}
let checks=new Set(),isolated=false,sortKey='',sortDir=1
function resetReport(){
 checks.clear();isolated=false
}
function calculateRates(row){
 for(const [k,[num,den]] of Object.entries(ratios))row[k]=row[den]?100*row['o_'+k]/row[den]:null
 return row
}
function dashboardRows(){
 return portfolio.flatMap(p=>(p.groups||[]).map(g=>{
  const tags=[g.source,g.medium,g.campaign,g.term,g.creative]
  return calculateRates({...g,id:p.id,name:p.name,utm:tags.filter(Boolean).join(' / ')||'no_utm',
   key:JSON.stringify([p.id,...tags]),full:tags.map((x,i)=>['source','medium','campaign','term','content'][i]+' = '+(x||'—')).join('\n')})
 }))
}
function dashboardView(){
 const all=dashboardRows()
 const chosen=all.filter(r=>checks.has(r.key))
 const shown=isolated&&chosen.length?chosen:all
 const totals=chosen.length?chosen:all
 const sum=portfolioTotals(totals)
 for(const k of Object.keys(ratios))sum['o_'+k]=totals.reduce((n,r)=>n+(r['o_'+k]||0),0)
 for(const k of ['join_lead','lead_reg','reg_ftd'])sum[k]=totals.reduce((n,r)=>n+r[k],0)
 calculateRates(sum)
 if(sortKey)shown.sort((a,b)=>{
  const x=a[sortKey],y=b[sortKey]
  if(x==null||y==null)return Number(x==null)-Number(y==null)
  return sortDir*(typeof x==='string'?x.localeCompare(y,'ru'):x-y)
 })
 const f=reportFilters
 const header=(k,title,span=2)=>`<th rowspan="${span}" class="${span===1?'cr':''}" aria-sort="${sortKey===k?(sortDir===1?'ascending':'descending'):'none'}"><button type="button" data-sort="${k}">${title}${sortKey===k?(sortDir===1?' ↑':' ↓'):''}</button></th>`
 const values=r=>Object.keys(funnelMetrics).map(k=>`<td>${r[k]}</td>`).join('')+Object.keys(funnelRates).map(k=>`<td class="${r[k]==null?'':r[k]>=50?'good':r[k]>=20?'mid':'low'}">${fmt(k,r[k])}</td>`).join('')
 const selectedLabel=chosen.length?'Выбрано строк · '+chosen.length:'Итого'
 const report=`<section class="partner">
 <form class="partner-head" data-op="portfolio">
 <h1><span aria-hidden="true">📊</span> Partner Dashboard</h1>
 <div class="range">${choice('zone',[['UTC','UTC'],['MSK','МСК']],f.zone)}<input aria-label="Начало периода" type="date" name="since" value="${esc(f.since||'')}"> — <input aria-label="Конец периода" type="date" name="until" value="${esc(f.until||'')}"></div>
 <div class="quick">${[[0,'Сегодня'],[1,'Вчера'],[6,'Неделя'],[30,'Месяц']].map(([n,t])=>`<button type="button" data-days="${n}">${t}</button>`).join('')}</div>
 <button class="reload">↻ &nbsp;Обновить</button>
 </form>
 <div class="cards partner-cards">${Object.entries({...funnelMetrics,sf:'Старт → FTD'}).map(([k,t])=>`<div><span>${t}</span><b>${fmt(k,sum[k])}</b></div>`).join('')}</div>
 <div class="report-meta"><label>UTM <input type="range" min="170" max="600" step="10" id="utmSize" value="${Number(localStorage.getItem('contact:utmWidth')||300)}"></label>${false?choice('kind',[['demo','Демоботы'],['telegram','Telegram · тестовые входящие']],f.kind).replace('<select ','<select id="reportKind" aria-label="Тип ботов" '):''}
 <small>${f.kind==='telegram'?'Тестовый приём Telegram · события брокера не подключены':'Демо · регистрации и FTD смоделированы'} · Первый старт · ${f.zone==="MSK"?"МСК":"UTC"} · Лид — диалог с обращением</small>
 ${chosen.length?`<b>${selectedLabel}</b><button data-pick="limit">${isolated?'Все строки':'Только выбранные'}</button><button data-pick="reset">Сбросить выбор</button>`:''}</div>
 <div class="matrix" tabindex="0" aria-label="Статистика по проектам и UTM"><table>
 <thead><tr><th rowspan="2"><input type="checkbox" aria-label="Выбрать все строки" id="pickAll" ${shown.length&&shown.every(r=>checks.has(r.key))?'checked':''} ${!shown.length?'disabled':''}></th>
 ${header('name','Воронка')}${header('utm','UTM')}${Object.entries(funnelMetrics).map(([k,t])=>header(k,t)).join('')}<th colspan="6" class="cr">Конверсии %</th></tr>
 <tr>${Object.entries(funnelRates).map(([k,t])=>header(k,t,1)).join('')}</tr></thead>
 <tbody>${shown.map(r=>`<tr class="${checks.has(r.key)?'marked':''}"><td><input aria-label="Выбрать ${esc(r.name+' '+r.utm)}" type="checkbox" data-row="${esc(r.key)}" ${checks.has(r.key)?'checked':''}></td><td>${btn('workspace-'+r.id,r.name,'project-tag')}</td><td><span class="utm-tag" title="${esc(r.full)}">${esc(r.utm)}</span></td>${values(r)}</tr>`).join('')||'<tr><td colspan="14">За этот период стартов нет. Измените даты.</td></tr>'}</tbody>
 <tfoot><tr><td colspan="3">${selectedLabel}</td>${values(sum)}</tr></tfoot></table></div>
 <small>UTM по первому входу · источник / канал / кампания / ключ / материал. Переход засчитан, если первое событие второго этапа было позже первого события исходного этапа. Обновление каждый час. Прочерк означает, что базы для расчёта нет.</small>
 </section>`
 return report
}
function redrawReport(){
 const box=$('.matrix'),x=box.scrollLeft,y=box.scrollTop
 const pending=new FormData($('.partner-head'))
 $('.partner').outerHTML=dashboardView()
 for(const [k,v] of pending)$('.partner-head').elements[k].value=v
 $('.matrix').scrollLeft=x;$('.matrix').scrollTop=y
 $('#pickAll').indeterminate=!isolated&&checks.size>0&&checks.size<dashboardRows().length
}
document.addEventListener('change',e=>{
 const el=e.target
 if(!el.closest('.partner'))return
 if(el.name==='zone'){handle('portfolio',Object.fromEntries(new FormData(el.form)));return}
 if(el.id==='reportKind'){handle('portfolio',{...reportFilters,kind:el.value});return}
 if(el.dataset.row){
  if(el.checked)checks.add(el.dataset.row)
  else checks.delete(el.dataset.row)
 }else if(el.id==='pickAll'){
  checks=new Set(el.checked?dashboardRows().map(r=>r.key):[])
 }else return
 if(!checks.size)isolated=false
 redrawReport()
})
document.addEventListener('click',e=>{
 const el=e.target.closest('.partner button')
 if(!el)return
 const {days,sort,pick}=el.dataset
 if(days){handle('portfolio',{...reportFilters,zone:$('.partner-head [name=zone]').value,...periodDates(+days,$('.partner-head [name=zone]').value)});return}
 if(sort){sortDir=sortKey===sort?-sortDir:['utm','name'].includes(sort)?1:-1;sortKey=sort}
 else if(pick==='reset')resetReport()
 else if(pick==='limit')isolated=!isolated
 else return
 redrawReport()
})


function projectView(){
 const active=d.projects.find(p=>p.id===currentProject)
 const p=d.profile,t=portfolioTotals(portfolio)
 const columns={...counts,sf:'Старт → FTD',deposit:'Депозиты $',spend:'Расходы $',revenue:'Доход $',roi:'ROI'}
 function cells(row){return Object.keys(columns).map(k=>'<td>'+fmt(k,row[k])+'</td>').join('')}
 return `${dashboardView()}
 <article class="dashboard finance"><h2>Сводка по проектам за период</h2>
 <div class="scroll"><table><thead><tr><th>Проект</th>${Object.values(columns).map(k=>'<th>'+k+'</th>').join('')}</tr></thead>
 <tbody>${portfolio.map(r=>'<tr><td>'+btn('workspace-'+r.id,r.name,r.id===currentProject?'selected':'quiet')+'</td>'+cells(portfolioTotals([r]))+'</tr>').join('')}
 <tr><td><b>Всего</b></td>${cells(t)}</tr></tbody></table></div>
 <small>Нажмите на название, чтобы открыть проект. ROI рассчитывается из общих доходов и расходов. Прочерк означает, что данных недостаточно.</small></article>
`
}
async function switchWorkspace(pid){
 const next=await api('/state?project='+pid,null,true)
 resetWorkspace()
 currentProject=pid
 d=next;recall()
 showSession()
}
document.addEventListener('change',e=>{
 if(e.target.id!=='workspace')return
 const target=Number(e.target.value)
 e.target.value=String(currentProject)
 handle('workspace-'+target)
})
