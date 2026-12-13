(function () {
  "use strict";
  // Optional, explicit demo handoff; never changes the register or CSV export state.
  const API = "/api/entries";
  const MAP = "kural-demo-cloud-ids-v1";
  const L = {
    en:{title:"Demo cloud handoff",intro:"Only fictional test records named Demo … are eligible. Names, voice transcripts and notes are never uploaded.",record:"Select a fictional screening",empty:"Register a child named Demo Nilan first.",access:"Demo access code",confirm:"I confirm this is entirely fictional test data.",upload:"Upload selected demo",supervisor:"Open supervisor dashboard",ready:"Ready to upload explicitly.",done:"Demo record received by server. Local record and export status unchanged.",failed:"Upload failed. Local data is safe. Check access code and connection, then retry.",disabled:"Cloud demo not configured.",required:"Select a fictional record, enter the code and confirm.",offline:"Cloud upload needs internet. Local entry still works.",refresh:"Refresh eligible records"},
    ta:{title:"மாதிரி மேகப் பதிவேற்றம்",intro:"Demo என்று தொடங்கும் கற்பனைச் சோதனை பதிவுகள் மட்டுமே. பெயர், குரல் பதிவு, குறிப்புகள் அனுப்பப்படாது.",record:"கற்பனைப் பதிவைத் தேர்ந்தெடுக்கவும்",empty:"முதலில் Demo Nilan என்ற கற்பனைப் பதிவைச் சேர்க்கவும்.",access:"மாதிரி அணுகல் குறியீடு",confirm:"இது முழுவதும் கற்பனைச் சோதனைத் தரவு என உறுதி செய்கிறேன்.",upload:"மாதிரிப் பதிவை அனுப்பு",supervisor:"மேற்பார்வையாளர் பலகை",ready:"பதிவேற்றத் தயார்.",done:"மாதிரிப் பதிவு பெறப்பட்டது. உள்ளூர் பதிவு, CSV நிலை மாறவில்லை.",failed:"பதிவேற்றம் தோல்வி. உள்ளூர் பதிவு பாதுகாக்கப்பட்டுள்ளது. குறியீடு மற்றும் இணைப்பைச் சரிபார்க்கவும்.",disabled:"மேக மாதிரி அமைக்கப்படவில்லை.",required:"கற்பனைப் பதிவு, குறியீடு மற்றும் உறுதிப்படுத்தல் தேவை.",offline:"பதிவேற்ற இணையம் தேவை. உள்ளூர் பதிவு செயல்படும்.",refresh:"மாதிரிப் பட்டியலைப் புதுப்பி"}
  };
  const tr = () => L[document.getElementById("lang").value] || L.en;
  const eligible = e => e && /^Demo\s+\S/i.test(e.name||"") && e.screeningVersion==="phase1" &&
      Number.isInteger(e.age) && Number.isFinite(e.weight) && Number.isFinite(e.height) &&
      ["severe","moderate","review","incomplete","none"].includes(e.sam);
  const records = () => entries.filter(eligible);
  const getMap = () => {try{return JSON.parse(localStorage.getItem(MAP))||{};}catch{return {};}};
  async function init(){
    let info;
    try {
      const r=await fetch("/api/health",{cache:"no-store"});
      if(!r.ok || !(r.headers.get("content-type")||"").includes("application/json"))return;
      info=await r.json();
    } catch {return;}
    if(info.service!=="kural-demo-v1" || document.getElementById("kr-cloud"))return;
    const el=(tag,text)=>{const e=document.createElement(tag);if(text)e.textContent=text;return e;};
    const box=el("section");box.id="kr-cloud";box.style.cssText="grid-column:1/-1;background:#fff;border:1px solid #c3d1c6;border-radius:16px;padding:20px;margin:12px 0 24px;display:grid;gap:10px;";
    const title=el("h2"), intro=el("p"), rl=el("label"), select=el("select"), al=el("label"), code=el("input"), cl=el("label"), confirm=el("input"), ct=el("span"), send=el("button"), refresh=el("button"), link=el("a"), status=el("p");
    code.type="password";code.autocomplete="off";code.maxLength=256;
    confirm.type="checkbox";cl.append(confirm,ct);select.id="kr-cloud-record";rl.htmlFor=select.id;code.id="kr-cloud-token";al.htmlFor=code.id;
    send.type=refresh.type="button";send.className=refresh.className="pill";link.href="/supervisor";link.target="_blank";link.rel="noopener noreferrer";
    status.setAttribute("role","status");status.style.margin="0";
    select.style.cssText=code.style.cssText="width:100%;min-height:42px;padding:8px;border:1px solid #bccbbf;border-radius:8px;";
    box.append(title,intro,rl,select,refresh,al,code,cl,send,link,status);
    document.querySelector("main").append(box);
    let state="ready",busy=false;
    function fill(){
      const previous=select.value;select.replaceChildren();
      const option=el("option",tr().empty);option.value="";select.append(option);
      for(const e of records()){
        const o=el("option",e.name+" · "+e.age+" mo · "+e.date);o.value=String(e.id);select.append(o);
      }
      select.value=Array.from(select.options).some(o=>o.value===previous)?previous:"";
    }
    function update(){
      const s=tr();title.textContent=s.title;intro.textContent=s.intro;rl.textContent=s.record;al.textContent=s.access;ct.textContent=s.confirm;send.textContent=s.upload;refresh.textContent=s.refresh;link.textContent=s.supervisor;
      send.disabled=busy||!info.enabled||!navigator.onLine;status.textContent=s[!info.enabled?"disabled":!navigator.onLine?"offline":state];
      fill();
    }
    refresh.onclick=update;
    document.getElementById("lang").addEventListener("change",update);
    window.addEventListener("online",update);window.addEventListener("offline",update);
    new MutationObserver(fill).observe(document.getElementById("list"),{childList:true});
    send.onclick=async()=>{
      if(busy||!info.enabled||!navigator.onLine)return;
      const e=records().find(x=>String(x.id)===select.value);
      if(!e||!confirm.checked||!code.value){state="required";update();return;}
      busy=true;update();
      try {
        const map=getMap(), k=String(e.id);
        if(!map[k]){map[k]=crypto.randomUUID();localStorage.setItem(MAP,JSON.stringify(map));}
        const payload={id:map[k],age:e.age,weight:e.weight,height:e.height,screening:e.tape==="red"&&!["severe","moderate"].includes(e.sam)?"review":e.sam,date:e.date,fictional:true};
        const r=await fetch(API,{method:"POST",cache:"no-store",headers:{"Content-Type":"application/json","Authorization":"Bearer "+code.value},body:JSON.stringify(payload)});
        if(!r.ok || !(await r.json()).ok)throw Error("upload");
        state="done";confirm.checked=false;
      }catch{state="failed";}
      finally{busy=false;update();}
    };
    update();
  }
  init();window.addEventListener("online",init);
})();
