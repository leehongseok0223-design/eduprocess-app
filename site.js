'use strict';
const screenshot=name=>name+'.png?v=137-ui';
const pages = {
  animation:['주차별로 학습자가 마지막으로 참여한 활동을 재생하는 화면','왼쪽 학습 흐름에서 학습 애니메이션을 선택하고, 재생을 눌러 시간에 따른 변화를 살펴보세요.'],
  heatmap:['학습자와 활동별로 기록된 시간을 색으로 표시한 히트맵','같은 활동에 머문 시간이 학습자마다 어떻게 다른지 색으로 비교하세요.'],
  sheet:['Claude Code 대화 옆에 테스트 기록을 제외한 24행과 다운로드 버튼이 보이는 전처리 시트','가상 수업 기록 27행 중 3행을 제외한 예시입니다. 승인 후 ‘다운로드’를 누르면 남은 24행이 Excel로 저장됩니다.'],
  'example-map':['8명이 자료를 본 뒤 6명은 강의를 듣고 2명은 퀴즈에 응시한 학습 흐름'],
  comparison:['두 집단의 학습 경로와 실제 이동 횟수를 나란히 보여주는 화면','같은 활동 뒤에 A와 B에서 자주 이어진 행동을 비교하세요.'],
  flow:['수학 수업 예제의 전체 전이 10개가 보이는 학습 흐름 지도','수학 수업 예제에서 현재 맵의 연결 10개를 모두 표시합니다.'],
  'flow-main':['같은 수학 수업 맵에서 주요 전이 9개만 보여주는 화면','각 활동에서 가장 자주 들어오고 나가는 연결을 남기면 10개 중 9개가 보입니다.'],
  variants:['수학 수업 120개 케이스에서 찾아낸 학습 경로 9가지','같은 순서로 활동한 케이스를 묶어 경로별 횟수와 비율을 살펴보세요.'],
  transitions:['출발 활동과 도착 활동별로 전이 건수와 전이 확률을 정리한 표','한 활동 다음에 무엇을 했는지 이동 횟수, 확률, 시간으로 비교하세요.'],
  cases:['케이스별 활동 시간과 선택한 날의 개별 기록','타임라인에서 날짜를 골라 그날의 활동을 순서대로 확인하세요.'],
  gallery:['학습자별로 활동 순서를 색으로 구분한 시각화 모음집','시각화 모음집에서 학습자별 행동 순서를 선택하면 활동을 색으로 구분해 볼 수 있습니다.'],
  activity:['한 활동을 선택했을 때 참여한 케이스와 발생 횟수를 보여주는 화면','활동을 선택해 케이스별 횟수를 확인하세요.'],
  individual:['선택한 케이스의 활동 순서와 활동별 횟수','한 케이스에서 어떤 활동이 반복되는지 살펴보세요.'],
  learners:['활동 수와 이벤트 수를 기준으로 그린 학습자 분포','학습자마다 활동의 종류와 횟수가 어떻게 다른지 살펴보세요.']
};
const dialog=document.querySelector('#viewer');

// Each preview has its own set of tabs. The images share one full-screen viewer.
function tabGroup(selector, panel, onSelect) {
  const tablist=document.querySelector(selector);
  const tabs=[...tablist.querySelectorAll('[role="tab"]')];
  function select(button){
    for(const tab of tabs){
      tab.tabIndex=tab===button?0:-1;
      tab.setAttribute('aria-selected',String(tab===button));
    }
    panel.setAttribute('aria-labelledby',button.id);
    onSelect(button);
  }
  tabs.forEach((button,index)=>{
    button.addEventListener('click',()=>select(button));
    button.addEventListener('keydown',e=>{
      const vertical=tablist.getAttribute('aria-orientation')==='vertical';
      const n=tabs.length;
      const next={
        [vertical?'ArrowUp':'ArrowLeft']:(index+n-1)%n,
        [vertical?'ArrowDown':'ArrowRight']:(index+1)%n,
        Home:0,End:n-1
      }[e.key];
      if(next===undefined)return;
      e.preventDefault();
      tabs[next].focus();
      select(tabs[next]);
    });
  });
  return select;
}

const frame=dialog.querySelector('.viewer-image');
const full=frame.querySelector('img');
const zoom=dialog.querySelector('#zoom');
function setZoom(original){
  frame.classList.toggle('zoomed',original);
  zoom.textContent=original?'화면에 맞추기':'원본 크기';
  const left=original&&frame.dataset.focus==='sheet'?Math.max(0,full.clientWidth*.35-frame.clientWidth/2):0;
  frame.scrollTo(left,0);
  updateZoomButton();
}
function updateZoomButton(){
  if(dialog.open)zoom.hidden=!frame.classList.contains('zoomed')&&full.clientWidth>=full.naturalWidth;
}
full.addEventListener('load',updateZoomButton);
window.addEventListener('resize',updateZoomButton);
function enableViewer(image, button, detail) {
  function enlarge(){
    full.src=detail?screenshot(detail):image.src;
    full.alt=detail?pages[detail][0]:image.alt;
    frame.dataset.focus=detail||'';
    setZoom(false);
    dialog.setAttribute('aria-label',button.getAttribute('aria-label'));
    dialog.showModal();
    updateZoomButton();
  }
  button.addEventListener('click',enlarge);
  image.addEventListener('click',enlarge);
}
zoom.addEventListener('click',()=>setZoom(!frame.classList.contains('zoomed')));
dialog.querySelector('#close-viewer').addEventListener('click',()=>dialog.close());
dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close();});
const heroPanel=document.querySelector('#hero-panel');
const heroImage=heroPanel.querySelector('img');
tabGroup('.hero-tools',heroPanel,button=>{
  const name=button.dataset.id;
  heroImage.alt=pages[name][0];
  heroImage.src=screenshot(name);
  heroPanel.querySelector('figcaption span').textContent=name==='sheet'?'가상 수업 기록 · 모의 AI 응답':'Eduprocess · 예제 화면';
});
enableViewer(heroImage,document.querySelector('#enlarge-hero'));
enableViewer(document.querySelector('.install-preview img'),document.querySelector('#enlarge-install'),'sheet');
const panel=document.querySelector('#panel');
const image=document.querySelector('#preview');
const flowOptions=panel.querySelector('.flow-options');
const views=[...flowOptions.querySelectorAll('button')];
function showPreview(name){
  const [alt,description]=pages[name];
  image.alt=alt;
  if(image.getAttribute('src')!==screenshot(name))image.src=screenshot(name);
  panel.querySelector('figcaption').textContent=description;
  for(const view of views)view.setAttribute('aria-pressed',String(view.dataset.view===name));
}
for(const view of views)view.addEventListener('click',()=>showPreview(view.dataset.view));
const selectPreview=tabGroup('.switcher',panel,button=>{
  const name=button.dataset.id;
  document.querySelector('#panel-title').textContent=name==='sheet'?'전처리 · 모의 AI 응답':'수학 수업 · '+button.textContent;
  flowOptions.hidden=name!=='flow';
  showPreview(name);
});
const selectFlow=()=>selectPreview(document.querySelector('#tab-flow'));
selectFlow();
document.querySelector('#compare-flow').addEventListener('click',selectFlow);
enableViewer(image,document.querySelector('#enlarge'));

// The walkthrough uses packaged screenshots. Switching tools never calls an AI.
const story=document.querySelector('#story-panel');
const storyImage=document.querySelector('#story-image');
const steps=document.querySelector('.steps');
const tools=[...document.querySelectorAll('[data-tool]')];
const advance=document.querySelector('#next-step');
const copyRequest=document.querySelector('#copy-request');
const setupLink=document.querySelector('.setup-link');
setupLink.addEventListener('click',()=>{document.querySelector('#ai-setup').open=true;});
const detail=document.querySelector('#mobile-instruction');
const compact=matchMedia('(max-width: 900px)');
const syncOrientation=()=>steps.setAttribute('aria-orientation',compact.matches?'horizontal':'vertical');
syncOrientation();
compact.addEventListener('change',syncOrientation);
let active=document.querySelector('#step-clean');
let provider=tools[0];

function updateStory(button){
  active=button;
  const connecting=button.dataset.id==='connect';
  setupLink.hidden=!connecting;
  copyRequest.hidden=button.dataset.id!=='clean';
  const name=provider.textContent;
  const files={
    connect:[provider.dataset.tool+'-home','내 AI 연결 · '+name,'전처리 시작 화면에서 '+name+'를 선택한 상태와 파일 선택 버튼'],
    clean:[provider.dataset.tool+'-preview','제외할 3행 미리보기',name+'에 요청한 뒤 작업표에서 TEST-01의 3행이 노란색으로 표시된 승인 전 화면'],
    save:[provider.dataset.tool==='codex'?'codex-sheet':'sheet','현재 시트 24행 · Excel 저장',name+' 대화 옆에 승인한 24행과 시트 도구 모음의 다운로드 버튼이 보이는 화면'],
    review:['column-review','승인한 24행 · 열 역할 확인','케이스 ID, 활동명, 시작과 종료 시각을 지정한 24행의 작업표와 확정하고 맵 보기 버튼'],
    map:['example-map','프로세스 맵 · 8개 케이스','자료 열람 8회가 강의 시청 6회와 퀴즈 응시 2회로 갈라졌다가 모두 과제 제출로 이어지는 지도']
  };
  const [file,title,alt]=files[button.dataset.id];
  storyImage.alt=alt;
  storyImage.src=screenshot(file);
  document.querySelector('#story-title').textContent=title;
  // Keep one copy of the instructions in the markup, including the example prompt.
  detail.textContent=button.querySelector('.instruction').textContent;
  const next=button.nextElementSibling;
  advance.querySelector('span').textContent=next?next.querySelector('strong').textContent:'처음부터';
}
const selectStep=tabGroup('.steps',story,updateStory);
enableViewer(storyImage,document.querySelector('#enlarge-story'));
for(const tool of tools){
  tool.addEventListener('click',()=>{
    if(tool===provider)return;
    provider=tool;
    tools.forEach(other=>other.setAttribute('aria-pressed',String(other===tool)));
    selectStep(active);
  });
}
advance.addEventListener('click',()=>selectStep(active.nextElementSibling||steps.firstElementChild));
let resetCopy;
copyRequest.addEventListener('click',async()=>{
  if(active.dataset.id!=='clean')selectStep(document.querySelector('#step-clean'));
  const prompt=document.querySelector('#request').textContent;
  const label=copyRequest.querySelector('span');
  clearTimeout(resetCopy);
  try{
    await navigator.clipboard.writeText(prompt);
    label.textContent='복사 완료';
  }catch{
    selectStep(document.querySelector('#step-clean'));
    const text=compact.matches?detail.firstChild:document.querySelector('#request').firstChild;
    const from=text.data.indexOf(prompt);
    const selection=window.getSelection();
    selection.setBaseAndExtent(text,from,text,from+prompt.length);
    label.textContent='선택한 문장을 복사하세요';
  }
  resetCopy=setTimeout(()=>{label.textContent='요청 복사';},3000);
});
selectStep(active);
advance.hidden=false;
document.querySelector('.journey').classList.add('interactive');

const repo='leehongseok0223-design/eduprocess-app';
const hosts='https://github.com/'+repo+'/releases/download/';
const programs={
  arm:['Eduprocess-Mac-arm64.zip','Eduprocess-update.json'],
  windows:['Eduprocess-Windows-x64.exe','Eduprocess-update-direct-windows-x64.json']
};
const packages=[...document.querySelectorAll('[data-platform]')];
const downloads=[...document.querySelectorAll('.actions [data-download]')];
const guideButtons=[...document.querySelectorAll('button[data-os]')];
const current='v1.3.8';
let manual=false;
function guide(os){
  guideButtons.forEach(b=>{
    const active=b.dataset.os===os;
    b.setAttribute('aria-pressed',String(active));
    document.querySelector('#'+b.dataset.os+'-guide').hidden=!active;
  });
}
guideButtons.forEach(b=>b.onclick=()=>{manual=true;guide(b.dataset.os);});
[...packages,...downloads,...document.querySelectorAll('[data-store]')].forEach(a=>a.onclick=()=>{
  manual=true;
  guide((a.dataset.platform||a.dataset.download)==='arm'?'mac':'windows');
});
function recommend(id){
  const selected=id==='store'?document.querySelector('.package[data-store]'):packages.find(a=>a.dataset.platform===id);
  if(!selected||manual)return;
  selected.classList.add('recommended');
  selected.querySelector('strong').insertAdjacentHTML('beforeend','<small class="pick">추천</small>');
  const link=id==='store'?document.querySelector('.actions [data-store]'):downloads.find(a=>a.dataset.download===id);
  if(link)link.classList.add('preferred');
}
async function platform(){
  const info=navigator.userAgentData;
  const platform=info?.platform||navigator.platform;
  if(info?.mobile||/iPad|iPhone|iPod|Android/.test(navigator.userAgent)||(/Mac/.test(platform)&&navigator.maxTouchPoints>1))return;
  const win=/^Win/.test(platform);
  if(/^Mac/i.test(platform))guide('mac');
  if(!win&&!/^Mac/i.test(platform))return;
  // Recommend the M-series package only when the browser confirms the chip.
  let arch,bits;
  try{
    const details=await info.getHighEntropyValues(['architecture','bitness']);
    arch=details.architecture;bits=details.bitness;
  }catch{}
  if(win){
    if((arch==='x86'&&bits==='64')||(!arch&&/Win64; x64/.test(navigator.userAgent)))recommend('store');
  }else if(arch==='arm')recommend('arm');
}
function compareVersion(a,b){
  const left=a.slice(1).split('.').map(Number),right=b.slice(1).split('.').map(Number);
  return left[0]-right[0]||left[1]-right[1]||left[2]-right[2];
}
function complete(entry){
  const tag=entry?.tag_name;
  if(typeof tag!=='string'||!/^v(?:0|[1-9]\d{0,5})(?:\.(?:0|[1-9]\d{0,5})){2}$/.test(tag)||compareVersion(tag,current)<0||
    entry.draft!==false||typeof entry.prerelease!=='boolean'||!Array.isArray(entry.assets))return false;
  // The pinned release has verified manual downloads. Only promote a newer
  // release automatically when both in-app update manifests are also present.
  const required=['SHA256SUMS.txt',...Object.values(programs).flatMap(files=>tag===current?[files[0]]:files)];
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
    document.querySelector('#release-notes').href='https://github.com/'+repo+'/releases/tag/'+latest.tag_name;
    document.querySelectorAll('[data-version]').forEach(s=>s.textContent=(latest.prerelease?'시험판 ':'')+latest.tag_name);
    document.querySelectorAll('[data-beta]').forEach(s=>s.hidden=!latest.prerelease);
  }catch{}
}
platform();
releases();
