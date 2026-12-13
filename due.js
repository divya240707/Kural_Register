/* Kural Care Loop — local, worker-confirmed task tracking. No computed medical schedule. */
(function () {
  "use strict";
  const KEY = "kural-care-loop-v1";
  const STATUSES = ["pending","informed","scheduled","visit","complete","cancelled"];
  const TYPES = ["vaccination","anc","ration","other"];
  const eligible = e => e && e.screeningVersion === "phase1" &&
    (["severe","moderate","review"].includes(e.sam) || e.tape === "red");
  const day = d => d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
  const validDate = s => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(s || "")) return false;
    const d = new Date(s+"T00:00:00");
    return Number.isFinite(d.getTime()) && day(d) === s;
  };
  const resolved = t => ["complete","cancelled"].includes(t.status);
  function derive(register, saved) {
    const byId = new Map(register.map(e => [String(e.id),e]));
    const tracked = saved.filter(t => t && !t.auto && (!t.recordId || byId.has(t.recordId))).map(t => ({
      ...t, name: t.recordId ? byId.get(t.recordId).name : t.name
    }));
    register.filter(eligible).forEach(e => {
      const id = "ref:"+e.id, previous = saved.find(t => t.id === id && t.auto);
      tracked.push({...previous,id,auto:true,recordId:String(e.id),name:e.name,type:"referral",
        status:previous && STATUSES.includes(previous.status) ? previous.status : "pending",
        date:previous && validDate(previous.date) ? previous.date : "", recordDate:e.date});
    });
    return tracked;
  }
  function counts(tasks,today,limit) {
    const open = tasks.filter(t => !resolved(t));
    return {open:open.length, unscheduled:open.filter(t=>!t.date).length,
      overdue:open.filter(t=>t.date && t.date<today).length,
      today:open.filter(t=>t.date===today).length,
      week:open.filter(t=>t.date && t.date>=today && t.date<=limit).length,
      complete:tasks.filter(t=>t.status==="complete").length};
  }
  if (typeof module !== "undefined" && module.exports) {
    module.exports = {eligible,derive,counts,validDate,resolved}; return;
  }
  const L = {
    en:{title:"Kural Care Loop",subtitle:"Referral follow-up & confirmed appointments",disclaimer:"Prototype only. Enter appointment dates confirmed by a health worker. No automatic medical timetable or verified care delivery.",old:"Earlier demo reminder data is retained on this device. Unverified date estimates are no longer shown; add confirmed appointments below.",open:"Open",overdue:"Overdue",unscheduled:"Unscheduled",week:"Next 7 days",complete:"Follow-up recorded",all:"All tasks",empty:"No tasks in this view",newTask:"Add a confirmed appointment",person:"Existing register record (optional)",unlinked:"Other beneficiary",name:"Beneficiary name",type:"Task type",date:"Confirmed appointment date",add:"Add appointment",save:"Save changes",saved:"Changes saved locally.",failed:"Could not save changes. Check browser storage.",invalid:"Enter a name and a valid confirmed date.",dateRequired:"Select a confirmed appointment date before marking scheduled.",referral:"Screening referral follow-up",vaccination:"Vaccination appointment",anc:"Antenatal appointment",ration:"Take-home ration collection",other:"Other confirmed appointment",pending:"Pending",informed:"Supervisor informed (reported)",scheduled:"Appointment scheduled",visit:"Visit reported completed",cancelled:"Cancelled / not applicable",status:"Reported status",record:"Linked record",notset:"Date not confirmed",notify:"Show in-app reminder notification",onlyOpen:"Notifications are requested only from the open app; no background schedule.",notif:"Open tasks requiring attention: ",noAttention:"No tasks due today or overdue.",denied:"Notification permission unavailable. The task list still works.",confirm:"Check the details, then tap Add appointment.",filter:"Task view",previous:"Earlier record",chooseDate:"Choose a confirmed date",reopen:"Reopen task",edit:"Edit / update",task:"Task",today:"Due today",summary:"Open tasks",review:"Needs scheduling",close:"Close",cancelPrompt:"Mark this task cancelled? This does not cancel any actual healthcare appointment.",source:"Referral source",tapSave:"Save to record this change.",noMatches:"No tasks due in that period.",readOpen:"Open tasks",readDue:"Tasks due today or overdue",readWeek:"Tasks due this week",readOverdue:"Overdue tasks"},
    ta:{title:"குரல் பராமரிப்பு தொடர்",subtitle:"பரிந்துரை தொடர் கண்காணிப்பு மற்றும் உறுதி செய்த சந்திப்புகள்",disclaimer:"இது மாதிரி உதவிக் கருவி மட்டுமே. சுகாதாரப் பணியாளர் உறுதி செய்த தேதியைப் பதிவு செய்யவும். தானாக மருத்துவ அட்டவணை கணக்கிடப்படாது.",old:"பழைய மாதிரி நினைவூட்டல் தரவு சாதனத்தில் உள்ளது. உறுதி செய்யாத தேதிகள் காட்டப்படாது. உறுதி செய்த சந்திப்புகளைச் சேர்க்கவும்.",open:"நிலுவை",overdue:"தாமதம்",unscheduled:"தேதி நிர்ணயிக்கவில்லை",week:"அடுத்த 7 நாட்கள்",complete:"தொடர் நடவடிக்கை பதிவானது",all:"அனைத்து பணிகள்",empty:"இந்தப் பட்டியலில் பணிகள் இல்லை",newTask:"உறுதி செய்த சந்திப்பைச் சேர்க்கவும்",person:"பதிவேட்டிலுள்ள குழந்தை (விருப்பம்)",unlinked:"மற்ற பயனாளி",name:"பயனாளி பெயர்",type:"பணி வகை",date:"உறுதி செய்த சந்திப்பு தேதி",add:"சந்திப்பைச் சேர்",save:"மாற்றங்களைச் சேமி",saved:"சாதனத்தில் சேமிக்கப்பட்டது.",failed:"சேமிக்க முடியவில்லை. உலாவி சேமிப்பைச் சரிபார்க்கவும்.",invalid:"பெயர் மற்றும் உறுதி செய்த தேதியை உள்ளிடவும்.",dateRequired:"சந்திப்பு உறுதி செய்த தேதியைத் தேர்ந்தெடுக்கவும்.",referral:"பரிந்துரை தொடர் நடவடிக்கை",vaccination:"தடுப்பூசி சந்திப்பு",anc:"கர்ப்ப பரிசோதனை சந்திப்பு",ration:"வீட்டிற்கு எடுத்துச் செல்லும் உணவு",other:"மற்ற உறுதி செய்த சந்திப்பு",pending:"நிலுவை",informed:"மேற்பார்வையாளருக்கு தெரிவித்ததாகப் பதிவு",scheduled:"சந்திப்பு நிர்ணயிக்கப்பட்டது",visit:"சென்று வந்ததாகப் பதிவு",cancelled:"ரத்து / பொருந்தாது",status:"பதிவு செய்த நிலை",record:"இணைக்கப்பட்ட பதிவு",notset:"தேதி உறுதி செய்யவில்லை",notify:"செயலியில் நினைவூட்டல் காட்டு",onlyOpen:"செயலி திறந்திருக்கும் போது மட்டுமே நினைவூட்டல் கோரப்படும்.",notif:"கவனம் தேவைப்படும் பணிகள்: ",noAttention:"இன்று அல்லது தாமதமான பணிகள் இல்லை.",denied:"அறிவிப்பு அனுமதி இல்லை. பணிப் பட்டியல் இயங்கும்.",confirm:"விவரங்களைச் சரிபார்த்து சேர் அழுத்தவும்.",filter:"பணிப் பட்டியல்",previous:"முந்தைய பதிவு",chooseDate:"உறுதி செய்த தேதியைத் தேர்வு செய்",reopen:"மீண்டும் திற",edit:"திருத்து / புதுப்பி",task:"பணி",today:"இன்று செய்ய வேண்டியது",summary:"நிலுவை பணிகள்",review:"தேதி நிர்ணயிக்க வேண்டும்",close:"மூடு",cancelPrompt:"இந்தப் பணியை ரத்து செய்ததாகப் பதிவு செய்யவா? உண்மையான மருத்துவ சந்திப்பு ரத்தாகாது.",source:"பரிந்துரை பதிவு",tapSave:"மாற்றத்தைச் சேமிக்கவும்.",noMatches:"அந்த காலத்தில் பணிகள் இல்லை.",readOpen:"நிலுவை பணிகள்",readDue:"இன்று அல்லது தாமதமான பணிகள்",readWeek:"இந்த வாரப் பணிகள்",readOverdue:"தாமதமான பணிகள்"}
  };
  const $ = id => document.getElementById(id);
  const tr = () => L[$("lang").value] || L.en;
  const register = () => typeof entries !== "undefined" && Array.isArray(entries) ? entries : [];
  function read() {try {const v=JSON.parse(localStorage.getItem(KEY)||"[]");return Array.isArray(v)?v:[];} catch{return [];} }
  function write(v) {try {localStorage.setItem(KEY,JSON.stringify(v));return true;}catch{return false;} }
  const tasks = () => derive(register(),read());
  const bounds = () => {const now=new Date(), end=new Date(now);end.setDate(end.getDate()+6);return [day(now),day(end)];};
  const el=(tag,txt,cls)=>{const n=document.createElement(tag);if(txt!==undefined)n.textContent=txt;if(cls)n.className=cls;return n;};
  const option=(value,txt)=>{const o=el("option",txt);o.value=value;return o;};
  const button=(txt,fn)=>{const b=el("button",txt,"kr-care-button");b.type="button";b.onclick=fn;return b;};
  function sayLocal(text) {$("careMessage").textContent=text; }
  const main=document.querySelector("main");
  const sec=el("section",undefined,"kr-care");sec.id="careLoop";
  sec.innerHTML='<h2 id="dueTitle"></h2><p id="careSubtitle"></p><div id="careStats"></div><p id="careDisclaimer"></p><p id="careLegacy" hidden></p><div class="kr-care-toolbar"><label id="careFilterLabel" for="careFilter"></label><select id="careFilter"></select></div><div id="dueList"></div><details id="careNew"><summary id="careNewTitle"></summary><form id="dueForm"><label id="carePersonLabel" for="carePerson"></label><select id="carePerson"></select><label id="careNameLabel" for="dueName"></label><input id="dueName" autocomplete="off" maxlength="150"><label id="careTypeLabel" for="dueType"></label><select id="dueType"></select><label id="careDateLabel" for="dueDate"></label><input id="dueDate" type="date" required><button id="dueAdd" class="kr-care-button" type="submit"></button></form></details><button id="remindBtn" type="button" class="kr-care-button"></button><p id="careNotifyNote"></p><p id="careMessage" role="status" aria-live="polite"></p>';
  main.appendChild(sec);
  const style=el("style");
  style.textContent=".kr-care{grid-column:1/-1;border:1px solid var(--line);border-radius:14px;padding:16px;background:#fff;min-width:0}.kr-care h2{font-size:1.3rem}.kr-care p{margin:6px 0;font-size:.88rem}.kr-care #careStats{display:grid;grid-template-columns:repeat(auto-fit,minmax(108px,1fr));gap:8px;margin:12px 0}.kr-care-stat{background:var(--paper);border:1px solid var(--line);border-radius:9px;padding:8px;font-size:.85rem}.kr-care-stat strong{display:block;font-size:1.35rem}.kr-care-toolbar{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:10px 0}.kr-care label{font-size:.9rem;font-weight:600}.kr-care select,.kr-care input{min-height:42px;width:100%;min-width:0;padding:5px 8px;font-size:.94rem;border:1px solid var(--line);border-radius:8px}.kr-care-toolbar select{width:auto;max-width:100%}.kr-care-row{padding:12px;border:1px solid var(--line);border-radius:9px;margin:8px 0;overflow-wrap:anywhere}.kr-care-row.late{border-left:5px solid #b3261e}.kr-care-row strong{display:block}.kr-care-edit{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:10px}.kr-care-edit label{display:block}.kr-care-edit .kr-care-button{align-self:end}.kr-care-button{font:inherit;font-size:.9rem;min-height:42px;color:var(--ink);background:#fff;border:1px solid var(--ink);border-radius:8px;padding:6px 12px;cursor:pointer}.kr-care-button[type=submit]{background:var(--ok);color:white;border-color:var(--ok)}.kr-care details{margin:12px 0}.kr-care summary{cursor:pointer;font-weight:600}.kr-care #dueForm{display:grid;gap:6px;margin:10px 0}.kr-care #careDisclaimer,.kr-care #careNotifyNote,.kr-care #careLegacy{color:#4f6257}.kr-care #careMessage{min-height:1.4em}.kr-care #dueList{min-width:0}@media(max-width:550px){.kr-care-edit{grid-template-columns:1fr}}@media print{.kr-care{display:none!important}}";
  document.head.appendChild(style);
  const labelIds={dueTitle:"title",careSubtitle:"subtitle",careDisclaimer:"disclaimer",careLegacy:"old",careNewTitle:"newTask",carePersonLabel:"person",careNameLabel:"name",careTypeLabel:"type",careDateLabel:"date",dueAdd:"add",remindBtn:"notify",careNotifyNote:"onlyOpen",careFilterLabel:"filter"};
  function populate(select,values,previous) {select.replaceChildren(...values.map(([v,l])=>option(v,l)));if(values.some(([v])=>v===previous))select.value=previous;}
  function updatePerson() {
    const id=$("carePerson").value;
    $("dueName").disabled=!!id;$("dueName").required=!id;
    if(id) $("dueName").value="";
  }
  function update(t,patch) {
    const arr=read(),i=arr.findIndex(x=>x.id===t.id), next={id:t.id,auto:t.auto,recordId:t.recordId||"",type:t.type,
      name:t.recordId?"":t.name,date:t.date||"",status:t.status,updatedAt:new Date().toISOString(),...patch};
    if(i<0)arr.push(next);else arr[i]=next;
    const ok=write(arr);sayLocal(ok?tr().saved:tr().failed);render();return ok;
  }
  function render() {
    const s=tr(), [today,limit]=bounds(), all=tasks(), c=counts(all,today,limit);
    Object.entries(labelIds).forEach(([id,key])=>{$(id).textContent=s[key];});
    let legacy=false;try{legacy=JSON.parse(localStorage.getItem("records")||"[]").length>0;}catch{}
    $("careLegacy").hidden=!legacy;
    const stats=$("careStats");stats.replaceChildren();
    [["open",c.open],["overdue",c.overdue],["unscheduled",c.unscheduled],["week",c.week],["complete",c.complete]].forEach(([k,v])=>{
      const b=el("div",undefined,"kr-care-stat");b.append(el("strong",String(v)),el("span",s[k]));stats.append(b);
    });
    const filter=$("careFilter").value||"open";
    populate($("careFilter"),[["open",s.open],["overdue",s.overdue],["today",s.readDue],["week",s.week],["referral",s.referral],["unscheduled",s.unscheduled],["complete",s.complete],["all",s.all]],filter);
    const prevPerson=$("carePerson").value;
    populate($("carePerson"),[["",s.unlinked],...register().map(e=>[String(e.id),e.name+" · "+(e.date||"")+" · #"+e.id])],prevPerson);
    populate($("dueType"),TYPES.map(k=>[k,s[k]]),$("dueType").value);
    updatePerson();
    const list=$("dueList");list.replaceChildren();
    const visible=all.filter(t=>{
      if(filter==="all")return true;
      if(filter==="complete")return t.status==="complete";
      if(resolved(t))return false;
      if(filter==="overdue")return !!t.date&&t.date<today;
      if(filter==="today")return !!t.date&&t.date<=today;
      if(filter==="referral")return t.auto;
      if(filter==="week")return !!t.date&&t.date>=today&&t.date<=limit;
      if(filter==="unscheduled")return !t.date;
      return true;
    }).sort((a,b)=> (resolved(a)-resolved(b))||((a.date||"0000").localeCompare(b.date||"0000")));
    if(!visible.length)list.append(el("p",s.empty));
    visible.forEach(t=>{
      const row=el("article",undefined,"kr-care-row"+(!resolved(t)&&t.date&&t.date<today?" late":""));
      row.append(el("strong",t.name||s.previous),el("p",s[t.type]+" · "+s[t.status]+(t.recordId?" · "+s.record+" #"+t.recordId:"")),
        el("p",(t.date||s.notset)+(!resolved(t)&&t.date&&t.date<today?" · "+s.overdue:"")));
      if(t.auto)row.append(el("p",s.source+": "+(t.recordDate||"")));
      const detail=el("details"), summary=el("summary",s.edit);detail.append(summary);
      const edit=el("div",undefined,"kr-care-edit");
      const status=el("select"),date=el("input");date.type="date";date.value=t.date||"";
      populate(status,STATUSES.map(k=>[k,s[k]]),t.status);
      const sl=el("label",s.status),dl=el("label",s.date);sl.append(status);dl.append(date);edit.append(sl,dl);
      let name=null, type=null;
      if(!t.auto&&!t.recordId){name=el("input");name.value=t.name||"";name.maxLength=150;const nl=el("label",s.name);nl.append(name);edit.append(nl);}
      if(!t.auto){type=el("select");populate(type,TYPES.map(k=>[k,s[k]]),t.type);const tl=el("label",s.type);tl.append(type);edit.append(tl);}
      edit.append(button(s.save,()=>{
        if(status.value==="scheduled"&&!validDate(date.value))return sayLocal(s.dateRequired);
        if(date.value&&!validDate(date.value))return sayLocal(s.invalid);
        if(name&&!name.value.trim())return sayLocal(s.invalid);
        if(status.value==="cancelled"&&t.status!=="cancelled"&&!window.confirm(s.cancelPrompt))return;
        update(t,{status:status.value,date:date.value,...(name?{name:name.value.trim()}:{}),...(type?{type:type.value}:{})});
      }));
      detail.append(edit);row.append(detail);list.append(row);
    });
    return all;
  }
  $("careFilter").addEventListener("change",render);
  $("carePerson").addEventListener("change",updatePerson);
  $("dueForm").addEventListener("submit",e=>{
    e.preventDefault();const recordId=$("carePerson").value, name=$("dueName").value.trim(), type=$("dueType").value,date=$("dueDate").value;
    if((!recordId&&!name)||!validDate(date)||!TYPES.includes(type))return sayLocal(tr().invalid);
    const id="manual:"+(typeof crypto!=="undefined"&&crypto.randomUUID?crypto.randomUUID():Date.now()+"-"+Math.random());
    $("careFilter").value="open";
    if(update({id,recordId,name,type,date,status:"scheduled",auto:false},{})){
      $("dueForm").reset();$("carePerson").value="";updatePerson();
    }
  });
  $("remindBtn").onclick=async()=>{
    const s=tr(),[today]=bounds(),n=tasks().filter(t=>!resolved(t)&&t.date&&t.date<=today).length;
    if(!n)return sayLocal(s.noAttention);
    const body=s.notif+n;sayLocal(body);
    if(!("Notification" in window))return sayLocal(s.denied+" "+body);
    try {
      const p=Notification.permission==="default"?await Notification.requestPermission():Notification.permission;
      if(p!=="granted")return sayLocal(s.denied+" "+body);
      const reg=navigator.serviceWorker&&await navigator.serviceWorker.getRegistration();
      if(reg&&reg.active)await reg.showNotification("Kural Register",{body});else new Notification("Kural Register",{body});
    }catch{sayLocal(s.denied+" "+body);}
  };
  $("lang").addEventListener("change",render);
  // The original app reconstructs its register list after saves/deletes. Observe only that list.
  const list=$("list");if(list)new MutationObserver(()=>render()).observe(list,{childList:true});
  window.refreshDueList=render;
  window.kuralCareQueries=function(kind){
    const s=tr(),[today,limit]=bounds(),items=tasks().filter(t=>!resolved(t)).filter(t=>
      kind==="overdue"?t.date&&t.date<today:kind==="today"?t.date&&t.date<=today:kind==="week"?t.date&&t.date>=today&&t.date<=limit:kind==="referral"?t.auto:true);
    const title=kind==="overdue"?s.readOverdue:kind==="today"?s.readDue:kind==="week"?s.readWeek:kind==="referral"?s.referral:s.readOpen;
    $("careFilter").value=["overdue","week","today","referral"].includes(kind)?kind:"open";render();
    // Only counts are read aloud, not names or health details.
    return title+": "+items.length+".";
  };
  render();
})();
