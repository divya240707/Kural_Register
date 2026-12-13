/* Kural Care Loop voice: read-only task queries and explicit appointment-date drafts. */
(function(){
  "use strict";
  const words={
    open:/^(?:show (?:all )?(?:open|pending) tasks|how many (?:open|pending) tasks(?: are there)?|what are my pending tasks|நிலுவை பணிகள்|நிலுவை பணிகள் எத்தனை|எத்தனை பணிகள் நிலுவையில் உள்ளன)[.!?\s]*$/i,
    today:/^(?:show (?:today's|todays|today) tasks|what is due today|what should i do today|இன்று என்ன செய்ய வேண்டும்|இன்று செய்ய வேண்டியவை|இன்றைய பணிகள்)[.!?\s]*$/i,
    week:/^(?:show (?:this week'?s?|weekly) tasks|what is due this week|இந்த வாரம் என்ன செய்ய வேண்டும்|இந்த வாரப் பணிகள்|இந்த வாரம் செய்ய வேண்டியவை)[.!?\s]*$/i,
    overdue:/^(?:show overdue tasks|how many overdue tasks|தாமதமான பணிகள்|தாமதமான பணிகளைக் காட்டு)[.!?\s]*$/i,
    referral:/^(?:show pending referrals|how many (?:referrals|follow-ups) are pending|how many pending referrals|பரிந்துரை நிலுவை|யாருக்கு பரிந்துரை நிலுவையில் உள்ளது|பரிந்துரை நிலுவை எத்தனை)[.!?\s]*$/i
  };
  function queryKind(raw){const s=String(raw||"").trim().replace(/\s+/g," ");return Object.keys(words).find(k=>words[k].test(s))||null;}
  const months=["january|jan|ஜனவரி","february|feb|பிப்ரவரி","march|mar|மார்ச்","april|apr|ஏப்ரல்","may|மே","june|jun|ஜூன்","july|jul|ஜூலை","august|aug|ஆகஸ்ட்","september|sep|செப்டம்பர்","october|oct|அக்டோபர்","november|nov|நவம்பர்","december|dec|டிசம்பர்"];
  const norm=s=>String(s||"").replace(/[௦-௯]/g,c=>"௦௧௨௩௪௫௬௭௮௯".indexOf(c));
  function valid(y,m,d){const x=new Date(y,m-1,d);return y>=1900&&y<=9999&&x.getFullYear()===y&&x.getMonth()===m-1&&x.getDate()===d?String(y)+"-"+String(m).padStart(2,"0")+"-"+String(d).padStart(2,"0"):null;}
  function parseDate(raw){
    const s=norm(raw).toLowerCase();let m=s.match(/\b(\d{4})-(\d{1,2})-(\d{1,2})\b/);
    if(m)return valid(+m[1],+m[2],+m[3]);
    m=s.match(/\b(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{4})\b/);
    if(m)return valid(+m[3],+m[2],+m[1]);
    m=s.match(/(\d{1,2})\s*(?:st|nd|rd|th)?\s+([a-z\u0B80-\u0BFF]+)\s+(\d{4})/);
    if(m){const month=months.findIndex(x=>x.split("|").includes(m[2])); if(month>=0)return valid(+m[3],month+1,+m[1]);}
    return null; // No inferred appointment dates from age, pregnancy, or relative phrases.
  }
  const category=[
    ["vaccination",/\bvaccin(?:e|ation)\b|தடுப்பூசி/i],
    ["anc",/\banc\b|antenatal|கர்ப்ப பரிசோதனை/i],
    ["ration",/\bration\b|take.home ration|ரேஷன்|உணவு/i],
    ["other",/\bother\b|appointment|சந்திப்பு/i]
  ];
  function parseDraft(raw){
    const s=norm(raw), cat=category.find(([,re])=>re.test(s)), match=cat&&s.match(cat[1]);
    const name=match?s.slice(0,match.index).replace(/[,\s]+$/,"").trim():"";
    return {name,type:cat?cat[0]:null,date:parseDate(s)};
  }
  if(typeof module!=="undefined"&&module.exports){module.exports={queryKind,parseDate,parseDraft};return;}
  const $=id=>document.getElementById(id), form=$("dueForm");if(!form)return;
  const isTamil=()=>$("lang").value==="ta";
  const msg={
    en:{mic:"Speak appointment or task query",stop:"Stop listening",listen:"Listening…",hint:"Say: Meena, vaccination, 15 December 2026 — use a confirmed appointment date. Or say: Show overdue tasks.",missing:"Name, appointment type or explicit date missing. Check and enter the details. No appointment was saved.",check:"Check the name, task and date, then tap Add appointment. Nothing saved yet.",net:"Voice requires connectivity; use text input.",unavailable:"Speech recognition is unavailable. Use the form or type a task query in the main input.",error:"Voice not captured. Check microphone permission or type instead."},
    ta:{mic:"சந்திப்பை அல்லது பணிக் கேள்வியைப் பேசுங்கள்",stop:"கேட்பதை நிறுத்து",listen:"கேட்கிறேன்…",hint:"மீனா, தடுப்பூசி, 15 டிசம்பர் 2026 என உறுதி செய்த தேதியைச் சொல்லுங்கள். அல்லது: இந்த வாரம் என்ன செய்ய வேண்டும்?",missing:"பெயர், பணி வகை அல்லது உறுதி செய்த தேதி முழுமையாக இல்லை. சரிபார்த்து உள்ளிடவும். சந்திப்பு சேமிக்கப்படவில்லை.",check:"பெயர், பணி, தேதியைச் சரிபார்த்து சேர் அழுத்தவும். இன்னும் சேமிக்கப்படவில்லை.",net:"குரலுக்கு இணையம் தேவை. தட்டச்சு செய்யவும்.",unavailable:"குரல் வசதி இல்லை. படிவம் அல்லது தட்டச்சு வசதியைப் பயன்படுத்தவும்.",error:"குரல் கிடைக்கவில்லை. மைக் அனுமதியைச் சரிபார்க்கவும் அல்லது தட்டச்சு செய்யவும்."}
  };
  const t=()=>msg[isTamil()?"ta":"en"];
  const b=document.createElement("button");b.id="dueMic";b.type="button";b.className="kr-care-button";form.append(b);
  const status=document.createElement("p");status.id="dueHeard";status.setAttribute("role","status");form.append(status);
  let recognition=null, listening=false;
  function label(){b.textContent=listening?t().stop:t().mic;status.textContent=t().hint;}
  function speak(text){status.textContent=text;try{if(window.speechSynthesis){speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.lang=isTamil()?"ta-IN":"en-IN";speechSynthesis.speak(u);}}catch{}}
  function handleVoice(raw){
    const kind=queryKind(raw);
    if(kind){speak(window.kuralCareQueries(kind));return;}
    const d=parseDraft(raw);
    $("carePerson").value="";$("carePerson").dispatchEvent(new Event("change"));
    // Clear previous values so a failed recognition cannot accidentally reuse a date.
    $("dueName").value=d.name||"";$("dueType").value=d.type||"";$("dueDate").value=d.date||"";
    if(!d.name||!d.type||!d.date){speak(t().missing);return;}
    speak(d.name+" · "+$("dueType").selectedOptions[0].textContent+" · "+d.date+". "+t().check);
  }
  b.onclick=()=>{
    if(listening&&recognition){recognition.stop();return;}
    if(!navigator.onLine){speak(t().net);return;}
    const SR=window.SpeechRecognition||window.webkitSpeechRecognition;if(!SR){speak(t().unavailable);return;}
    try{
      recognition=new SR();recognition.lang=isTamil()?"ta-IN":"en-IN";recognition.interimResults=false;
      recognition.onstart=()=>{listening=true;b.textContent=t().stop;status.textContent=t().listen;};
      recognition.onresult=e=>handleVoice(e.results[0][0].transcript);
      recognition.onerror=()=>speak(t().error);
      recognition.onend=()=>{listening=false;b.textContent=t().mic;};
      recognition.start();
    }catch{speak(t().error);}
  };
  $("lang").addEventListener("change",label);label();
  // Main voice and typed field also accept exact read-only commands, but never
  // intercept the original registration while a record is awaiting confirmation.
  if(typeof handle==="function"){
    const previous=handle;
    handle=function(raw){
      const kind=queryKind(raw);
      if(kind && typeof pending!=="undefined" && !pending){
        $("heard").textContent="“"+raw+"”";say(window.kuralCareQueries(kind));return;
      }
      return previous(raw);
    };
  }
})();
