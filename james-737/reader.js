const norm=str=>String(str??'').normalize('NFKC').toLowerCase().replace(/^\s*(?:[ivxlcdm]+[.．、)\s]|\d+[.)])\s*/i,'').replace(/[^0-9a-z가-힣]/g,'').replace(/^(?:0+)(?=\D)/,'');
const GROUPS={BS:'재무상태표',IS:'손익계산서',CF:'현금흐름표',MC:'제조원가명세서'};
const pdfTitle={재무상태표:'BS',대차대조표:'BS',손익계산서:'IS',포괄손익계산서:'IS',현금흐름표:'CF',제조원가명세서:'MC'};
const pJ=j=>j+1;
function pdfParts(pages){
 const parts=[], sections=new Set();let active=null;
 for(let pj=0;pj<pages.length;pj++){
  const glyphs=pages[pj].filter(g=>g[0].trim()).sort((a,b)=>b[2]-a[2]);
  const lines=[];
  for(const g of glyphs){
   if(!lines.length||Math.abs(g[2]-lines.at(-1).y)>1.85)lines.push({y:g[2],glyphs:[]});
   lines.at(-1).glyphs.push(g);
  }
  const cells=line=>{
   const runs=[];
   for(const g of [...line.glyphs].sort((a,b)=>a[1]-b[1])){
    const x=g[1], right=x+g[3], last=runs.at(-1);
    if(!last||x-last.right>13)runs.push({x,right,s:g[0]});
    else{last.s+=g[0];last.right=Math.max(last.right,right);}
   }
   return runs.map(c=>({...c,s:c.s.replace(/\s/g,'')}));
  };
  const table=lines.map(cells);
  const headerAt=table.findIndex(r=>r.length>=3&&/^(계정명|계정과목)$/.test(r[0].s)&&r.slice(1).every(c=>/^\d{4}[-.]\d{2}[-.]\d{2}$/.test(c.s)));
  const leading=table.slice(0,headerAt>=0?headerAt:Math.min(table.length,18));
  const title=leading.find(c=>c.some(z=>/^단위[:：]/.test(z.s)));
  if(title){
   const unitCell=title.find(c=>/^단위[:：]/.test(c.s));
   const section=pdfTitle[norm(title[0].s)]||null, unit=unitCell?.s.match(/^단위[:：](천원|원|백만원)$/)?.[1];
   active=null;
   // Exact detailed statements only. Rounded front-page summaries/ratios are not sources.
   if(!section||!unit||headerAt<0)continue;
   if(sections.has(section))throw Error('동일한 상세 재무표가 두 번 나옵니다. 개별 또는 연결 한 종류만 포함한 보고서를 사용하세요.');
   sections.add(section);active={section,unit,last:pJ(pj)};
  }else if(active&&active.last!==pj)active=null;
  if(!active||headerAt<0)continue;
  active.last=pJ(pj);
  const {section,unit}=active;const head=table[headerAt].slice(1);
  const colBounds=head.map(c=>c.right+Math.min(29,head.length>1?(head[1].x-head[0].x)*.28:29));
  const minX=head[0].x-Math.min(40,(head[1]?.x-head[0].x||108)*.35);
  const out=[[ '단위: '+unit ], ['계정명',...head.map(h=>h.s)]];
  const refs=[null,null], positions=[null,null];
  for(let j=headerAt+1;j<table.length;j++){
   const row=table[j], label=row[0];
   if(!label||label.x>=minX||!/[가-힣]/.test(label.s)||/단위|COPYRIGHT|감사의견|출처/i.test(label.s))continue;
   const amounts=Array(head.length).fill('');
   let valid=true;
   for(const c of row.slice(1)){
    if(c.x<minX){valid=false;break;}
    const idx=colBounds.findIndex(x=>c.right<=x+1);
    if(idx<0||amounts[idx]||!(/^(?:[-–—]|[+\-−]?(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d+)?|\([\d,.]+\))$/.test(c.s))){valid=false;break;}
    amounts[idx]=c.s;
   }
   if(!valid||!amounts.some(x=>number(x)!==null))continue;
   out.push([label.s,...amounts]);refs.push('p. '+(pj+1)+' · '+label.s);positions.push(label.x);
  }
  if(out.length>2)parts.push({name:GROUPS[section],rows:out,refs,positions,pdf:true,page:pj+1});
 }
 if(!parts.length)throw Error('지원되는 상세 재무표 텍스트를 찾지 못했습니다. 스캔 PDF는 추정하지 않습니다. 직접 입력해 주세요.');
 return parts;
}
function number(v){
 if(typeof v==='number')return Number.isFinite(v)?v:null;
 const t=String(v??'').normalize('NFKC').trim().replace(/\u2212/g,'-').replace(/[\s\u00a0]/g,'');
 if(!t||/^[-–—]$/.test(t))return null;
 const par=t.startsWith('(')&&t.endsWith(')'), p=par?t.slice(1,-1):t;
 if(!/^[+-]?(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d+)?$/.test(p)||par&&/^[+-]/.test(p))return null;
 const n=+p.replace(/,/g,'')*(par?-1:1);
 return Number.isFinite(n)&&Math.abs(n)<=1e15?n:null;
}
let extracted=[]
function parseSheets(parts){
let out=[]
for(const part of parts){
 const unit=part.rows[0][0].split(' ')[1],scale={'원':1e8,'천원':1e5,'백만원':100}[unit]
 const periods=part.rows[1].slice(1),idx=periods.indexOf([...periods].sort().at(-1))+1
 for(const row of part.rows.slice(2)){
 const field=({매출액:'sales',이익잉여금:'ret',가지급금:'adv'})[norm(row[0])],amt=number(row[idx])
 if(!field||amt==null||!scale||field!=='ret'&&amt<0||Math.abs(amt/scale)>1e6)continue
 if(field==='sales'?part.name!=='손익계산서':part.name!=='재무상태표')continue
 out.push({field,unit,amt,label:row[0],period:periods[idx-1],page:part.page,value:+(amt/scale).toFixed(8)})
 }}
return out.filter(a=>out.filter(b=>b.field===a.field).length===1)}
async function readPDF(file){
if(!file)return;const id=d.id,state=$('readState');if(!/\.pdf$/i.test(file.name)||file.size>50e6){state.textContent='50MB 이내 PDF 파일을 선택하세요.';return}
state.textContent='상세 재무표를 읽는 중입니다…';let doc
try{
const pdf=await import('./vendor/pdf.min.mjs');pdf.GlobalWorkerOptions.workerSrc=new URL('./vendor/pdf.worker.min.mjs',document.baseURI).href
doc=await pdf.getDocument({data:new Uint8Array(await file.arrayBuffer()),cMapUrl:new URL('vendor/cmaps/',document.baseURI).href,cMapPacked:true,isEvalSupported:false}).promise
let pages=[]
for(let n=1;n<=doc.numPages;n++){let page=await doc.getPage(n),t=await page.getTextContent();pages.push(t.items.filter(g=>g.str).map(g=>[g.str,g.transform[4],g.transform[5],g.width]));page.cleanup()}
if(d?.id!==id||sub!==0||!state.isConnected)return
extracted=parseSheets(pdfParts(pages));if(!extracted.length)throw Error()
state.textContent='인식한 값을 확인하고 적용하세요.'
modal('추출 항목 확인','<p class="break">'+esc(file.name)+'<br>적용 기업　'+esc(d.name)+'</p><small>같은 회사의 자료인지 확인한 후, 원문과 일치하는 항목만 선택하세요. 선택한 값은 기존 입력을 교체합니다.</small>'+extracted.map((a,i)=>'<div class="line"><label><input type="checkbox" style="width:auto" id="f'+i+'"> '+esc(a.label)+'　'+money(a.value)+'</label><br><small>'+a.page+'쪽 · '+esc(a.period)+' · '+a.amt.toLocaleString('ko-KR')+a.unit+'</small></div>').join('')+btn('Check','선택한 값 적용','usePDF()','primary space'))
}catch(e){state.textContent='인식 가능한 상세 재무표를 찾지 못했습니다. 스캔·보호 문서, 표 형식과 단위를 확인하고 직접 입력해 주세요.'}finally{if(doc)doc.destroy()}}
function usePDF(){let a=extracted.filter((v,i)=>$('f'+i).checked);if(!a.length)return alert('적용할 항목을 선택하세요.');a.forEach(t=>d[t.field]=String(t.value));d.pdfRef='PDF 확인 · '+a.map(t=>t.period+' '+t.label+' '+t.page+'쪽').join(' / ');save();closeM();detail();toast('선택 항목을 반영했습니다.')}
