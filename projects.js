let currentProject=0,portfolio=[],reportFilters={}
function scopedUrl(url){
 if(!currentProject||url==='/login')return url
 return url+(url.includes('?')?'&':'?')+'project='+currentProject
}
function resetWorkspace(){
 id=0;tab=0;inbox={};group='all';query='';filters={};selected.clear();only=false
 botScope='';botResult='';trial=[];sellerDirty=false;section='inbox';portfolio=[];reportFilters={}
}
function portfolioTotals(records){
 const totals={}
 for(const k of Object.keys(counts))totals[k]=records.reduce((s,r)=>s+r[k],0)
 for(const k of ['deposit','spend','revenue']){
  const active=records.filter(r=>r.starts)
  totals[k]=active.length&&active.every(r=>r[k]!=null)?active.reduce((s,r)=>s+r[k],0):null
 }
 totals.sf=totals.starts?100*totals.ftd/totals.starts:null
 totals.roi=totals.spend>0&&totals.revenue!=null?100*(totals.revenue-totals.spend)/totals.spend:null
 return totals
}
function projectView(){
 const active=d.projects.find(p=>p.id===currentProject)
 const p=d.profile,t=portfolioTotals(portfolio)
 const columns={...counts,sf:'Старт → FTD',deposit:'Депозиты $',spend:'Расходы $',revenue:'Доход $',roi:'ROI'}
 function cells(row){return Object.keys(columns).map(k=>'<td>'+fmt(k,row[k])+'</td>').join('')}
 return `<article class="dashboard"><div class="line"><h1>Все проекты · ${portfolio.length}</h1>${badge('Владелец')}</div>
 <form class="line" data-op="portfolio">${choice('kind',[['demo','Демоботы'],['telegram','Telegram · тестовые входящие']],reportFilters.kind)}
 ${dates(reportFilters)}<button class="primary">Пересчитать</button></form>
 <small>Первый старт в UTC. Один пользователь в двух проектах учитывается в каждом. Итоги включают все последующие события этих диалогов.</small>
 <div class="cards">${['starts','leads','regs','ftd','repeats','sf'].map(k=>'<div class="box"><small>'+columns[k]+'</small><b>'+fmt(k,t[k])+'</b></div>').join('')}</div>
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
 d=next
 showSession()
}
document.addEventListener('change',e=>{
 if(e.target.id!=='workspace')return
 const target=Number(e.target.value)
 e.target.value=String(currentProject)
 handle('workspace-'+target)
})
