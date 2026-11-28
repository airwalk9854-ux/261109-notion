# Firebase 배포 설정

## 준비

프로젝트 `maumilgi-ff57a`가 `.firebaserc`에 연결되어 있습니다. Firebase 프로젝트에 기본 DB가 `nam5`(미국)로 만들어졌지만 앱은 사용하지 않습니다. 앱 데이터는 서울 리전 `asia-northeast3`의 `student-records-kr` DB에 저장하며, Firestore 규칙, Functions, Hosting을 배포했습니다.

- Hosting: https://maumilgi-ff57a.web.app
- Functions API: https://asia-northeast3-maumilgi-ff57a.cloudfunctions.net/api
- Cloud Functions 이미지 자동 정리: 1일

```powershell
npm install -g firebase-tools
firebase login
Copy-Item .firebaserc.example .firebaserc
```

프로젝트에서 **Blaze 요금제**로 업그레이드하고 결제 계정을 연결하세요. Cloud Functions 배포와 Secret Manager 사용에는 Blaze가 필요합니다. 그 다음 서울 데이터베이스를 만드세요.

```powershell
node "$env:APPDATA\npm\node_modules\firebase-tools\lib\bin\firebase.js" firestore:databases:create student-records-kr --location=asia-northeast3 --project maumilgi-ff57a
```

이 저장소는 Firebase Functions 2세대를 사용합니다. Firestore API는 CLI로 활성화되어 있습니다.

## 비밀값 등록

교사 비밀번호와 세션 서명 키는 Secret Manager에 등록하며 소스 코드, 브라우저 번들, 저장소 파일에 기록하지 않습니다. 교사 비밀번호 입력 프롬프트에는 요청받은 `2545572`를 입력하세요. 세션 서명 키는 아래 명령이 생성합니다.

```powershell
firebase functions:secrets:set TEACHER_PASSWORD
firebase functions:secrets:set SESSION_SECRET
firebase functions:secrets:set OPENAI_API_KEY
```

`OPENAI_API_KEY`는 서버 측 AI 감정 피드백에 사용합니다. 비밀값은 터미널 기록이나 메시지에 붙여 넣지 말고 Secret Manager의 입력 프롬프트에 직접 입력하세요. OpenAI 연동을 사용하지 않으려면 Functions 코드에서 `OPENAI_API_KEY` Secret 바인딩과 `/api/feedback` 처리를 제거한 뒤 배포할 수 있습니다.

## 로컬 실행 및 배포

```powershell
cd functions
npm install
cd ..
npm.cmd run build
firebase emulators:start --only functions,firestore,hosting
```

로컬 에뮬레이터는 Secret Manager 값을 자동으로 받지 않습니다. 로컬 AI/인증 검증에는 `functions/.secret.local`을 사용하고, 이 파일은 커밋하지 마세요. 실제 배포:

```powershell
firebase deploy --only functions,firestore:rules,hosting
```

## 구현된 API와 개인정보

- 학생 로그인은 학번/이름을 받고, Firestore 문서 경로에는 서버 비밀키로 HMAC 처리한 학번만 씁니다. 원래 학번은 브라우저 세션 토큰에만 있어 학생 본인의 기록 조회에 사용됩니다.
- 감정 기록에는 표시 이름, 감정 코드와 학생이 직접 고른 표현, 선택 입력한 메모, 시각만 저장합니다. 사진이나 카메라 영상은 저장하지 않습니다.
- Firestore 직접 접근은 규칙으로 모두 차단하고 Functions가 서명된 세션을 확인한 뒤 읽고 씁니다. 교사 세션은 8시간 후 만료됩니다.
- 감정·자료는 `student-records-kr` 데이터베이스에 저장됩니다. 기본 데이터베이스는 CLI가 `nam5`에 생성했지만 앱에서는 사용하지 않습니다.
- `functions/knowledge/chat-feedback-guidelines.md`는 교사 자료 목록 조회 또는 첫 AI 요청 때 기본 RAG 문서로 자동 등록됩니다. 이 문서는 이 대화에서 정한 학생 감정 피드백 원칙을 정리하며 기본 문서는 대시보드에서 삭제할 수 없습니다.
- 학생이 카메라에서 사진 찍기를 누르면 브라우저 안에서 색상 팔레트만 추출합니다. 원본 사진은 서버나 OpenAI로 전송하지 않고 저장하지도 않습니다. AI에는 RGB 팔레트와 비율만 전달합니다.
- 교사가 RAG 그림 자료를 등록하면 원본 예시 이미지와 추출한 색상 팔레트, 연결 감정을 자료로 저장합니다. 기존 자료의 색상 팔레트는 교사 대시보드에서 자동 추출해 갱신합니다. 학생 카메라의 주된 색은 기존 여섯 색 카드에 직접 연결합니다. RAG 그림 팔레트는 유사한 예시와 피드백 문맥을 더하는 참고로 사용하며 고정 색상 연결을 바꾸지 않습니다. 그림의 사물, 선, 배치, 상징은 분석하지 않습니다.
- 학생의 채팅 문장은 AI 후속 답변을 만들 때 대화 문맥으로 전달합니다. 기록 저장 시 학생이 직접 입력한 말만 선택 감정과 함께 메모로 저장하고 AI 답변은 저장하지 않습니다.
- 학생 로그인은 학번과 이름만 확인하므로 학교 명부를 이용한 신원 확인은 아닙니다. 외부에 공개하기 전에 학생용 접근 코드를 추가하거나 학교 로그인과 연결하는 것을 권장합니다.
- 텍스트 RAG는 교사가 입력하거나 `.txt`/`.md` 파일에서 불러온 자료 중 단어가 겹치는 문맥을 전달합니다. 그림 RAG는 사진에서 추출한 색상 팔레트와 교사 그림 자료의 팔레트를 거리 비교해 가까운 감정 후보를 AI 대화에 제공합니다. 임베딩 벡터 검색은 포함하지 않습니다.
- 교사 화면에서 학생이 직접 대화를 요청한 기록만 별도로 모아 보여줍니다. 감정의 종류, 색, 반복 횟수, 변화 폭으로 자동 위험 분류를 하지 않습니다.
- 현재 Hosting rewrite는 동일 도메인의 `/api/**`를 서울 Functions로 전달합니다. 별도 도메인 CORS는 배포 전에 제한해야 합니다.

## 기존 OpenAI 키

기존 `.env.local`의 `VITE_OPENAI_API_KEY`를 Functions Secret `OPENAI_API_KEY`로 옮겨 현재 서버 피드백에 사용하고 있습니다. `VITE_` 값은 이전 빌드에서 브라우저에 포함되었을 수 있으므로, OpenAI 대시보드에서 해당 키를 폐기하고 새 키를 만든 뒤 다음 명령으로 Secret을 교체하세요. 값은 입력 프롬프트에서만 입력하면 됩니다.

```powershell
firebase functions:secrets:set OPENAI_API_KEY
firebase deploy --only functions:api
```

Secret 값을 바꾸면 Functions를 다시 배포해야 새 버전이 키를 사용합니다.
