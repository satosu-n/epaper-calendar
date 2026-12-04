// 自動更新（12/5、v15）
// GitHubの version.json の番号が、このページの番号（index.html の <meta name="epc-version">）と違っていたら、
// 誰もさわっていないとき（最後に触ってから3分半以上、入力画面を閉じている）に自分で読み直す。
// 本体（index.html の大きなスクリプト）とは別のファイルにしてあるので、本体を壊した版を出しても、
// これが動いていれば、直した版を出したときに自動で戻る。ここは小さく、めったに変えない。
(function(){
  var CHECK=600000;          // 10分ごとに番号を見に行く
  var IDLE=210000;           // 最後に触ってから3分半（「3分で今日に戻る」より後）
  var RETRY=1800000;         // 同じ番号での読み直しは30分あけ、3回まで（読み直しがくり返し続かないように）
  var MAXTRY=3;
  var meta=document.querySelector('meta[name="epc-version"]');
  var mine=meta?meta.content:'';
  var last=Date.now();
  ['pointerdown','touchstart','click','keydown'].forEach(function(t){
    document.addEventListener(t,function(){last=Date.now()},true);
  });
  // 画面下の右に、今の版の番号を小さく出す
  function showVer(extra){
    var el=document.getElementById('ver');
    if(el)el.textContent='v'+mine+(extra||'');
  }
  function get(k){try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}}
  function set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
  function busy(){
    var p=document.getElementById('paper');
    if(p&&p.classList.contains('adding'))return true; // 入力画面を開いている
    var a=document.activeElement;
    if(a&&(a.tagName==='INPUT'||a.tagName==='TEXTAREA'))return true;
    return Date.now()-last<IDLE;
  }
  function check(){
    if(!mine)return;
    fetch('version.json?t='+Date.now(),{cache:'no-store'})
      .then(function(r){return r.json()})
      .then(function(j){
        var v=String(j.v||'');
        if(!v||v===mine){set('epc-upd',null);showVer();return}
        showVer(' → v'+v); // 新しい版がある（さわっていないときに読み直す）
        if(busy())return;
        var s=get('epc-upd')||{};
        if(s.v!==v)s={v:v,n:0,t:0};
        if(s.n>=MAXTRY||Date.now()-s.t<RETRY)return;
        s.n++;s.t=Date.now();set('epc-upd',s);
        // URLに毎回違う印を付けて、古い index.html を使い回さないようにする（接続先などの #… はそのまま）
        location.replace(location.pathname+'?u='+Date.now()+location.hash);
      })
      .catch(function(){}); // 通信できないときは次の回に
  }
  showVer();
  setTimeout(check,30000);
  setInterval(check,CHECK);
})();
