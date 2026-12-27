/* 홈페이지 연결 (홈페이지 쪽). 게임을 화면에 띄우고 서버 함수와 이어 준다.
   const g = open1stGame({ mount, html, init, loadSet, save, exit })
     mount    게임이 들어갈 빈 요소 (화면 전체를 덮는 자리)
     html     play/<게임>.html 의 내용(문자열)
     init     () => Promise<game_init 결과>
     loadSet  (key) => Promise<세트 HTML 문자열>
     save     (ev)  => Promise<game_save 결과>
     exit     () => void   「← 홈페이지」를 눌렀을 때
   g.close() 로 닫는다. 로그인 정보는 게임 안으로 넘기지 않는다 */
function open1stGame({mount,html,init,loadSet,save,exit}){
  let f=null,closed=false;
  const send=(w,o)=>{if(!closed&&f&&f.contentWindow===w)w.postMessage(Object.assign({hp:1},o),'*')};
  const wait=ms=>new Promise(r=>setTimeout(r,ms));
  /* 인터넷이 잠깐 끊긴 것은 세 번까지 다시 한다. 서버가 거절한 것(e.final)은 다시 하지 않는다 */
  async function keep(job){for(let n=0;;n++){try{return await job()}catch(e){if((e&&e.final)||n>=2)throw e;await wait(1200*(n+1))}}}
  const why=e=>e&&e.final&&e.message?String(e.message):'인터넷 연결을 확인해 주세요.';
  async function on(e){
    const d=e.data;if(closed||!f||e.source!==f.contentWindow||!d||d.hp!==1)return;const w=e.source;
    if(d.t==='ready'){try{send(w,{t:'init',data:await keep(init)})}catch(x){send(w,{t:'init-no',reason:why(x)})}}
    else if(d.t==='set'){try{send(w,{t:'ok',id:d.id,value:await keep(()=>loadSet(String(d.key)))})}catch(x){send(w,{t:'no',id:d.id,reason:why(x)})}}
    else if(d.t==='save'){try{send(w,{t:'ok',id:d.id,value:await keep(()=>save(d.ev))})}catch(x){send(w,{t:'no',id:d.id,reason:why(x)})}}
    else if(d.t==='reload')mountGame();
    else if(d.t==='exit'){close();if(exit)exit()}
  }
  function mountGame(){if(f)f.remove();f=document.createElement('iframe');f.title='학습 게임';f.setAttribute('sandbox','allow-scripts');f.allow='autoplay; fullscreen';f.style.cssText='display:block;width:100%;height:100%;border:0;background:#0b1020';f.srcdoc=html;mount.replaceChildren(f)}
  function close(){if(closed)return;closed=true;removeEventListener('message',on);if(f)f.remove();f=null}
  addEventListener('message',on);mountGame();
  return{close};
}

/* 게임 다섯 개. 로그인하지 않은 화면은 서버를 부르지 않고 이 목록으로 그린다 */
const GAMES_1ST=[
  {game:'sci',subject:'통합과학',title:'138억 년의 기억',units:33,line:'우주의 기억을 지우는 널에게서 33조각을 되찾는 여정'},
  {game:'chem',subject:'고2 화학',title:'연금술사의 비법책',units:12,line:'견습생 니아와 되찾는 비법책 12장'},
  {game:'en',subject:'물질과 에너지',title:'엔트로피아',units:12,line:'꺼진 열두 신전에 다시 불을 밝히는 이야기'},
  {game:'m1',subject:'중1 과학',title:'어쩌다 무인도',units:17,line:'과학으로 섬을 키우고 집으로 돌아가는 17일'},
  {game:'m2',subject:'중2 과학',title:'사이언몬 파라다이스',units:24,line:'사이언몬 72마리를 찾아 채우는 하늘 섬 도감'}];

/* 설명만 보기. 시작 단추는 눌리지 않고, 게임·문제 자료는 받지 않는다
   const v = show1stIntro({ mount, html, note, back })
     html   intro/<게임>.html 의 내용(문자열)
     note   단추 자리에 적을 말 (20자까지)
     back   「← 게임 목록」을 눌렀을 때 */
function show1stIntro({mount,html,note,back}){
  let f=document.createElement('iframe');f.title='게임 소개';f.setAttribute('sandbox','allow-scripts');f.style.cssText='display:block;width:100%;height:100%;border:0;background:#0b1020';
  const on=e=>{const d=e.data;if(!f||e.source!==f.contentWindow||!d||d.hp!==1)return;
    if(d.t==='intro'&&note)e.source.postMessage({hp:1,t:'note',text:String(note)},'*');else if(d.t==='back'){close();if(back)back()}};
  function close(){if(!f)return;removeEventListener('message',on);f.remove();f=null}
  addEventListener('message',on);f.srcdoc=html;mount.replaceChildren(f);return{close};
}
if(typeof module!=='undefined')module.exports={open1stGame,show1stIntro,GAMES_1ST};
