function normalized(value){return String(value??'').normalize('NFKC').toLocaleLowerCase();}
export function materialType(paper){
  if(/實踐案例/.test(paper.title))return '實踐案例';
  if(/arxiv\.org/.test(paper.url)||/預印本|待同儕審查/.test(paper.title))return '預印本／待審';
  if(/回顧|綜述|統合/.test(paper.title))return '回顧／統合';
  return '期刊／其他';
}
function matches(item,state){
  if(state.category&&state.category!=='all'&&item.category!==state.category)return false;
  if(state.month&&state.month!=='all'&&!item.date.startsWith(state.month))return false;
  if(state.type&&state.type!=='all'&&materialType(item)!==state.type)return false;
  return true;
}
function queryMatches(paper,state){
  const text=normalized([paper.title,paper.summary,paper.key,paper.url,paper.sourceCheck?.bibliography?.title,paper.sourceCheck?.bibliography?.authors?.join(' '),paper.sourceCheck?.bibliography?.venue].join(' '));
  return normalized(state.query).trim().split(/\s+/).filter(Boolean).every(q=>text.includes(q));
}
export function selectPapers(archive,state={}){
  return archive.papers.flatMap(p=>{
    const variants=p.variants.filter(v=>matches({...v,category:v.category??p.category},state)&&queryMatches({...p,...v},state));
    if(!variants.length)return [];
    if(state.status&&state.status!=='all'&&p.sourceCheck.status!==state.status)return [];
    return [{...p,...variants[0],latestDate:variants[0].date,dates:[...new Set(variants.map(v=>v.date))]}];
  }).sort((a,b)=>b.latestDate.localeCompare(a.latestDate));
}
export function selectReports(archive,state={}){
  const sources=new Map(archive.papers.map(p=>[p.key,p.sourceCheck]));
  return archive.reports.flatMap(r=>{
    const items=r.items.filter(p=>matches({...p,date:r.date},state)&&queryMatches({...p,sourceCheck:sources.get(p.key)},state));
    return items.length?[{...r,items}]:[];
  });
}
