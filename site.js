'use strict';
const pages = {
  animation:['주차별로 학습자가 마지막으로 참여한 활동을 재생하는 화면','왼쪽 학습 흐름에서 학습 애니메이션을 선택하고, 재생을 눌러 시간에 따른 변화를 살펴보세요.'],
  heatmap:['학습자와 활동별로 기록된 시간을 색으로 표시한 히트맵','같은 활동에 머문 시간이 학습자마다 어떻게 다른지 색으로 비교하세요.'],
  sheet:['정리할 데이터를 여러 열의 조건으로 거르는 전처리 시트','열 머리글을 눌러 값을 찾고, 필요한 항목만 선택하세요.'],
  comparison:['두 집단의 학습 경로와 실제 이동 횟수를 나란히 보여주는 화면','같은 활동 뒤에 A와 B에서 자주 이어진 행동을 비교하세요.'],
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
  image.src=name+'.png?v=131';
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

const repo='leehongseok0223-design/eduprocess-app';
const hosts='https://github.com/'+repo+'/releases/download/';
const programs={
  arm:['Eduprocess-Mac-arm64.zip','Eduprocess-update.json'],
  intel:['Eduprocess-Mac-x64.zip','Eduprocess-update-mac-x64.json'],
  windows:['Eduprocess-Windows-x64.exe','Eduprocess-update-windows-x64.json']
};
const packages=[...document.querySelectorAll('[data-platform]')];
const downloads=[...document.querySelectorAll('.actions [data-download]')];
const guideButtons=[...document.querySelectorAll('button[data-os]')];
const current='v1.3.1';
let manual=false;
function guide(os){
  guideButtons.forEach(b=>{
    const active=b.dataset.os===os;
    b.setAttribute('aria-pressed',String(active));
    document.querySelector('#'+b.dataset.os+'-guide').hidden=!active;
  });
}
guideButtons.forEach(b=>b.onclick=()=>{manual=true;guide(b.dataset.os);});
[...packages,...downloads].forEach(a=>a.onclick=()=>{
  manual=true;
  guide((a.dataset.platform||a.dataset.download)==='windows'?'windows':'mac');
});
function recommend(id){
  const selected=packages.find(a=>a.dataset.platform===id);
  if(!selected||manual)return;
  selected.classList.add('recommended');
  selected.querySelector('strong').insertAdjacentHTML('beforeend','<small class="pick">추천</small>');
  const link=downloads.find(a=>a.dataset.download===id);
  if(link)link.classList.add('preferred');
}
async function platform(){
  const info=navigator.userAgentData;
  const platform=info?.platform||navigator.platform;
  if(info?.mobile||/iPad|iPhone|iPod|Android/.test(navigator.userAgent)||(/Mac/.test(platform)&&navigator.maxTouchPoints>1))return;
  const win=/^Win/.test(platform);
  if(win)guide('windows');
  if(!win&&!/^Mac/i.test(platform))return;
  // Some Mac browsers report Intel even on M chips. Offer both choices
  // when the browser does not expose a reliable architecture.
  let arch,bits;
  try{
    const details=await info.getHighEntropyValues(['architecture','bitness']);
    arch=details.architecture;bits=details.bitness;
  }catch{}
  if(win){
    if((arch==='x86'&&bits==='64')||(!arch&&/Win64; x64/.test(navigator.userAgent)))recommend('windows');
  }else if(arch==='arm')recommend('arm');
  else if(arch==='x86'&&bits==='64')recommend('intel');
}
function compareVersion(a,b){
  const left=a.slice(1).split('.').map(Number),right=b.slice(1).split('.').map(Number);
  return left[0]-right[0]||left[1]-right[1]||left[2]-right[2];
}
function complete(entry){
  const tag=entry?.tag_name;
  if(typeof tag!=='string'||!/^v(?:0|[1-9]\d{0,5})(?:\.(?:0|[1-9]\d{0,5})){2}$/.test(tag)||compareVersion(tag,current)<0||
    entry.draft!==false||typeof entry.prerelease!=='boolean'||!Array.isArray(entry.assets))return false;
  const required=['SHA256SUMS.txt',...Object.values(programs).flatMap(p=>p.slice(0,2))];
  return required.every(name=>entry.assets.some(a=>a?.name===name&&a.state==='uploaded'&&a.browser_download_url===hosts+tag+'/'+name&&
    Number.isSafeInteger(a.size)&&a.size>0&&a.size<=536870912&&typeof a.digest==='string'&&/^sha256:[a-f0-9]{64}$/.test(a.digest)));
}
async function releases(){
  // Static links in the HTML keep the last verified downloads usable when
  // GitHub's anonymous API quota is exhausted or JavaScript is disabled.
  try{
    const response=await fetch('https://api.github.com/repos/'+repo+'/releases?per_page=20',{
      credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(6500)
    });
    if(!response.ok)return;
    const entries=await response.json();
    if(!Array.isArray(entries))return;
    const latest=entries.filter(complete).sort((a,b)=>compareVersion(b.tag_name,a.tag_name))[0];
    if(!latest)return;
    const prefix=hosts+latest.tag_name+'/';
    for(const a of packages){
      const filename=programs[a.dataset.platform][0];
      const asset=latest.assets.find(pkg=>pkg.name===filename);
      a.href=prefix+filename;
      a.querySelector('.meta').textContent=filename.split('.').pop().toUpperCase()+' · '+(asset.size/1e6).toFixed(1)+' MB';
    }
    for(const link of downloads)link.href=prefix+programs[link.dataset.download][0];
    document.querySelector('#checksum').href=prefix+'SHA256SUMS.txt';
    document.querySelectorAll('[data-version]').forEach(s=>s.textContent=(latest.prerelease?'시험판 ':'')+latest.tag_name);
    document.querySelectorAll('[data-beta]').forEach(s=>s.hidden=!latest.prerelease);
  }catch{}
}
platform();
releases();
