const passageText = `At the town meeting, an anonymous resident sent in a complaint alleging that the new community center lacked basic amenities. Some speakers were amiable and hopeful, saying that small improvements could ameliorate the situation. Others sounded more aloof and even hostile, and one comment led to a brief altercation in the back row. The mayor, however, remained amenable to suggestions and promised to allocate more funds to the building. Although many residents felt ambivalent at first, they ultimately reached an amicable understanding. By the end of the evening, even the most animated critics agreed that the plan could alleviate several local concerns.`;

const playBtn = document.getElementById('playBtn');
const pauseBtn = document.getElementById('pauseBtn');
const resumeBtn = document.getElementById('resumeBtn');
const stopBtn = document.getElementById('stopBtn');
const voiceSelect = document.getElementById('voiceSelect');
const rateRange = document.getElementById('rateRange');
const rateValue = document.getElementById('rateValue');
const realAudio = document.getElementById('realAudio');
let voices = [];
let currentUtterance = null;

function scoreVoice(v){
  const name = `${v.name} ${v.lang}`.toLowerCase();
  let score = 0;
  if(name.includes('en-us')) score += 10;
  if(name.includes('natural')) score += 10;
  if(name.includes('premium')) score += 8;
  if(name.includes('enhanced')) score += 7;
  if(name.includes('google us english')) score += 7;
  if(name.includes('samantha')) score += 6;
  if(name.includes('victoria')) score += 5;
  if(name.includes('allison')) score += 5;
  if(name.includes('ava')) score += 5;
  if(name.includes('jenny') || name.includes('aria') || name.includes('michelle')) score += 9;
  if(!name.includes('english') && !name.includes('en-')) score -= 20;
  return score;
}

function loadVoices(){
  voices = window.speechSynthesis ? speechSynthesis.getVoices().filter(v => /^en/i.test(v.lang) || /english/i.test(v.name)) : [];
  voices.sort((a,b)=>scoreVoice(b)-scoreVoice(a));
  voiceSelect.innerHTML = '';
  voices.forEach((v, i)=>{
    const opt = document.createElement('option');
    opt.value = i;
    opt.textContent = `${v.name} (${v.lang})`;
    voiceSelect.appendChild(opt);
  });
  if(!voices.length){
    const opt = document.createElement('option');
    opt.textContent = 'No English voice found';
    voiceSelect.appendChild(opt);
  }
}

if('speechSynthesis' in window){
  loadVoices();
  speechSynthesis.onvoiceschanged = loadVoices;
}

function stopAll(){
  if(realAudio){ realAudio.pause(); realAudio.currentTime = 0; }
  if('speechSynthesis' in window){ speechSynthesis.cancel(); }
}

function speakText(text){
  stopAll();
  if(!('speechSynthesis' in window)){
    alert('This browser does not support speech synthesis. Please try Chrome or Edge.');
    return;
  }
  currentUtterance = new SpeechSynthesisUtterance(text);
  currentUtterance.lang = 'en-US';
  currentUtterance.rate = parseFloat(rateRange.value);
  currentUtterance.pitch = 1.02;
  currentUtterance.volume = 1;
  const selectedVoice = voices[parseInt(voiceSelect.value,10)] || voices[0];
  if(selectedVoice) currentUtterance.voice = selectedVoice;
  speechSynthesis.speak(currentUtterance);
}

async function tryPlayRealAudio(){
  try{
    if(!realAudio) return false;
    const res = await fetch(realAudio.getAttribute('src'), {method:'HEAD', cache:'no-store'});
    if(!res.ok) return false;
    stopAll();
    realAudio.currentTime = 0;
    await realAudio.play();
    return true;
  }catch(e){
    return false;
  }
}

playBtn.addEventListener('click', async ()=>{
  const played = await tryPlayRealAudio();
  if(!played) speakText(passageText);
});
pauseBtn.addEventListener('click', ()=>{
  if(realAudio && !realAudio.paused) realAudio.pause();
  if('speechSynthesis' in window) speechSynthesis.pause();
});
resumeBtn.addEventListener('click', ()=>{
  if(realAudio && realAudio.currentTime > 0 && realAudio.paused) realAudio.play();
  if('speechSynthesis' in window) speechSynthesis.resume();
});
stopBtn.addEventListener('click', stopAll);
rateRange.addEventListener('input', ()=>{ rateValue.textContent = `${rateRange.value}x`; });

document.querySelectorAll('button[data-word]').forEach(btn=>{
  btn.addEventListener('click', ()=> speakText(btn.dataset.word));
});

window.addEventListener('beforeunload', stopAll);
