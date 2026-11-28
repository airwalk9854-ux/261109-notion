import './style.css'

const moods = [
  { id: 'anger', name: '화남', color: '빨강', hex: '#d96a55', prompt: '속상하거나 화가 나는 일이 있었나 봐요.', cheer: '화가 나거나 속상한 마음이 있군요. 그 마음에도 이유가 있을 수 있어요. 지금은 서두르지 말고 잠시 숨을 고르며 나를 돌봐도 괜찮아요.' },
  { id: 'joy', name: '기쁨', color: '노랑', hex: '#edc75a', prompt: '기쁜 마음이 느껴져요.', cheer: '기쁜 마음을 알아차리고 나눠 주었네요. 좋은 순간은 마음에 따뜻한 힘이 되어 줄 수 있어요. 이 기분을 천천히 누려도 좋아요.' },
  { id: 'sadness', name: '슬픔', color: '파랑', hex: '#7397bd', prompt: '마음이 조금 가라앉아 있군요.', cheer: '마음이 가라앉고 슬픈 느낌이 있군요. 슬픔도 소중한 마음이라 서둘러 없애지 않아도 괜찮아요. 잠시 쉬거나 믿을 만한 사람 곁에 있어도 좋아요.' },
  { id: 'anxiety', name: '걱정', color: '보라', hex: '#a18bb8', prompt: '걱정이 마음을 채우고 있나 봐요.', cheer: '걱정이 마음 한쪽을 차지하고 있군요. 아직 일어나지 않은 일까지 한꺼번에 해결하지 않아도 괜찮아요. 지금 할 수 있는 만큼만 살펴보며 천천히 숨을 골라도 좋아요.' },
  { id: 'calm', name: '평온', color: '초록', hex: '#8eaa82', prompt: '마음이 차분한가 봐요.', cheer: '마음이 차분하고 편안하군요. 그 평온함을 알아차린 것만으로도 충분히 의미 있어요. 이 순간의 여유를 천천히 느껴도 좋아요.' },
  { id: 'tired', name: '지침', color: '주황', hex: '#d69a68', prompt: '에너지가 많이 쓰인 날이었나 봐요.', cheer: '몸과 마음의 에너지가 줄어든 느낌이군요. 오늘 여기까지 온 것만으로도 수고했어요. 잠깐 쉬거나 부담을 조금 내려놓아도 괜찮아요.' },
]
const STORE = 'maeum-records-v1'
let student = null
let selected = null
let stream = null
let records = readRecords()
let chatMessages = []
let chatStarted = false
let chatPending = false

document.querySelector('#app').innerHTML = `
  <header class="topbar"><a class="brand" href="#home"><span class="brand-mark">마음</span><span>마음 우체통 <small>오늘의 마음을 담아요</small></span></a><button class="teacher-link" id="teacher-open">교사용 공간 ↗</button></header>
  <main id="home">
    <section class="welcome"><div class="welcome-copy"><span class="eyebrow">오늘도 마음을 살펴봐요</span><h1>지금 내 마음은<br><em>어떤 색</em>인가요?</h1><p>색이나 그림을 비추면 AI가 바로 살펴보고 피드백을 제안해요.<br>내 마음과 다르면 색이나 표현을 고칠 수 있어요.</p></div><div class="sun-art" aria-hidden="true"><div class="sun-core"></div><i></i><b></b></div></section>
    <section class="login card" id="login-panel"><div class="section-title"><span class="step">01</span><div><h2>반가워요, 이름을 알려주세요</h2><p>학번과 이름은 오늘의 마음 기록을 구분하는 데 사용해요.</p></div></div><form id="login-form"><label>학번<input id="student-id" inputmode="numeric" placeholder="예: 20415" required maxlength="12" autocomplete="off"></label><label>이름<input id="student-name" maxlength="20" placeholder="이름" required autocomplete="off"></label><button class="primary" type="submit">마음 살펴보기 <span>→</span></button></form></section>
    <section class="student-view" id="student-view" hidden>
      <div class="student-bar"><span id="student-greeting"></span><button class="text-button" id="logout">로그아웃</button></div>
      <div class="columns"><section class="card checkin"><div class="section-title"><span class="step">02</span><div><h2>마음 색을 골라봐요</h2><p>색 카드를 고르거나 카메라로 사진을 찍으면 AI가 바로 대화를 시작해요.</p></div></div>
        <div class="mood-grid" id="mood-grid"></div><div class="camera-box"><div><strong>카드나 그림을 카메라로 찍어보기</strong><p>사진의 색을 AI가 살펴보고 바로 피드백해요.</p></div><button class="soft-button" id="camera-start">카메라 켜기</button><div class="camera-view" id="camera-view" hidden><video id="video" autoplay playsinline muted></video><div class="camera-target"></div><button class="soft-button" id="camera-stop">카메라 끄기</button><canvas id="canvas" hidden></canvas></div><div class="camera-actions"><button class="soft-button" id="analyze-camera" type="button" hidden>사진 찍고 AI 피드백</button></div><p class="camera-hint" id="camera-hint" role="status">카메라를 켜고 카드를 화면에 맞춘 뒤 사진을 찍어 주세요.</p></div>
        <label class="teacher-request"><input id="teacher-request" type="checkbox"><span>선생님과 직접 이야기하고 싶어요. 이 요청은 선생님에게 보여요.</span></label>
      </section><aside class="feedback card" id="feedback"><span class="eyebrow">마음 대화</span><div class="feedback-blob"></div><div class="chat-messages" id="chat-messages" aria-live="polite"><p class="chat-empty">색 카드를 고르거나 사진을 찍으면 AI가 먼저 말을 건네요.</p></div><form class="chat-form" id="chat-form"><textarea id="chat-input" maxlength="300" rows="2" placeholder="내 마음을 더 이야기해 주세요" aria-label="AI에게 보낼 메시지"></textarea><button class="primary" id="chat-send" type="submit">보내기</button></form><button class="soft-button save-chat" id="save-record" type="button" disabled>이 대화로 마음 기록하기</button><p class="chat-status" id="chat-status" role="status"></p></aside></div>
      <section class="card history"><div class="section-title"><span class="step">03</span><div><h2>내 마음 돌아보기</h2><p>최근 기록을 색으로 살펴봐요.</p></div></div><div class="history-chart" id="history-chart"></div><div class="history-list" id="history-list"></div></section>
    </section>
    <section class="teacher-view card" id="teacher-view" hidden></section>
    <footer>마음 우체통</footer>
  </main>
  <dialog id="teacher-dialog"><form method="dialog" class="dialog-close"><button aria-label="닫기">×</button></form><span class="eyebrow">선생님 전용</span><h2>교사용 공간</h2><p>학교에서 안내받은 교사 계정으로 접속해 주세요.</p><form id="teacher-form"><label>교사 비밀번호<input type="password" id="teacher-password" autocomplete="current-password" required></label><button class="primary" type="submit">안전하게 확인하기</button></form><p class="error-message" id="teacher-error" role="status"></p><small>교사 인증 서버가 연결되어야 대시보드를 열 수 있어요.</small></dialog>`

const grid = document.querySelector('#mood-grid')
grid.innerHTML = moods.map(m => `<button class="mood-card" data-id="${m.id}" aria-pressed="false"><i style="--mood:${m.hex}"></i><strong>${m.name}</strong><small>${m.color} 카드</small></button>`).join('')
grid.addEventListener('click', e => { const button = e.target.closest('.mood-card'); if (button) selectMood(button.dataset.id) })

document.querySelector('#login-form').addEventListener('submit', async e => {
  e.preventDefault()
  const form = e.currentTarget, button = form.querySelector('button[type="submit"]')
  button.disabled = true
  try {
    const response = await fetch('/api/student-login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: document.querySelector('#student-id').value.trim(), name: document.querySelector('#student-name').value.trim() }) })
    if (!response.ok) throw new Error('학생 로그인 서버에 연결할 수 없어요. 잠시 후 다시 시도해 주세요.')
    const auth = await response.json()
    if (!auth.token || !auth.student) throw new Error('학생 정보를 확인할 수 없어요.')
    student = auth.student; sessionStorage.setItem('student-session', auth.token); records = await loadStudentRecords()
  } catch (error) { window.alert(error.message); button.disabled = false; return }
  document.querySelector('#login-panel').hidden = true; document.querySelector('#student-view').hidden = false
  document.querySelector('#student-greeting').textContent = `${student.name} 학생, 오늘 마음은 어때요?`; renderHistory()
})
document.querySelector('#logout').addEventListener('click', () => {
  stopCamera(); student = null; selected = null; chatMessages = []; chatStarted = false; chatPending = false; records = []; sessionStorage.removeItem('student-session')
  document.querySelector('#student-view').hidden = true; document.querySelector('#login-panel').hidden = false; document.querySelector('#login-form').reset(); document.querySelector('#login-form button').disabled = false
  document.querySelector('#teacher-request').checked = false; document.querySelectorAll('.mood-card').forEach(card => card.setAttribute('aria-pressed','false'))
  renderChat(); document.querySelector('#chat-status').textContent = ''; document.querySelector('#chat-input').value = ''; document.querySelector('#save-record').disabled = true; window.scrollTo({top:0,behavior:'smooth'})
})
document.querySelector('#chat-form').addEventListener('submit', async e => {
  e.preventDefault(); const input=document.querySelector('#chat-input'), message=input.value.trim()
  if (!message || chatPending) return
  if (!selected) { document.querySelector('#chat-status').textContent='색상 카드를 고르거나 카메라로 사진을 찍어 주세요.'; return }
  chatMessages.push({ role:'student', content:message }); input.value=''; renderChat(); await requestAiReply()
})
document.querySelector('#save-record').addEventListener('click', async () => {
  if (!student || !selected || !chatStarted || chatPending) return
  const button=document.querySelector('#save-record'), note=chatMessages.filter(x=>x.role==='student').map(x=>x.content).join(' ').slice(0,300)
  button.disabled=true; document.querySelector('#chat-status').textContent='마음 기록을 저장하고 있어요.'
  try {
    const response=await fetch('/api/student/records',{method:'POST',headers:{'Content-Type':'application/json',Authorization:`Bearer ${sessionStorage.getItem('student-session')}`},body:JSON.stringify({mood:selected.id,label:selected.name,note,confirmed:true,needsTeacher:document.querySelector('#teacher-request').checked})})
    const data=await response.json().catch(()=>({})); if(!response.ok)throw new Error(data.error||'마음 기록을 저장하지 못했어요.')
    records=await loadStudentRecords(); document.querySelector('#chat-status').textContent='오늘 마음을 기록했어요.'; document.querySelector('#teacher-request').checked=false; selected=null; chatStarted=false
    document.querySelectorAll('.mood-card').forEach(card=>card.setAttribute('aria-pressed','false')); renderHistory()
  } catch(error) { document.querySelector('#chat-status').textContent=error.message; button.disabled=false }
})
function selectMood(id) {
  if(chatPending)return
  const wasEmpty=!selected&&!chatStarted
  if(wasEmpty){chatMessages=[];renderChat()}
  selected=moods.find(m=>m.id===id)||null
  document.querySelectorAll('.mood-card').forEach(card=>card.setAttribute('aria-pressed',String(card.dataset.id===id)))
  if(selected){document.querySelector('#feedback').style.setProperty('--accent',selected.hex);requestAiReply()}
}
async function requestAiReply() {
  if(!selected||chatPending)return
  chatPending=true;document.querySelector('#chat-send').disabled=true;document.querySelector('#save-record').disabled=true;document.querySelector('#chat-status').textContent='AI가 이야기를 읽고 있어요.'
  try {
    const studentWords=chatMessages.filter(x=>x.role==='student').map(x=>x.content).join(' ').slice(-300)
    const response=await fetch('/api/feedback',{method:'POST',headers:{'Content-Type':'application/json',Authorization:`Bearer ${sessionStorage.getItem('student-session')}`},body:JSON.stringify({mood:selected.id,note:studentWords,studentExpression:studentWords,conversation:chatMessages.slice(-10)})})
    const data=await response.json().catch(()=>({}));if(!response.ok)throw new Error(data.error||'AI 답장을 받지 못했어요.')
    const f=data.feedback||{};if(moods.some(m=>m.id===f.mood)&&f.mood!==selected.id){selected=moods.find(m=>m.id===f.mood);document.querySelectorAll('.mood-card').forEach(card=>card.setAttribute('aria-pressed',String(card.dataset.id===selected.id)));document.querySelector('#feedback').style.setProperty('--accent',selected.hex)}const reply=[f.reflection,f.question].filter(Boolean).join(' ')||'네 이야기를 들었어요. 조금 더 말해줄래요?'
    chatMessages.push({role:'assistant',content:reply,approach:data.approach});chatStarted=true;document.querySelector('#chat-status').textContent=''
  } catch(error) {
    const fallback=selected.cheer
    chatMessages.push({role:'assistant',content:fallback});chatStarted=true;document.querySelector('#chat-status').textContent=error.message
  } finally {chatPending=false;document.querySelector('#chat-send').disabled=false;document.querySelector('#save-record').disabled=!selected||!chatStarted;renderChat()}
}
function renderChat() {
  const box=document.querySelector('#chat-messages')
  box.innerHTML=chatMessages.length?chatMessages.map(m=>`<div class="chat-bubble ${m.role==='student'?'from-student':'from-ai'}">${escapeHtml(m.content).replace(/\n/g,'<br>')}</div>`).join(''):'<p class="chat-empty">색 카드를 고르거나 사진을 찍으면 AI가 먼저 말을 건네요.</p>'
  box.scrollTop=box.scrollHeight
}
async function loadStudentRecords() {
  const response=await fetch('/api/student/records',{headers:{Authorization:`Bearer ${sessionStorage.getItem('student-session')}`}})
  if(!response.ok)throw new Error('이전 마음 기록을 불러오지 못했어요.')
  const data=await response.json();return data.records||[]
}
document.querySelector('#camera-start').addEventListener('click', async () => {
  const hint=document.querySelector('#camera-hint')
  if(!navigator.mediaDevices?.getUserMedia){hint.textContent='이 브라우저에서는 카메라를 사용할 수 없어요. HTTPS 또는 localhost인지 확인해 주세요.';return}
  try{stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:'environment'},audio:false});const video=document.querySelector('#video');video.srcObject=stream;document.querySelector('#camera-view').hidden=false;document.querySelector('#camera-start').hidden=true;document.querySelector('#analyze-camera').hidden=false;hint.textContent='카드나 그림을 화면에 맞추고 사진 찍고 AI 피드백을 눌러 주세요.'}
  catch{hint.textContent='카메라 권한을 받지 못했어요. 브라우저 권한을 확인하거나 감정 색을 직접 골라 주세요.'}
})
document.querySelector('#camera-stop').addEventListener('click',stopCamera)
function stopCamera(){if(stream)stream.getTracks().forEach(t=>t.stop());stream=null;document.querySelector('#camera-view').hidden=true;document.querySelector('#camera-start').hidden=false;document.querySelector('#analyze-camera').hidden=true}
document.querySelector('#analyze-camera').addEventListener('click',async()=>{const video=document.querySelector('#video');if(!stream||!video.videoWidth){document.querySelector('#camera-hint').textContent='먼저 카메라를 켜 주세요.';return}await interpretImage(extractColorProfile(video))})
async function interpretImage(colorProfile){
  const hint=document.querySelector('#camera-hint'),button=document.querySelector('#analyze-camera');hint.textContent='사진의 색을 살펴보고 있어요.';button.disabled=true
  try{
    const studentWords=chatMessages.filter(x=>x.role==='student').map(x=>x.content).join(' ').slice(-300)
    const response=await fetch('/api/interpret-image',{method:'POST',headers:{'Content-Type':'application/json',Authorization:`Bearer ${sessionStorage.getItem('student-session')}`},body:JSON.stringify({palette:colorProfile.palette,coverage:colorProfile.coverage,note:studentWords})})
    const data=await response.json().catch(()=>({}));if(!response.ok)throw new Error(data.error||'사진 색을 분석하지 못했어요.')
    const result=data.interpretation||{};selected=moods.find(m=>m.id===result.mood)||null
    document.querySelectorAll('.mood-card').forEach(card=>card.setAttribute('aria-pressed',String(card.dataset.id===selected?.id)))
    if(selected)document.querySelector('#feedback').style.setProperty('--accent',selected.hex)
    const reply=[result.colorObservation||result.observation,result.reflection,result.question].filter(Boolean).join(' ')||(selected?selected.cheer:'사진의 색이 뚜렷하지 않아요. 아래 색 카드를 골라 마음 대화를 이어가 주세요.')
    chatMessages.push({role:'assistant',content:reply});chatStarted=true;renderChat();document.querySelector('#save-record').disabled=!selected;document.querySelector('#chat-status').textContent=selected?'':'감정 색을 골라 대화를 이어가 주세요.'
    hint.textContent=selected?'사진 색을 바탕으로 AI가 첫 피드백을 보냈어요. 색 카드나 채팅으로 생각을 바꿔 이야기할 수 있어요.':'색을 연결하기 어려워요. 마음에 가까운 색 카드를 골라 주세요.'
  }catch(error){hint.textContent=error.message||'사진을 분석하지 못했어요.'}
  finally{button.disabled=false}
}
const dialog = document.querySelector('#teacher-dialog')
document.querySelector('#teacher-open').addEventListener('click', () => { document.querySelector('#teacher-error').textContent = ''; dialog.showModal() })
document.querySelector('#teacher-form').addEventListener('submit', async e => {
  e.preventDefault()
  const error = document.querySelector('#teacher-error')
  try {
    const response = await fetch('/api/teacher-login', { method: 'POST', headers: { 'Content-Type':'application/json' }, body: JSON.stringify({ password: document.querySelector('#teacher-password').value }) })
    if (!response.ok) throw new Error('교사 인증 서버에 연결할 수 없어요. 관리자에게 설정을 요청해 주세요.')
    const auth = await response.json()
    if (!auth.authenticated || !auth.token) throw new Error('비밀번호를 확인해 주세요.')
    sessionStorage.setItem('teacher-session', auth.token)
    dialog.close(); await loadTeacherDashboard()
  } catch (err) { error.textContent = err.message || '로그인할 수 없어요.' }
})
async function loadTeacherDashboard() {
  const panel = document.querySelector('#teacher-view')
  document.querySelector('#student-view').hidden = true; document.querySelector('#login-panel').hidden = true; panel.hidden = false
  panel.innerHTML = '<p>교사 기록을 불러오고 있어요…</p>'
  try {
    const response = await fetch('/api/teacher/records', { headers: { Authorization: `Bearer ${sessionStorage.getItem('teacher-session')}` } })
    if (!response.ok) throw new Error('기록 서버가 연결되지 않았어요.')
    const data = await response.json(); renderTeacher(data.records || [])
  } catch { panel.innerHTML = '<button class="text-button back-student">← 학생 화면</button><h2>기록을 불러오지 못했어요</h2><p>잠시 후 다시 시도하거나 관리자에게 알려 주세요.</p>'; panel.querySelector('.back-student').onclick = () => { panel.hidden = true; document.querySelector('#login-panel').hidden = false } }
}
function renderTeacher(items) {
  const panel = document.querySelector('#teacher-view')
  const grouped = Object.groupBy ? Object.groupBy(items, x => x.id) : items.reduce((o,x) => ((o[x.id] ||= []).push(x),o), {})
  const people = Object.entries(grouped).map(([id, list]) => ({ id, name:list.at(-1).name, list, request: list.some(r => r.needsTeacher === true) }))
  panel.innerHTML = `<div class="section-title"><span class="step">교사</span><div><h2>학생 마음 살펴보기</h2><p>학생이 직접 대화를 요청한 기록을 확인하고 학생과 이야기해 주세요. 감정의 종류나 반복만으로 학생을 판단하지 않습니다.</p></div></div><div class="teacher-tabs"><button data-filter="all">전체 ${people.length}</button><button data-filter="request">학생 대화 요청 ${people.filter(p=>p.request).length}</button></div><div id="teacher-students">${people.map(p => `<button class="student-row ${p.request?'concern':''}" data-id="${p.id}"><span><strong>${escapeHtml(p.name)}</strong><small>최근 ${p.list.length}회 기록</small></span><span>${p.request?'학생이 대화를 요청했어요':'기록 살펴보기'} →</span></button>`).join('') || '<p>아직 저장된 기록이 없어요.</p>'}</div><div id="student-detail"></div><section class="materials"><h3>감정 교육 자료 · RAG 참고 자료</h3><p>교사가 확인한 자료만 등록해 주세요. 그림 자료는 연결 감정 후보와 색상 팔레트 비교에 사용합니다.</p><form id="material-form"><input id="material-title" placeholder="자료 제목" maxlength="120" required><textarea id="material-text" placeholder="교사가 검토한 감정 교육 자료를 입력하세요." maxlength="12000" required></textarea><label>파일에서 불러오기 <input id="material-file" type="file" accept=".txt,.md,text/plain,text/markdown"></label><button class="primary">자료 저장</button><span id="material-status" role="status"></span></form><form id="image-material-form" class="image-material-form"><h4>감정 표현 그림 자료 추가</h4><p>그림 자료에 연결할 감정 후보를 정해 주세요. AI는 그림의 내용이 아니라 색상 팔레트를 비교합니다.</p><input id="image-material-title" placeholder="그림 자료 제목" maxlength="120" required><textarea id="image-material-text" placeholder="자료 설명 (20자 이상)" maxlength="12000" required></textarea><label>연결할 감정 후보<select id="image-material-mood" required><option value="">후보 선택</option>${moods.map(m=>`<option value="${m.id}">${m.name}</option>`).join('')}</select></label><label>그림 이미지 <input id="image-material-file" type="file" accept="image/*" required></label><button class="primary">그림 자료 저장</button><span id="image-material-status" role="status"></span></form><div id="material-list"></div></section><button class="text-button" id="teacher-exit">나가기</button>`
  panel.querySelector('#teacher-exit').onclick = () => { sessionStorage.removeItem('teacher-session'); panel.hidden=true; document.querySelector('#login-panel').hidden=false }
  panel.querySelector('#teacher-students').addEventListener('click', e => { const row=e.target.closest('.student-row'); if(!row)return; const p=people.find(x=>x.id===row.dataset.id); panel.querySelector('#student-detail').innerHTML=`<h3>${escapeHtml(p.name)} · 마음 기록</h3><p>${p.request?'학생이 선생님과 이야기하고 싶다고 선택했어요. 학생과 직접 대화해 주세요.':'학생이 기록 공개 범위와 대화 요청을 선택합니다. 마음의 종류만으로 판단하지 말고, 필요하면 학생에게 먼저 물어봐 주세요.'}</p>${p.list.map(r=>`<article class="record-row"><i style="--mood:${moods.find(m=>m.id===r.mood)?.hex||'#bbb'}"></i><div><strong>${escapeHtml(r.label)}${r.needsTeacher?' · 대화 요청':''}</strong><small>${new Date(r.date).toLocaleDateString('ko-KR')}</small><p>${escapeHtml(r.note||'학생이 추가 메모를 남기지 않았어요.')}</p></div></article>`).join('')}` })
  panel.querySelectorAll('.teacher-tabs button').forEach(b => b.onclick=()=>panel.querySelectorAll('.student-row').forEach(r=>r.hidden=b.dataset.filter==='request'&&!r.classList.contains('concern')))
  panel.querySelector('#material-file').addEventListener('change', async e => { const file=e.target.files?.[0]; if(file){panel.querySelector('#material-title').value=file.name.replace(/\.(txt|md)$/i,'');panel.querySelector('#material-text').value=await file.text()} })
  panel.querySelector('#image-material-form').addEventListener('submit', async e => { e.preventDefault(); const form=e.currentTarget, status=panel.querySelector('#image-material-status'), file=panel.querySelector('#image-material-file').files?.[0]; if(!file)return; try { const bitmap=await createImageBitmap(file), canvas=document.createElement('canvas'), scale=Math.min(1,480/Math.max(bitmap.width,bitmap.height)); canvas.width=Math.max(1,Math.round(bitmap.width*scale)); canvas.height=Math.max(1,Math.round(bitmap.height*scale)); canvas.getContext('2d').drawImage(bitmap,0,0,canvas.width,canvas.height); bitmap.close(); const imageData=canvas.toDataURL('image/jpeg',0.58), colorProfile=extractColorProfile(canvas); const response=await fetch('/api/teacher/materials',{method:'POST',headers:{'Content-Type':'application/json',Authorization:`Bearer ${sessionStorage.getItem('teacher-session')}`},body:JSON.stringify({kind:'image',title:panel.querySelector('#image-material-title').value,text:panel.querySelector('#image-material-text').value,mood:panel.querySelector('#image-material-mood').value,imageData,palette:colorProfile.palette,coverage:colorProfile.coverage})}); const data=await response.json().catch(()=>({})); if(!response.ok)throw new Error(data.error||'그림 자료를 저장하지 못했어요.'); status.textContent='그림 자료를 저장했어요.';form.reset();loadMaterials() } catch(err) { status.textContent=err.message||'그림 자료를 처리하지 못했어요.' } })
  panel.querySelector('#material-form').addEventListener('submit', async e => { e.preventDefault(); const status=panel.querySelector('#material-status'); try { const response=await fetch('/api/teacher/materials',{method:'POST',headers:{'Content-Type':'application/json',Authorization:`Bearer ${sessionStorage.getItem('teacher-session')}`},body:JSON.stringify({title:panel.querySelector('#material-title').value,text:panel.querySelector('#material-text').value})});if(!response.ok)throw new Error('자료를 저장하지 못했어요.');status.textContent='자료를 저장했어요.';e.currentTarget.reset();loadMaterials()}catch(err){status.textContent=err.message} })
  loadMaterials()
  async function loadMaterials(migrate=true){try{const response=await fetch('/api/teacher/materials',{headers:{Authorization:`Bearer ${sessionStorage.getItem('teacher-session')}`}});if(!response.ok)return;const data=await response.json();panel.querySelector('#material-list').innerHTML=(data.materials||[]).map(m=>`<div class="material-row"><strong>${escapeHtml(m.title)}${m.builtIn?' · 기본 문서':m.kind==='image'?' · 그림 자료 · '+(moodName(m.mood)||'감정 후보'):''}</strong>${m.builtIn?'':'<button type="button" data-material="'+m.id+'">삭제</button>'}</div>`).join('');panel.querySelectorAll('[data-material]').forEach(btn=>btn.onclick=async()=>{await fetch(`/api/teacher/materials/${btn.dataset.material}`,{method:'DELETE',headers:{Authorization:`Bearer ${sessionStorage.getItem('teacher-session')}`}});loadMaterials()});if(migrate){const missing=(data.materials||[]).filter(m=>m.kind==='image'&&!m.hasPalette);let updated=0;for(const material of missing){try{const imageResponse=await fetch(`/api/teacher/materials/${material.id}/image`,{headers:{Authorization:`Bearer ${sessionStorage.getItem('teacher-session')}`}}),imageData=await imageResponse.json();if(!imageResponse.ok)continue;const image=new Image();image.src=imageData.imageData;await image.decode();const profile=extractColorProfile(image);if(!profile.palette.length)continue;const saved=await fetch(`/api/teacher/materials/${material.id}/palette`,{method:'POST',headers:{'Content-Type':'application/json',Authorization:`Bearer ${sessionStorage.getItem('teacher-session')}`},body:JSON.stringify(profile)});if(saved.ok)updated++}catch{}}if(updated)loadMaterials(false)}}catch{/* Materials are optional until the backend is deployed. */}}
}
function moodName(id) { return moods.find(m=>m.id===id)?.name || '' }
function extractColorProfile(source) {
  const canvas=document.createElement('canvas'), width=source.videoWidth||source.naturalWidth||source.width, height=source.videoHeight||source.naturalHeight||source.height, scale=Math.min(1,128/Math.max(width,height));canvas.width=Math.max(1,Math.round(width*scale));canvas.height=Math.max(1,Math.round(height*scale));const ctx=canvas.getContext('2d',{willReadFrequently:true});ctx.drawImage(source,0,0,canvas.width,canvas.height);const pixels=ctx.getImageData(0,0,canvas.width,canvas.height).data,bins=Array.from({length:24},()=>({count:0,r:0,g:0,b:0}));let sampled=0,chromatic=0;for(let i=0;i<pixels.length;i+=16){const r=pixels[i],g=pixels[i+1],b=pixels[i+2],a=pixels[i+3];if(a<128)continue;sampled++;const max=Math.max(r,g,b),min=Math.min(r,g,b),sat=max?(max-min)/max:0;if(sat<0.15||max<28)continue;chromatic++;let hue;if(max===r)hue=60*((g-b)/(max-min)%6);else if(max===g)hue=60*((b-r)/(max-min)+2);else hue=60*((r-g)/(max-min)+4);if(hue<0)hue+=360;const bin=bins[Math.floor(hue/15)%24];bin.count++;bin.r+=r;bin.g+=g;bin.b+=b}const palette=bins.filter(x=>x.count).sort((a,b)=>b.count-a.count).slice(0,6).map(x=>({r:Math.round(x.r/x.count),g:Math.round(x.g/x.count),b:Math.round(x.b/x.count),share:Number((x.count/chromatic).toFixed(3))}));return{palette,coverage:sampled?Number((chromatic/sampled).toFixed(3)):0}
}
function readRecords() { try { return JSON.parse(localStorage.getItem(STORE)||'[]') } catch { return [] } }
function renderHistory() {
  const mine=records.filter(r=>student&&r.id===student.id).slice(-14)
  document.querySelector('#history-chart').innerHTML=mine.map(r=>`<span title="${escapeHtml(r.label)}" style="--mood:${moods.find(m=>m.id===r.mood)?.hex||'#bbb'}"></span>`).join('')||'<p>마음을 담으면 여기에 색이 쌓여요.</p>'
  document.querySelector('#history-list').innerHTML=mine.slice().reverse().slice(0,5).map(r=>`<div class="history-item"><i style="--mood:${moods.find(m=>m.id===r.mood)?.hex||'#bbb'}"></i><strong>${escapeHtml(r.label)}</strong><small>${new Date(r.date).toLocaleDateString('ko-KR')}</small></div>`).join('')
}
function escapeHtml(value='') { return String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])) }
