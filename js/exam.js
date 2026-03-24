
let currentIndex = 0;
let examQuestions = [];
let answers = [];
let marked = [];
let examTitle = '';
let fullBank = [];

function shuffleArray(arr){
  const copy = [...arr];
  for(let i=copy.length-1;i>0;i--){
    const j = Math.floor(Math.random()*(i+1));
    [copy[i],copy[j]]=[copy[j],copy[i]];
  }
  return copy;
}

function initExam(title, questionBank){
  examTitle = title;
  fullBank = questionBank;
  startFullExam();
  document.getElementById('pageTitle').textContent = examTitle;
  document.getElementById('examTitle').textContent = examTitle;
}

function startFullExam(){
  examQuestions = fullBank.map((q, idx)=> ({...q, originalIndex: idx}));
  resetState();
}

function startMockExam(){
  examQuestions = shuffleArray(fullBank).slice(0,25).map((q, idx)=> ({...q, originalIndex: idx}));
  resetState();
}

function resetState(){
  currentIndex = 0;
  answers = new Array(examQuestions.length).fill(null);
  marked = new Array(examQuestions.length).fill(false);
  document.getElementById('resultPanel').classList.add('hidden');
  document.getElementById('examPanel').classList.remove('hidden');
  renderQuestion();
  renderPalette();
  renderStats();
}

function renderQuestion(){
  const q = examQuestions[currentIndex];
  if(!q) return;
  document.getElementById('questionCounter').textContent = `第 ${currentIndex+1} / ${examQuestions.length} 題`;
  document.getElementById('questionText').textContent = q.question;
  const options = document.getElementById('options');
  options.innerHTML = '';
  q.options.forEach((opt, idx)=>{
    const label = document.createElement('label');
    label.className = 'option' + (answers[currentIndex]===idx ? ' selected' : '');
    label.innerHTML = `<input type="radio" name="answer" ${answers[currentIndex]===idx ? 'checked':''}><span><strong>${String.fromCharCode(65+idx)}.</strong> ${opt}</span>`;
    label.onclick = ()=>{ answers[currentIndex]=idx; renderQuestion(); renderPalette(); renderStats(); };
    options.appendChild(label);
  });
  document.getElementById('pageRef').textContent = `解析參照：講義第 ${q.page} 頁`;
  document.getElementById('markState').textContent = marked[currentIndex] ? '本題已註記' : '本題未註記';
}

function renderPalette(){
  const palette = document.getElementById('palette');
  palette.innerHTML='';
  examQuestions.forEach((q, idx)=>{
    const btn = document.createElement('button');
    btn.textContent = idx+1;
    let cls = [];
    if(answers[idx] !== null) cls.push('answered');
    if(marked[idx]) cls.push('marked');
    if(idx === currentIndex) cls.push('current');
    btn.className = cls.join(' ');
    btn.onclick = ()=>{ currentIndex = idx; renderQuestion(); renderPalette(); renderStats(); };
    palette.appendChild(btn);
  });
}

function renderStats(){
  const answeredCount = answers.filter(v=>v!==null).length;
  const markedCount = marked.filter(Boolean).length;
  document.getElementById('answeredCount').textContent = answeredCount;
  document.getElementById('markedCount').textContent = markedCount;
}

function prevQuestion(){ if(currentIndex>0){ currentIndex--; renderQuestion(); renderPalette(); renderStats(); } }
function nextQuestion(){ if(currentIndex<examQuestions.length-1){ currentIndex++; renderQuestion(); renderPalette(); renderStats(); } }
function toggleMark(){ marked[currentIndex]=!marked[currentIndex]; renderQuestion(); renderPalette(); renderStats(); }

function submitExam(){
  let score = 0;
  const resultBody = document.getElementById('resultBody');
  resultBody.innerHTML = '';
  examQuestions.forEach((q, idx)=>{
    if(answers[idx] === q.answer) score++;
    const item = document.createElement('div');
    item.className='result-item';
    const your = answers[idx]===null ? '未作答' : String.fromCharCode(65+answers[idx]);
    const correct = String.fromCharCode(65+q.answer);
    item.innerHTML = `<strong>第 ${idx+1} 題：</strong>${q.question}<br>你的答案：${your}｜正確答案：${correct}<br>${q.explanation}（講義第 ${q.page} 頁）`;
    resultBody.appendChild(item);
  });
  document.getElementById('scoreText').textContent = `成績：${score} / ${examQuestions.length}`;
  document.getElementById('examPanel').classList.add('hidden');
  document.getElementById('resultPanel').classList.remove('hidden');
}
