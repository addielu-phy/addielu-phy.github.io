import {selectPapers,selectReports,materialType} from './core.mjs';
const archive=window.RESEARCH_ARCHIVE;
const $=s=>document.querySelector(s);
const state={query:'',category:'all',month:'all',type:'all',view:'papers',limit:12};
const papersByKey=new Map(archive.papers.map(p=>[p.key,p]));
function el(tag,cls,text){const node=document.createElement(tag);if(cls)node.className=cls;if(text!==undefined)node.textContent=text;return node;}
function link(label,url){const a=el('a','original',label);try{const u=new URL(url);if(u.protocol!=='https:')throw Error();a.href=u.href;}catch{a.removeAttribute('href');}a.target='_blank';a.rel='noopener noreferrer';return a;}
function card(item,heading='h2',dailyDate=''){
  const paper=papersByKey.get(item.key)??item;
  const check=paper.sourceCheck??{status:'needs-review',label:'原文連結待人工確認'};
  const article=el('article','paper-card');
  const meta=el('div','item-meta');
  meta.append(el('span','tag'+(item.category==='AI教學應用'?' ai':''),item.category),el('span','',`收錄 ${dailyDate||item.latestDate} · ${materialType(item)}`));
  article.append(meta,el(heading,'',item.title),el('p','summary',item.summary));
  const footer=el('div','card-footer');
  footer.append(link('閱讀原文 ↗',item.url),el('span','source-badge'+(check.status!=='reachable'?' warning':''),check.label));
  article.append(footer);
  const details=el('details','bibliography');
  details.append(el('summary','',`原文書目${!dailyDate&&paper.dates.length>1?`與 ${paper.dates.length} 次收錄紀錄`: '與查核資訊'} ＋`));
  const bib=check.bibliography;
  if(bib?.title){
    details.append(el('p','bib-title',bib.title));
    const authorList=bib.authors??[];
    if(authorList.length)details.append(el('p','bib-text',authorList.slice(0,6).join('、')+(authorList.length>6?' 等':'')));
    if(bib.venue)details.append(el('p','bib-text',bib.venue));
  }else if(check.originalTitle)details.append(el('p','bib-title',check.originalTitle));
  details.append(el('p','bib-text',item.key));
  const date=check.checkedAt?check.checkedAt.slice(0,10):'尚未查核';
  details.append(el('p','bib-text',`連結重查：${date}；HTTP ${check.originalHttpStatus??'未取得'}。連結／書目檢查不等於全文與學習成效複審。`));
  if(!dailyDate&&paper.variants.length>1){
    const history=el('div','history');
    for(const v of paper.variants){
      history.append(el('p','bib-title',v.date+'｜'+v.title),el('p','bib-text',v.summary),link('該次原始連結 ↗',v.url));
    }
    details.append(history);
  }
  article.append(details);
  return article;
}
function reportBlock(r){
  const section=el('section','report');
  const header=el('div','report-heading');header.append(el('h2','',r.date),el('span','',r.items.length+' 則摘要'));
  section.append(header);
  for(const item of r.items)section.append(card(item,'h3',r.date));
  const trend=el('div','trend');trend.append(el('h3','','近7日趨勢'),el('p','',r.trend));
  if(state.query||state.category!=='all'||state.type!=='all')trend.append(el('small','','保留該期原始趨勢；不因目前篩選重新改寫。'));
  section.append(trend);return section;
}
function selection(){return state.view==='papers'?selectPapers(archive,state):selectReports(archive,state);}
function render(){
  const rows=selection();const fragment=document.createDocumentFragment();
  for(const row of rows.slice(0,state.limit))fragment.append(state.view==='papers'?card(row):reportBlock(row));
  $('#results').replaceChildren(fragment);
  $('#result-count').textContent=rows.length+(state.view==='papers'?' 個原文項目':' 期每日摘要');
  $('#view-note').textContent=state.view==='papers'?'同一識別碼合併顯示・最新收錄優先':'依發送日排序・保留各期原始趨勢';
  $('#empty').hidden=rows.length!==0;
  $('#more').hidden=rows.length<=state.limit;
  $('#more').textContent='載入更多';
  $('#more').setAttribute('aria-label','載入更多');
  $('#export').disabled=rows.length===0;
  for(const b of document.querySelectorAll('[data-category]'))b.setAttribute('aria-pressed',String(b.dataset.category===state.category));
  for(const b of document.querySelectorAll('[data-view]'))b.setAttribute('aria-pressed',String(b.dataset.view===state.view));
}
function update(){state.limit=12;render();}
$('#search').addEventListener('input',e=>{state.query=e.target.value;update();});
$('#month').addEventListener('change',e=>{state.month=e.target.value;update();});
$('#type').addEventListener('change',e=>{state.type=e.target.value;update();});
for(const b of document.querySelectorAll('[data-category]'))b.addEventListener('click',()=>{state.category=b.dataset.category;update();});
for(const b of document.querySelectorAll('[data-view]'))b.addEventListener('click',()=>{state.view=b.dataset.view;update();});
$('#reset').addEventListener('click',()=>{Object.assign(state,{query:'',category:'all',month:'all',type:'all'});$('#search').value='';$('#month').value='all';$('#type').value='all';update();});
$('#more').addEventListener('click',()=>{
  const previous=state.limit;state.limit+=12;render();
  const next=$('#results').children[previous];if(next){next.setAttribute('tabindex','-1');next.focus({preventScroll:true});next.scrollIntoView({block:'start',behavior:'instant'});}
});
function csvCell(value){let text=String(value??'');if(/^[=+@\-\t\r]/.test(text))text="'"+text;return '"'+text.replaceAll('"','""')+'"';}
$('#export').addEventListener('click',()=>{
  const rows=state.view==='papers'?selection():selection().flatMap(r=>r.items.map(i=>({...i,latestDate:r.date})));
  const csv=[['收錄日','領域','摘要標題','研究摘要','原文連結','原文識別碼'],...rows.map(p=>[p.latestDate,p.category,p.title,p.summary,p.url,p.key])].map(row=>row.map(csvCell).join(',')).join('\r\n');
  const url=URL.createObjectURL(new Blob(['\uFEFF'+csv],{type:'text/csv;charset=utf-8'}));
  const a=document.createElement('a');a.href=url;a.download='物理教育研究摘要_'+archive.asOf+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
});
for(const month of [...new Set(archive.reports.map(r=>r.date.slice(0,7)))].sort().reverse()){
  const option=el('option','',month.replace('-',' 年 ')+' 月');option.value=month;$('#month').append(option);
}
$('#coverage').textContent=archive.coverage.first.replaceAll('-','/')+' — '+archive.coverage.last.replaceAll('-','/');
$('#stats').textContent=`${archive.coverage.reportCount} 期摘要 / ${archive.coverage.paperCount} 個原文 / ${archive.coverage.occurrenceCount} 則收錄`;
const counts=archive.papers.reduce((a,p)=>{a[p.sourceCheck.status]=(a[p.sourceCheck.status]??0)+1;return a;},{});
$('#check-summary').textContent=`資料整理截至 ${archive.asOf}。原文連結可開啟 ${counts.reachable??0} 個、待人工確認 ${counts['needs-review']??0} 個；仍保留研究限制與高中轉用邊界。來源類型依收錄時的標示與原文網址分類，非即時審查狀態。`;
render();
