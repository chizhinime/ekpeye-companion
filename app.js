const $ = (id) => document.getElementById(id);
const STORE = "ekpeye-companion-phrases-v1";
let phrases = JSON.parse(localStorage.getItem(STORE) || "[]");

function escapeHtml(value="") {
  return String(value).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
}
function addMessage(text, who="assistant", extra="") {
  const node = document.createElement("article");
  node.className = `bubble ${who}`;
  node.innerHTML = `<span class="speaker">${who === "user" ? "YOU" : "COMPANION"}</span><p>${escapeHtml(text).replace(/\n/g,"<br>")}</p>${extra}`;
  $("messages").appendChild(node);
  $("messages").scrollTop = $("messages").scrollHeight;
}
function save() {
  localStorage.setItem(STORE, JSON.stringify(phrases));
  renderPhrases();
}
function renderPhrases() {
  $("phraseCount").textContent = phrases.length;
  const list = $("phraseList");
  if (!phrases.length) {
    list.innerHTML = '<p class="empty">No verified phrases yet. Add the first one with help from a fluent speaker.</p>';
    return;
  }
  list.innerHTML = phrases.map((p,i)=>`
    <article class="phrase">
      <small>${escapeHtml(p.english)}</small>
      <strong class="target">${escapeHtml(p.ekpeye)}</strong>
      <small>${escapeHtml(p.context || "Community-verified entry")}</small>
      <div>${p.audioUrl ? `<button class="secondary" data-play="${i}">▶ Play native audio</button>` : ""}</div>
    </article>`).join("");
  list.querySelectorAll("[data-play]").forEach(btn=>btn.addEventListener("click",()=>{
    const p=phrases[Number(btn.dataset.play)];
    if (p?.audioUrl) new Audio(p.audioUrl).play().catch(()=>alert("Audio could not be played. Check the audio URL."));
  }));
}
function findPhrase(input) {
  const q = input.toLowerCase();
  return phrases.find(p => [p.english, p.context, ...(p.keywords||[])].join(" ").toLowerCase()
    .split(/[,.;!?()\s]+/).filter(Boolean).some(word => word.length > 2 && q.includes(word)));
}
function send() {
  const value = $("thought").value.trim();
  if (!value) return;
  addMessage(value,"user");
  $("thought").value = "";
  const match = findPhrase(value);
  if (match) {
    const extra = `<div class="lesson-card"><b>Verified Ekpeye expression</b><div class="target">${escapeHtml(match.ekpeye)}</div><p><b>Meaning:</b> ${escapeHtml(match.english)}</p><p>${escapeHtml(match.context || "Practise this expression with a fluent speaker.")}</p>${match.audioUrl ? `<button class="secondary" id="playLatest">▶ Listen</button>` : ""}<p class="hint">Try saying the expression aloud, then use it in a new sentence.</p></div>`;
    addMessage("I found a community-verified phrase that may match what you want to say. Read the context, listen to the native recording if available, and practise it.", "assistant", extra);
    const play = $("playLatest");
    if (play) play.onclick = () => new Audio(match.audioUrl).play().catch(()=>alert("Audio could not be played."));
  } else {
    addMessage("I don't have a verified Ekpeye expression for that meaning yet. I won't guess and teach you something incorrect. Ask a fluent speaker in your family/community to confirm the natural expression, then add it to your phrase notebook. Once it is reviewed, I can use it in practice.", "assistant");
  }
}
$("sendBtn").addEventListener("click",send);
$("thought").addEventListener("keydown",e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();send();}});
$("addPhraseBtn").addEventListener("click",()=>$("phraseDialog").showModal());
$("phraseForm").addEventListener("submit",e=>{
  e.preventDefault();
  if (!$("reviewed").checked) return;
  phrases.push({
    english:$("english").value.trim(), ekpeye:$("ekpeye").value.trim(),
    context:$("context").value.trim(), keywords:$("keywords").value.split(",").map(x=>x.trim()).filter(Boolean),
    audioUrl:$("audioUrl").value.trim(), reviewed:true
  });
  save(); $("phraseForm").reset(); $("phraseDialog").close();
  addMessage("A new community-reviewed phrase has been added to your notebook. It can now be used in practice.", "assistant");
});
const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
if (SpeechRecognition) {
  const recognition = new SpeechRecognition();
  recognition.lang = "en-NG"; recognition.interimResults = false; recognition.maxAlternatives = 1;
  $("micBtn").addEventListener("click",()=>{
    $("voiceStatus").textContent="Listening in English… Speak clearly.";
    try { recognition.start(); } catch(e) { $("voiceStatus").textContent="Microphone is already active. Try again in a moment."; }
  });
  recognition.onresult = e => {
    $("thought").value = e.results[0][0].transcript;
    $("voiceStatus").textContent="Speech captured as English text. Review it, then press Send.";
  };
  recognition.onerror = e => $("voiceStatus").textContent=`Speech recognition issue: ${e.error}. You can type instead.`;
  recognition.onend = () => { if ($("voiceStatus").textContent.includes("Listening")) $("voiceStatus").textContent="Listening ended. You can type instead."; };
} else {
  $("micBtn").disabled=true;
  $("voiceStatus").textContent="Speech recognition is not available in this browser. Type your thought instead; voice recording can be added in a later version.";
}
renderPhrases();