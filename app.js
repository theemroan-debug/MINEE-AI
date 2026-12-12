const $=id=>document.getElementById(id);
const chat=$("chat"), promptBox=$("prompt"), welcome=$("welcome");
let history=JSON.parse(localStorage.getItem("mine_history")||"[]");
let readReplies=false;
function save(){localStorage.setItem("mine_history",JSON.stringify(history.slice(-60)))}
function addMessage(role,text,saveIt=true){
  welcome.style.display="none";
  const el=document.createElement("div");el.className="message "+role;
  const who=document.createElement("small");who.textContent=role==="user"?"YOU":"MINE AI";el.append(who,document.createTextNode(text));chat.append(el);
  window.scrollTo({top:document.body.scrollHeight,behavior:"smooth"});
  if(saveIt){history.push({role:role==="user"?"user":"model",text});save()}
  if(role==="assistant"&&readReplies&&"speechSynthesis"in window){speechSynthesis.cancel();speechSynthesis.speak(new SpeechSynthesisUtterance(text))}
}
history.forEach(m=>addMessage(m.role==="user"?"user":"assistant",m.text,false));
function localTool(q){
 const s=q.trim(), l=s.toLowerCase();
 if(/^(hi|hello|hey)\b/.test(l))return "Hello! I'm MINE AI. Add a free Gemini API key in Settings to enable full AI conversations. You can also ask me to calculate, save a note, create a task, or search the web.";
 if(/^(time|what time)/.test(l))return "Your device time is "+new Date().toLocaleTimeString()+".";
 if(/^(date|today|what day)/.test(l))return "Today is "+new Date().toLocaleDateString(undefined,{weekday:"long",year:"numeric",month:"long",day:"numeric"})+".";
 if(l.startsWith("calculate ")||l.startsWith("calc ")){
   const expr=s.replace(/^(calculate|calc)\s*/i,"");
   if(!/^[0-9+\-*/().%\s]+$/.test(expr))return "I can calculate basic arithmetic only. Example: calculate (25*4)/2";
   try{return "Result: "+Function('"use strict";return ('+expr+')')()}catch{return "I couldn't calculate that expression."}
 }
 if(l.startsWith("note ")||l.startsWith("remember ")){
   const note=s.replace(/^(note|remember)\s*/i,"");let notes=JSON.parse(localStorage.getItem("mine_notes")||"[]");notes.push({text:note,date:new Date().toLocaleString()});localStorage.setItem("mine_notes",JSON.stringify(notes));return "Saved your note on this device:\n"+note;
 }
 if(l==="show notes"||l==="my notes"){let n=JSON.parse(localStorage.getItem("mine_notes")||"[]");return n.length?n.map((x,i)=>(i+1)+". "+x.text+" ("+x.date+")").join("\n"):"You have no saved notes yet."}
 if(l.startsWith("task ")||l.startsWith("todo ")){let t=JSON.parse(localStorage.getItem("mine_tasks")||"[]");t.push(s.replace(/^(task|todo)\s*/i,""));localStorage.setItem("mine_tasks",JSON.stringify(t));return "Task saved:\n"+t[t.length-1]}
 if(l==="show tasks"||l==="my tasks"){let t=JSON.parse(localStorage.getItem("mine_tasks")||"[]");return t.length?t.map((x,i)=>(i+1)+". "+x).join("\n"):"No tasks saved."}
 if(l.startsWith("search "))return "Open this web search:\nhttps://www.google.com/search?q="+encodeURIComponent(s.slice(7));
 if(l.startsWith("youtube "))return "Open YouTube results:\nhttps://www.youtube.com/results?search_query="+encodeURIComponent(s.slice(8));
 return null;
}
async function ask(){
 const q=promptBox.value.trim();if(!q)return;promptBox.value="";promptBox.style.height="auto";addMessage("user",q);
 const key=localStorage.getItem("mine_gemini_key"),model=localStorage.getItem("mine_model")||"gemini-2.5-flash";
 if(!key){const answer=localTool(q)||"To answer that with full AI reasoning, add your free Gemini API key in Settings. You can get one at https://aistudio.google.com/apikey . Local commands work without a key: “calculate 12*8”, “note buy milk”, “show notes”, “task finish homework”, “time”, or “search best free video editor”.";addMessage("assistant",answer);return}
 $("status").textContent="● MINE AI is thinking…";$("send").disabled=true;
 try{
  const contents=history.filter(x=>x.role==="user"||x.role==="model").slice(-20).map(x=>({role:x.role,parts:[{text:x.text}]}));
  const res=await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(key)}`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({system_instruction:{parts:[{text:"You are MINE AI, a helpful, capable, honest all-in-one personal assistant. Be clear, practical and friendly. Never claim you performed actions outside this app. If current information is needed, say you may be out of date and suggest web search."}]},contents,generationConfig:{temperature:0.7,maxOutputTokens:1800}})});
  const data=await res.json();if(!res.ok)throw new Error(data.error?.message||"API request failed");
  const answer=data.candidates?.[0]?.content?.parts?.map(p=>p.text||"").join("")||"I couldn't generate a response. Please try again.";addMessage("assistant",answer);
 }catch(e){addMessage("assistant","I couldn't connect to Gemini: "+e.message+"\nCheck your API key, internet connection and free-tier availability in Google AI Studio.");}
 finally{$("status").textContent="● Ready";$("send").disabled=false}
}
$("send").onclick=ask;promptBox.addEventListener("keydown",e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();ask()}});
promptBox.addEventListener("input",()=>{promptBox.style.height="auto";promptBox.style.height=Math.min(promptBox.scrollHeight,130)+"px"});
document.querySelectorAll("[data-prompt]").forEach(b=>b.onclick=()=>{promptBox.value=b.dataset.prompt;ask()});
$("settingsBtn").onclick=()=>{$("apiKey").value=localStorage.getItem("mine_gemini_key")||"";$("model").value=localStorage.getItem("mine_model")||"gemini-2.5-flash";$("settings").showModal()};
$("closeSettings").onclick=()=>$("settings").close();
$("saveSettings").onclick=()=>{localStorage.setItem("mine_gemini_key",$("apiKey").value.trim());localStorage.setItem("mine_model",$("model").value.trim()||"gemini-2.5-flash");$("settings").close();$("status").textContent=$("apiKey").value.trim()?"● Gemini connected (key saved on device)":"● Local features ready"};
$("clearChat").onclick=()=>{history=[];save();chat.innerHTML="";welcome.style.display="block";$("settings").close()};
$("speakBtn").onclick=()=>{readReplies=!readReplies;$("speakBtn").textContent=readReplies?"🔊 Read replies: ON":"🔊 Read replies"};
$("voiceBtn").onclick=()=>{const SR=window.SpeechRecognition||window.webkitSpeechRecognition;if(!SR){addMessage("assistant","Voice typing isn't supported in this browser. Try Chrome on Android.");return}const r=new SR();r.lang=navigator.language||"en-US";r.onresult=e=>{promptBox.value=e.results[0][0].transcript;ask()};r.onerror=()=>{$("status").textContent="● Voice input unavailable"};r.start();$("status").textContent="● Listening…"};
if("serviceWorker"in navigator&&location.protocol.startsWith("http"))navigator.serviceWorker.register("./sw.js").catch(()=>{});
