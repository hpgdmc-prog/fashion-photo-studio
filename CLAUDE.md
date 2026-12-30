# 패션삼성동 홍보사진 스튜디오 — 작업 이어받기 메모

## 무엇인가
옷 사진을 올리면 네이버 블로그·밴드·인스타·스토리용 홍보사진과 홍보 문구를 만들어 주는 웹앱(PWA).
- 주소: https://hpgdmc-prog.github.io/fashion-photo-studio/ (GitHub Pages, main 브랜치 루트)
- 사용자: 패션삼성동(구미 옥계동 여성 셀렉트숍) 운영자. 설명은 한국어로, 밝고 세련된 디자인 선호.

## 파일
- `index.html` 한 파일에 화면·스타일·스크립트 전부. 빌드 과정 없음.
- `sw.js` 서비스워커(같은 출처 GET만 네트워크 우선 캐시, AI 요청은 건드리지 않음). 버전 올릴 때 `CACHE` 이름도 같이 바꿀 것.
- `manifest.webmanifest`, `icon-192.png`, `icon-512.png` 설치용.
- 버전: `index.html`의 `APP_VERSION`과 `sw.js`의 `pss-x.y.z`를 함께 올림. 현재 1.3.0.

## 주요 구조 (index.html 스크립트)
- `SCENES` 장면 6종(스튜디오·모델 착용·감성 배경·고스트·플랫레이·디테일), `PLATFORMS` 4종, `FRAMES` 디자인 4종(사진만·미니멀·매거진·스티커).
- `buildPrompt()` 장면별 영어 프롬프트(옷 색·디자인 유지, 글자 금지).
- `callGemini()` Gemini API `/v1beta/interactions` 먼저, 실패 시 `generateContent`. 기본 모델 `gemini-nano-banana-2.1`.
- `callOpenAI()` `/v1/images/edits` (multipart, `image[]`). 기본 모델 `gpt-image-2.6-sunburst`.
- `findImage()` 응답 어디서든 base64 이미지를 찾음.
- `compose()` 캔버스로 플랫폼 크기·디자인·한글 글자를 입힘. `photoArea()`가 비율이 다르면 흐린 테두리를 깔고 있음(사용자가 어색하다고 함 → 바꿀 것).
- 무료 방식: `copyGeminiPrompt()`(제미나이 앱용 요청문, 여백 요청·전속 모델 옵션), '무료로 꾸미기'(올린 사진 그대로 `compose`).
- API 키는 localStorage(`pss_k_gemini`, `pss_k_openai`)에만 저장. 코드에 키를 넣지 말 것.

## 확인된 사실 (2026-12-28~30)
- Gemini API 이미지 생성은 무료 등급 없음. 나노바나나 2.1: 1K $0.034, 2K $0.05, 4K $0.113(구글 클라우드 가격표).
- OpenAI GPT-Image-2.6은 토큰 요금(이미지 출력 100만 토큰당 $30), 장당 금액 미확인.
- 구글 플로우는 공식 API 없음.
- 실제 유료 API 호출은 한 번도 시험하지 않음(키 없음).

## 사용자 피드백과 다음 할 일
1. '무료로 꾸미기' 결과가 홍보용으로 못 쓸 정도라는 평가(매장 배경·옷걸이가 그대로 보이고, 흐린 테두리가 사진 속 사진처럼 보임, 상품명 비우면 "이번 주 새로 들어온 옷"이 들어감).
2. 제안 중: 브라우저 안 무료 배경 지우기(`@imgly/background-removal`, AGPL, 모델 약 40~80MB 첫 실행 때 내려받음)로 옷만 오려 밝은 스튜디오 배경+그림자에 올리기. 흐린 테두리 제거. 사용자 승인 전.
3. 바꾼 뒤에는 실제 매장 사진(옷걸이에 걸린 바지 등)으로 시험할 것.
