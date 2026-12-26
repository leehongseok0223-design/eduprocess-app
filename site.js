'use strict';
const pages = {
  flow:['수학 수업의 여러 활동을 화살표로 연결한 전체 흐름 지도','진단 평가부터 문제 풀이까지, 학생들이 자주 오간 활동을 따라가 보세요.'],
  activity:['한 활동을 선택했을 때 참여한 케이스와 발생 횟수를 보여주는 화면','활동을 선택하면 누가 그 활동을 몇 번 했는지 볼 수 있어요.'],
  individual:['선택한 케이스의 활동 순서와 활동별 횟수','한 사람의 기록에서 어떤 활동이 반복되는지 살펴보세요.'],
  learners:['활동 수와 이벤트 수를 기준으로 그린 학습자 분포','학습자마다 활동의 종류와 횟수가 어떻게 다른지 살펴보세요.']
};
const image = document.querySelector('#preview');
const buttons = Array.from(document.querySelectorAll('[role="tab"]'));
const caption = document.querySelector('figcaption');
const panel = document.querySelector('#panel');
const dialog = document.querySelector('#viewer');

function show(button) {
  buttons.forEach(other=>{
    other.tabIndex=other===button?0:-1;
    other.setAttribute('aria-selected',String(other===button));
  });
  const name=button.dataset.id;
  const [alt,description]=pages[name];
  image.alt=alt;
  image.src=name+'.png';
  caption.textContent=description;
  panel.setAttribute('aria-labelledby',button.id);
}
buttons.forEach((button,index)=>{
  button.addEventListener('click',()=>show(button));
  button.addEventListener('keydown',e=>{
    const n=buttons.length;
    const next={ArrowLeft:(index+n-1)%n,ArrowRight:(index+1)%n,Home:0,End:n-1}[e.key];
    if(next===undefined)return;
    e.preventDefault();
    buttons[next].focus();
    show(buttons[next]);
  });
});
function enlarge() {
  const full=dialog.querySelector('img');
  full.src=image.src;
  full.alt=image.alt;
  dialog.showModal();
}
document.querySelector('#enlarge').addEventListener('click',enlarge);
image.addEventListener('click',enlarge);
dialog.addEventListener('click',e=>{if(e.target===dialog||e.target.closest('button'))dialog.close();});

const repo = 'leehongseok0223-design/eduprocess-app';
const archive = 'Eduprocess-Mac-arm64.zip';
const releaseNote = document.querySelector('#release-note');
function presentRelease({tag_name,assets,prerelease}) {
  if(!/^v(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/.test(tag_name)||!Array.isArray(assets))return false;
  const url='https://github.com/'+repo+'/releases/download/'+tag_name+'/'+archive;
  const pkg=assets.find(a=>a.name===archive&&a.state==='uploaded'&&a.size>0&&a.browser_download_url===url);
  if(!pkg||!/^sha256:[a-f0-9]{64}$/.test(pkg.digest))return false;
  const beta=prerelease?'시험판 ':'';
  document.querySelectorAll('[data-download]').forEach(a=>{
    a.href=url;
    a.querySelector('span').textContent='Mac용 다운로드';
    a.querySelector('use').setAttribute('href','#download');
  });
  document.querySelectorAll('[data-version]').forEach(span=>span.textContent=beta+tag_name);
  document.querySelectorAll('[data-beta]').forEach(el=>el.hidden=!prerelease);
  document.querySelector('#digest').textContent=pkg.digest.slice(7);
  document.querySelector('.checks').hidden=false;
  releaseNote.textContent=beta+tag_name+' · ZIP · '+(pkg.size/1048576).toFixed(1)+' MB';
  return true;
}
async function releases(){
  try{
    const response=await fetch('https://api.github.com/repos/'+repo+'/releases?per_page=20',{
      credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(6000)
    });
    if(!response.ok)throw Error('release feed');
    const entries=await response.json();
    if(entries.some(r=>!r.draft&&presentRelease(r)))return;
    releaseNote.textContent='첫 공개 버전을 준비하고 있습니다.';
  }catch{
    releaseNote.textContent='버전 정보를 불러오지 못했습니다. GitHub에서 공개 버전을 확인해 주세요.';
  }
}
releases();
