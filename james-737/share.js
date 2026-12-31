function posterButtons(){return '<a class="btn" target="_blank" rel="noopener" href="referral.jpg">리퍼럴 지도 크게 보기</a><a class="btn" href="referral.jpg" download="James_BNI_Referral.jpg">이미지 저장</a>'}
function landing(){
 $('main').innerHTML=`
 <div class="intro">
 <article class="introText">
 <div class="signature">JAMES KIM　 /　 BNI UNION</div>
 <h1>우리 회사의 가업승계,<br><strong>무엇부터 준비할까요?</strong></h1>
 <p>대표님의 경영기간과 후계자의 준비 상황을 살펴보고, 승계 시점에 따라 가족이 마련할 자금을 비교해 보세요.</p>
 <div class="row actions"><button class="gold" onclick="tryDemo()">${ic('ChartNoAxesColumn')} 가상 사례로 계산하기</button><button onclick="go(1)">${ic('Search')} 737개 업종 검색</button></div>
 <div class="byline">James Kim　·　MetLife 법인보험 컨설턴트</div>
 </article>
 <figure><a href="referral.jpg" target="_blank" rel="noopener" aria-label="James의 리퍼럴 지도 원본 새 창에서 열기"><img src="referral.jpg" alt="James가 찾는 최고의 리퍼럴 한눈에 보기. 세무사, 회계사, 법률 및 금융 전문가와 기업 대표를 연결하는 지도"></a>
 <figcaption><a href="referral.jpg" rel="noopener" target="_blank">${ic('Search')} 원본 크게 보기</a><a href="referral.jpg" download="James_BNI_Referral.jpg">${ic('Download')} 이미지 저장</a></figcaption></figure>
 </div>
 <div class="paths">${[['BookOpen','개정 전후 비교','증여일에 따라 달라지는 경영기간과 사후관리 요건을 확인합니다.',3],['Building2','가업승계 상담실','가상 기업 세 곳을 살펴보고 고객용 요약과 PPT를 만듭니다.',0],['Handshake','BNI 파트너 소개','파트너별 소개 문구를 골라 복사하고 30초 발표문을 준비합니다.',2]].map(([icon,title,body,id])=>'<button onclick="go('+id+')"><span>'+ic(icon)+'</span><div><b>'+title+'</b><p>'+body+'</p></div></button>').join('')}</div>
 <p class="muted space">모든 사례는 가상입니다. 실명이나 실제 재무자료를 입력하지 마세요. 세제 적용 여부는 전문가와 확인하세요.</p>`
}
function tryDemo(){let i=rows.findIndex(x=>x.id==='1');go(0);if(i<0)return;edit(i);sub=1;detail();scrollTo(0,0)}
async function sharePage(){const url=new URL('./',location.href).href;try{if(navigator.share){await navigator.share({title:'JAMES 737 · 가업승계와 BNI 소개',url});return}await navigator.clipboard.writeText(url);toast('공유 링크를 복사했습니다.')}catch(e){if(e.name!=='AbortError')modal('공유 링크','<p>아래 주소를 복사하세요. 기업별 입력값은 공유되지 않습니다.</p><input readonly onclick="this.select()" value="'+esc(url)+'">')}}
document.querySelector('.brand').onclick=()=>go(4)
