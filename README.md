# CHOCOBOWL Interaction

React + Vite로 만든 초코볼 취향 인터랙션 웹입니다.

## 실행

```sh
npm install
npm run dev
```

개발 주소: http://127.0.0.1:5173/

```sh
npm test
npm run build
npm run preview
```

`dist/`에 배포용 정적 파일이 생성됩니다.

## 사용 방법

- 내려오는 봉지를 마우스로 만지면 느려지고, 취향에 대한 문구와 눌림 효과가 나타납니다.
- 컬러 봉지를 아래 그릇에 끌어 놓으면 붓는 위치로 이동합니다. 화면 아래에서 드래그를 유지하면 자동 스크롤됩니다.
- 회색 봉지를 그릇에 놓으면 탄력 있게 튕깁니다.
- 화면이나 스페이스바를 길게 누르면 봉지가 더 기울고, 초코볼 낙하 속도와 흔들림·확대가 증가합니다. 떼면 원래대로 돌아옵니다.
- 200개가 쌓여 안정되면 브랜드 색상이 퍼지며 엔딩이 시작됩니다. 페이지는 1.5초 동안 한 화면으로 축소됩니다.
- 떠다니는 초코볼을 누르면 이야기가 펼쳐집니다. 다시 누르거나 바깥 클릭·Esc로 닫습니다.
- 회전하는 되돌리기 기호를 누르면 처음부터 다시 시작합니다.

키보드로도 봉지를 Tab으로 선택한 뒤 Enter를 눌러 진행할 수 있습니다. 진행 내용은 저장하지 않습니다.

## 코드 구성

- `src/BrandRain.jsx`: 봉지 생성·이동·드래그·반동
- `src/IntroPackage.jsx`: SVG 모양 판정과 국소 눌림 효과, SVG 캐시
- `src/introPackages.js`: 봉지 SVG·브랜드 이름·엔딩 색상
- `src/PourScene.jsx`: 누르기 입력·봉지 기울기·Canvas 갱신
- `src/physics.js`: 중력·충돌·더미 무너짐·200개 완료 판정
- `src/bowlRenderer.js`: 유리 그릇과 브랜드별 초코볼 그리기
- `src/EndingStories.jsx`, `src/endingStories.js`: 확대 가능한 엔딩 이야기
- `src/style.css`: 화면 구성·반응형·애니메이션
- `tests/physics.test.js`: 물리 동작 검증

SVG는 프로젝트 내부에 포함되어 있습니다. 외부 폰트나 애니메이션 라이브러리는 사용하지 않습니다. 움직임 줄이기 설정을 지원합니다.
