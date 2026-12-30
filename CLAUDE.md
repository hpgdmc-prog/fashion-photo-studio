# 패션삼성동 홍보사진 스튜디오 — 작업 이어받기 메모

## 무엇인가
옷 사진을 올리면 네이버 블로그·밴드·인스타·스토리용 홍보사진과 홍보 문구를 만들어 주는 웹앱(PWA).
- 주소: https://hpgdmc-prog.github.io/fashion-photo-studio/ (GitHub Pages, main 브랜치 루트)
- 사용자: 패션삼성동(구미 옥계동 여성 셀렉트숍) 운영자. 설명은 한국어로, 밝고 세련된 디자인 선호.

## 파일
- `index.html` 한 파일에 화면·스타일·스크립트 전부. 빌드 과정 없음.
- `sw.js` 서비스워커(같은 출처 GET만 네트워크 우선 캐시, AI 요청은 건드리지 않음). 버전 올릴 때 `CACHE` 이름도 같이 바꿀 것.
- `manifest.webmanifest`, `icon-192.png`, `icon-512.png` 설치용.
- 버전: `index.html`의 `APP_VERSION`과 `sw.js`의 `pss-x.y.z`를 함께 올림. 현재 1.7.0. 둘이 다르면 새 버전 알림(`checkUpdate()`)이 안 뜨거나 계속 뜸.

## 주요 구조 (index.html 스크립트)
- `SCENES` 장면 6종(스튜디오·모델 착용·감성 배경·고스트·플랫레이·디테일), `PLATFORMS` 4종, `FRAMES` 디자인 6종(컬러 포스터·가격 강조·룩북·컬러블록·디테일 컷·사진만), `TONES` 바탕색 7종(`autoTone()`이 옷 색을 보고 고름).
- `buildPrompt()` 장면별 영어 프롬프트(옷 색·디자인 유지, 글자 금지).
- `callGemini()` Gemini API `/v1beta/interactions` 먼저, 실패 시 `generateContent`. 기본 모델 `gemini-nano-banana-2.1`.
- `callOpenAI()` `/v1/images/edits` (multipart, `image[]`). 기본 모델 `gpt-image-2.6-sunburst`.
- `findImage()` 응답 어디서든 base64 이미지를 찾음.
- `compose()` → `buildDoc()`가 디자인을 층(`plate` 바탕·장식, `subj` 옷, `crop` 확대, `text` 글자)으로 쌓은 `doc`을 만들고 `renderDoc()`이 그림. 디자인 함수 `dPoster/dPrice/dLook/dBlock/dDetail/dClean`에서 글자는 꼭 `put()`/`headUp()`, 옷은 `subject()`로 넣어야 직접 꾸미기에서 고칠 수 있음. 글자의 `k`는 상품 정보와의 연결(`roleText()`), 직접 고치면 끊어짐. 스토리는 앱 버튼에 가리지 않게 위 210·아래 270px 안쪽에 글자를 둠. 할인율은 정가와 판매가가 모두 있을 때만 `offRate()`가 계산. 이름·가격이 비면 지어내지 않음.
- 홍보 목적 '직접 입력'(`type:'custom'`, `iPurpose`) → `typeTxt()`.
- 직접 꾸미기: `editOutput()` → `openEditor()`(전역 `ED`) → 완료하면 `r.edits[출력]`에 저장되고 디자인을 바꿔도 유지. 저장함은 IndexedDB `pss`/`designs`(`saveDesign`, `openDesign`), 다른 상품에 쓸 때 `refill()`·`fitDoc()`. 저장 형식(`doc`)을 바꾸면 예전에 저장한 디자인도 열리는지 확인할 것.
- 여러 장: `MAX_PHOTOS` 10장까지(AI에는 앞 4장만 보냄). 사진마다 결과 1개 + '한 장에 모음'(`dMulti`, `r.srcs`, 층마다 `L.im`). `ST.first`면 둘째 장부터 글자 없이. `renderSet()`/`sendAll()`이 방금 만든 묶음을 크기별로 한꺼번에 공유(휴대폰)·내려받기(컴퓨터).
- `cutout()` 브라우저 안 배경 지우기(`@imgly/background-removal` 1.7.0, AGPL) → `cleanCut()`이 조각·옷걸이 고리 정리. 옷을 못 찾으면 원본 사진으로 꾸밈.
- 무료 방식: `copyGeminiPrompt()`(제미나이 앱용 요청문, 여백 요청·전속 모델 옵션), '무료로 꾸미기'(배경을 지운 옷을 `compose`, 체크를 끄면 올린 사진 그대로).
- API 키는 localStorage(`pss_k_gemini`, `pss_k_openai`)에만 저장. 코드에 키를 넣지 말 것.

## 확인된 사실 (2026-12-28~30)
- Gemini API 이미지 생성은 무료 등급 없음. 나노바나나 2.1: 1K $0.034, 2K $0.05, 4K $0.113(구글 클라우드 가격표).
- OpenAI GPT-Image-2.6은 토큰 요금(이미지 출력 100만 토큰당 $30), 장당 금액 미확인.
- 구글 플로우는 공식 API 없음.
- 실제 유료 API 호출은 한 번도 시험하지 않음(키 없음).

## 사용자 피드백과 다음 할 일
1. 베이지에 작은 글자만 있는 디자인은 "구리다"는 평가 → 1.5.0에서 큰 글자·뚜렷한 색·잘 보이는 가격으로 새로 만듦. 되돌리지 말 것.
2. 상품명이 비었을 때 대신 넣는 문구, 흐린 테두리는 쓰지 말 것.
3. 실제 매장 사진(옷걸이에 걸린 바지 등)으로 아직 시험하지 않음.
