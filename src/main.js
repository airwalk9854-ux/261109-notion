import './style.css'

const configuredApiKey = import.meta.env.VITE_OPENAI_API_KEY?.trim() || ''
const demoMode = import.meta.env.MODE === 'demo'
const model = 'gpt-5-mini'
const googleFormEndpoint = 'https://docs.google.com/forms/d/e/1FAIpQLSdsz-nFEDm7KIGQtdBi9Pu_L9qdux9Q5Ppu5rtn_pMAdwI9SA/formResponse'
const moods = [
  { id: 'anger', title: '분노', detail: '화가 나고 마음이 뜨거워요', colors: '빨강과 주황', swatch: 'anger' },
  { id: 'joy', title: '기쁨과 행복', detail: '좋은 일이 있어 마음이 환해요', colors: '노랑과 무지개', swatch: 'joy' },
  { id: 'sadness', title: '슬픔과 우울', detail: '마음이 가라앉고 무거워요', colors: '짙은 파랑과 회색', swatch: 'sadness' },
  { id: 'anxiety', title: '불안과 공포와 혼란', detail: '걱정이 많고 마음이 복잡해요', colors: '검정과 붉은 파편', swatch: 'anxiety' },
  { id: 'weight', title: '중압감과 삶의 무게', detail: '해야 할 일이 버겁게 느껴져요', colors: '갈색과 그라데이션', swatch: 'weight' },
  { id: 'calm', title: '평온과 치유', detail: '천천히 숨을 고르고 싶어요', colors: '연초록과 하늘색', swatch: 'calm' },
]
const demoMessages = {
  anger: '화가 난 마음도 네가 소중하게 여기는 것이 있다는 신호일 수 있어요. 잠깐 숨을 고르고, 지금 느끼는 마음을 천천히 살펴봐도 괜찮아요.',
  joy: '기쁜 순간을 마음껏 누려도 좋아요. 오늘의 반짝이는 기분이 오래 기억될 수 있도록 작은 장면 하나를 간직해 보세요.',
  sadness: '마음이 가라앉는 날에는 서두르지 않아도 괜찮아요. 오늘을 버텨낸 것만으로도 충분히 애쓰고 있어요.',
  anxiety: '걱정이 한꺼번에 밀려오면 지금 할 수 있는 작은 일 하나만 바라봐도 좋아요. 모든 답을 지금 당장 찾지 않아도 괜찮아요.',
  weight: '해야 할 일이 무겁게 느껴질 때는 잠시 쉬어 가도 괜찮아요. 하나씩 나누어 보면 지금보다 조금 가벼워질 수 있어요.',
  calm: '지금의 평온을 천천히 느껴보세요. 당신은 쉬어 갈 자격이 있고, 회복하는 시간도 앞으로 나아가는 시간이에요.',
}

document.querySelector('#app').innerHTML = `
  <header class="topbar"><a class="wordmark" href="#top" aria-label="마음의 색 홈">마음의 색<span> / COLOR STUDY</span></a><div class="api-controls"><div class="api-state" id="api-state" role="status" aria-live="polite"><i></i><span>키 미설정</span></div><button id="check-api" class="check-api" type="button">API 연결 확인</button></div></header>
  <main id="top">
    <section class="intro" aria-labelledby="page-title"><div class="intro-copy"><p class="kicker">오늘의 감정 기록</p><h1 id="page-title">마음에도<br>색이 있다면</h1><p class="lede">지금 마음에 가까운 색을 골라보세요.<br>당신의 감정에 어울리는 응원의 말을 전할게요.</p></div><div class="color-study" data-mood="anger" aria-hidden="true"><div class="study-ring"></div><div class="study-disc"></div><span>01 — 06</span></div></section>
    <section id="student-step" class="student-step" aria-labelledby="student-heading"><form id="student-form"><p class="kicker">01 / 학생 정보</p><h2 id="student-heading">먼저 정보를 입력해 주세요.</h2><div class="student-fields"><label>학년<input id="student-grade" name="grade" type="number" min="1" max="3" inputmode="numeric" required></label><label>반<input id="student-class" name="class" type="number" min="1" max="30" inputmode="numeric" required></label><label>번호<input id="student-number" name="number" type="number" min="1" max="50" inputmode="numeric" required></label><label class="student-name">이름<input id="student-name" name="name" type="text" maxlength="30" autocomplete="name" required></label></div><button class="send-button" type="submit"><span>정보 입력 완료</span><span aria-hidden="true">↗</span></button></form></section>
    <div id="student-summary" class="student-summary" hidden><span id="student-summary-text"></span><button id="edit-student" type="button">정보 수정</button></div>
    <section class="workbench" aria-label="감정 선택과 응원 메시지" hidden>
      <div class="mood-panel"><div class="section-head"><div><p class="kicker">01 / 감정 선택</p><h2>어떤 마음인가요?</h2></div><span class="count">6가지 감정</span></div>
        <div class="mood-list">${moods.map((mood, index) => `<button class="mood-option${index === 0 ? ' is-selected' : ''}" type="button" data-mood="${mood.id}" aria-pressed="${index === 0}"><span class="swatch ${mood.swatch}" aria-hidden="true"></span><span class="mood-copy"><strong>${mood.title}</strong><small>${mood.detail}</small></span><span class="mood-colors">${mood.colors}</span><span class="selection-mark" aria-hidden="true"></span></button>`).join('')}</div>
        <label class="note-label" for="note">마음에 덧붙이고 싶은 말 <span>선택 사항</span></label><textarea id="note" maxlength="300" placeholder="무슨 일이 있었는지, 어떤 기분인지 적어도 좋아요."></textarea><div class="form-foot"><span id="char-count">0 / 300</span><button id="send-button" class="send-button" type="button"><span>응원 메시지 받기</span><span aria-hidden="true">↗</span></button></div>
      </div>
      <aside class="result-panel" data-mood="anger" aria-live="polite"><div class="result-top"><p class="kicker">02 / 마음의 응답</p><span class="spark" aria-hidden="true">✳</span></div><div id="result-content" class="result-content"><span class="result-index">A NOTE FOR YOU</span><h2>마음을 고르면<br>응원이 도착해요.</h2><p>어떤 감정이든 괜찮아요.<br>지금의 마음을 그대로 들여다봐요.</p></div><div class="result-bottom"><span>당신의 감정은 소중합니다.</span><span>COLOR STUDY · 2026</span></div></aside>
    </section>
    <div id="record-submit" class="record-submit" hidden><button id="submit-record" class="send-button" type="button"><span>감정 기록 Google Form에 제출</span><span aria-hidden="true">↗</span></button><p id="submit-status" role="status" aria-live="polite"></p></div>
    ${demoMode ? '' : '<section class="key-entry" id="key-entry" hidden aria-label="API 키 설정"><label for="api-key">OpenAI API 키</label><input id="api-key" type="password" autocomplete="off" spellcheck="false" placeholder="OpenAI API key"><p>키는 이 페이지에서만 사용하며 저장하지 않습니다. 연결 확인을 눌러 실제 요청을 확인할 수 있어요.</p></section>'}
    <p class="privacy-note">${demoMode ? '데모 버전에서는 OpenAI API 요청과 Google Form 전송을 하지 않습니다.' : '학년·반·번호·이름·감정·문구는 제출할 때 Google Form으로 전송됩니다. 응원 문구 생성 요청에는 학생 정보가 포함되지 않습니다.'}</p>
  </main>
  <footer><span>마음의 색 — 작은 감정 기록</span><span>${demoMode ? '데모 응답 · API 호출 없음' : `Responses API · ${model}`}</span></footer>
`

const state = document.querySelector('#api-state')
const sendButton = document.querySelector('#send-button')
const checkButton = document.querySelector('#check-api')
const result = document.querySelector('#result-content')
const keyEntry = document.querySelector('#key-entry')
const keyInput = document.querySelector('#api-key')
const studentForm = document.querySelector('#student-form')
const studentStep = document.querySelector('#student-step')
const studentSummary = document.querySelector('#student-summary')
const studentSummaryText = document.querySelector('#student-summary-text')
const workbench = document.querySelector('.workbench')
const recordSubmit = document.querySelector('#record-submit')
const submitRecordButton = document.querySelector('#submit-record')
const submitStatus = document.querySelector('#submit-status')
let selectedMood = moods[0]
let pending = false
let student = null
let formSubmitted = false

function getApiKey() {
  return keyInput?.value.trim() || configuredApiKey
}

function setState(label, kind = '') {
  state.className = `api-state${kind ? ` ${kind}` : ''}`
  state.querySelector('span').textContent = label
}

if (demoMode) {
  checkButton.hidden = true
  setState('데모 모드')
} else {
  if (!configuredApiKey) keyEntry.hidden = false
  setState(getApiKey() ? '연결 미확인' : '키 미설정')
}

studentForm.addEventListener('submit', (event) => {
  event.preventDefault()
  if (!studentForm.reportValidity()) return

  student = {
    grade: document.querySelector('#student-grade').value,
    classNumber: document.querySelector('#student-class').value,
    number: document.querySelector('#student-number').value,
    name: document.querySelector('#student-name').value.trim(),
  }
  studentSummaryText.textContent = `${student.grade}학년 ${student.classNumber}반 ${student.number}번 · ${student.name}`
  studentStep.hidden = true
  studentSummary.hidden = false
  workbench.hidden = false
  recordSubmit.hidden = false
})

document.querySelector('#edit-student').addEventListener('click', () => {
  studentStep.hidden = false
  studentSummary.hidden = true
  workbench.hidden = true
  recordSubmit.hidden = true
})

submitRecordButton.addEventListener('click', async () => {
  if (!student || pending || formSubmitted) return
  if (demoMode) {
    submitStatus.textContent = '데모 버전에서는 Google Form으로 실제 전송하지 않았습니다.'
    return
  }

  const params = new URLSearchParams()
  params.set('entry.1091739921', student.grade)
  params.set('entry.1096679768', student.classNumber)
  params.set('entry.1435217283', student.number)
  params.set('entry.58063742', student.name)
  params.set('entry.1771000194', selectedMood.title)
  params.set('entry.771261942', document.querySelector('#note').value.trim())

  pending = true
  submitRecordButton.disabled = true
  submitRecordButton.querySelector('span').textContent = '제출 요청 중'
  submitStatus.textContent = ''
  try {
    await fetch(googleFormEndpoint, {
      method: 'POST',
      mode: 'no-cors',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8' },
      body: params.toString(),
    })
    formSubmitted = true
    submitStatus.textContent = '제출 요청을 보냈습니다. Google Form 응답에서 접수 여부를 확인해 주세요.'
  } catch {
    submitStatus.textContent = '전송하지 못했습니다. 인터넷 연결을 확인하고 다시 시도해 주세요.'
  } finally {
    pending = false
    submitRecordButton.disabled = formSubmitted
    submitRecordButton.querySelector('span').textContent = formSubmitted ? '제출 완료' : '감정 기록 Google Form에 제출'
  }
})

keyInput?.addEventListener('input', () => {
  if (!configuredApiKey) setState(getApiKey() ? '연결 미확인' : '키 미설정')
})

checkButton.addEventListener('click', async () => {
  if (demoMode) return
  if (pending) return
  const apiKey = getApiKey()
  if (!apiKey) {
    setState('키 미설정')
    result.innerHTML = '<span class="result-index">API KEY REQUIRED</span><h2>키를 먼저 설정해 주세요.</h2><p>프로젝트 루트의 .env.local에 API 키를 입력한 다음 개발 서버를 다시 시작해 주세요.</p>'
    return
  }

  pending = true
  checkButton.disabled = true
  checkButton.textContent = '연결 확인 중'
  setState('연결 미확인')
  try {
    const response = await fetch('https://api.openai.com/v1/responses', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
      body: JSON.stringify({ model, input: 'Reply with OK.', store: false, reasoning: { effort: 'low' }, max_output_tokens: 100 }),
    })
    const data = await response.json().catch(() => ({}))
    if (!response.ok) throw Object.assign(new Error(explainError(response.status, data.error?.message)), { status: response.status })
    if (data.status === 'incomplete') throw new Error('응답이 출력 한도에 도달해 완료되지 않았어요. 다시 확인해 주세요.')
    setState('요청 성공', 'success')
    result.innerHTML = '<span class="result-index">API CONNECTION</span><h2>연결이 확인됐어요.</h2><p>Responses API 요청이 정상적으로 완료됐습니다. 감정을 골라 응원 메시지를 받아보세요.</p>'
  } catch (error) {
    setState(error.status ? '요청 실패' : '연결 오류', 'error')
    result.innerHTML = '<span class="result-index">REQUEST ISSUE</span><h2>연결을 확인하지 못했어요.</h2><p class="error-copy"></p>'
    result.querySelector('.error-copy').textContent = error.message || '네트워크 연결을 확인한 뒤 다시 시도해 주세요.'
  } finally {
    pending = false
    checkButton.disabled = false
    checkButton.textContent = 'API 연결 확인'
  }
})

document.querySelectorAll('.mood-option').forEach((button) => {
  button.addEventListener('click', () => {
    if (pending) return
    selectedMood = moods.find((mood) => mood.id === button.dataset.mood)
    document.querySelectorAll('.mood-option').forEach((option) => {
      const active = option === button
      option.classList.toggle('is-selected', active)
      option.setAttribute('aria-pressed', String(active))
    })
    document.querySelector('.result-panel').dataset.mood = selectedMood.swatch
    document.querySelector('.color-study').dataset.mood = selectedMood.swatch
    formSubmitted = false
    submitRecordButton.disabled = false
    submitRecordButton.querySelector('span').textContent = '감정 기록 Google Form에 제출'
    submitStatus.textContent = ''
  })
})

document.querySelector('#note').addEventListener('input', (event) => {
  document.querySelector('#char-count').textContent = `${event.target.value.length} / 300`
  formSubmitted = false
  submitRecordButton.disabled = false
  submitRecordButton.querySelector('span').textContent = '감정 기록 Google Form에 제출'
  submitStatus.textContent = ''
})

function explainError(status, apiMessage) {
  if (status === 401) return 'API 키가 올바르지 않아요. .env.local의 키를 확인하고 개발 서버를 다시 시작해 주세요.'
  if (status === 403) return '이 키에 요청 권한이 없어요. 프로젝트 권한과 모델 접근을 확인해 주세요.'
  if (status === 429) return '요청 한도 또는 사용 가능 금액을 확인해 주세요. 잠시 후 다시 시도할 수 있어요.'
  if (status >= 500) return 'OpenAI 서비스에서 오류가 발생했어요. 잠시 후 다시 시도해 주세요.'
  if (apiMessage) return `요청을 처리하지 못했어요: ${apiMessage}`
  return '요청에 실패했어요. 네트워크와 API 설정을 확인해 주세요.'
}

sendButton.addEventListener('click', async () => {
  if (pending) return
  if (demoMode) {
    pending = true
    const requestedMood = selectedMood
    sendButton.disabled = true
    document.querySelectorAll('.mood-option').forEach((option) => { option.disabled = true })
    sendButton.innerHTML = '<span class="spinner" aria-hidden="true"></span><span>응원 문구를 준비하고 있어요</span>'
    result.innerHTML = '<span class="result-index">DEMO RESPONSE</span><h2>마음을 살펴보고 있어요.</h2><p class="loading-copy">잠시만 기다려 주세요.</p>'
    setState('데모 모드')
    await new Promise((resolve) => window.setTimeout(resolve, 450))
    result.innerHTML = `<span class="result-index">DEMO RESPONSE · API 미사용</span><h2>${requestedMood.title}</h2><p class="message-text"></p>`
    result.querySelector('.message-text').textContent = demoMessages[requestedMood.id]
    pending = false
    sendButton.disabled = false
    document.querySelectorAll('.mood-option').forEach((option) => { option.disabled = false })
    sendButton.innerHTML = '<span>응원 메시지 받기</span><span aria-hidden="true">↗</span>'
    return
  }
  const apiKey = getApiKey()
  if (!apiKey) {
    setState('키 미설정')
    result.innerHTML = '<span class="result-index">API KEY REQUIRED</span><h2>키를 먼저 설정해 주세요.</h2><p>프로젝트 루트의 .env.local에 API 키를 입력한 다음 개발 서버를 다시 시작해 주세요.</p>'
    return
  }

  pending = true
  const requestedMood = selectedMood
  sendButton.disabled = true
  document.querySelectorAll('.mood-option').forEach((option) => { option.disabled = true })
  sendButton.innerHTML = '<span class="spinner" aria-hidden="true"></span><span>마음을 살피는 중</span>'
  result.innerHTML = '<span class="result-index">A MOMENT, PLEASE</span><h2>응원할 말을<br>고르고 있어요.</h2><p class="loading-copy">잠시만 기다려 주세요.</p>'
  setState('연결 미확인')

  const note = document.querySelector('#note').value.trim()
  const input = `사용자의 감정: ${requestedMood.title}\n색의 이미지: ${requestedMood.colors}\n사용자가 덧붙인 말: ${note || '없음'}\n\n이 감정을 판단하거나 진단하지 말고, 감정을 인정하며 따뜻하고 구체적인 한국어 응원 메시지를 2~4문장으로 써 주세요. 사용자의 말을 존중하고 해결책을 강요하지 마세요. 위기 상황이 드러나지 않는 한 위기 대응 문구를 임의로 추가하지 마세요.`

  try {
    const response = await fetch('https://api.openai.com/v1/responses', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
      body: JSON.stringify({ model, input, store: false, reasoning: { effort: 'low' }, max_output_tokens: 500 }),
    })
    const data = await response.json().catch(() => ({}))
    if (!response.ok) throw Object.assign(new Error(explainError(response.status, data.error?.message)), { status: response.status })
    if (data.status === 'incomplete') {
      const reason = data.incomplete_details?.reason
      throw new Error(reason === 'max_output_tokens' ? '응답이 출력 한도에 도달해 완료되지 않았어요. 다시 눌러 주세요.' : '응답이 완료되지 않았어요. 잠시 후 다시 시도해 주세요.')
    }

    setState('요청 성공', 'success')
    const message = (data.output || []).flatMap((item) => item.content || []).filter((item) => item.type === 'output_text').map((item) => item.text).join('\n').trim()
    if (!message) throw new Error('응답에 표시할 텍스트가 없어요. 다시 요청해 주세요.')
    result.innerHTML = `<span class="result-index">A NOTE FOR YOU</span><h2>${requestedMood.title}</h2><p class="message-text"></p>`
    result.querySelector('.message-text').textContent = message
  } catch (error) {
    if (error.status) setState('요청 실패', 'error')
    else if (!state.classList.contains('success')) setState('연결 오류', 'error')
    result.innerHTML = '<span class="result-index">REQUEST ISSUE</span><h2>응답을 가져오지 못했어요.</h2><p class="error-copy"></p>'
    result.querySelector('.error-copy').textContent = error.message || '네트워크 연결을 확인한 뒤 다시 시도해 주세요.'
  } finally {
    pending = false
    sendButton.disabled = false
    document.querySelectorAll('.mood-option').forEach((option) => { option.disabled = false })
    sendButton.innerHTML = '<span>응원 메시지 받기</span><span aria-hidden="true">↗</span>'
  }
})
