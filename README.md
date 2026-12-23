# Coil Garden

Coil Garden은 20×20 정원에서 초록 뱀을 움직이며 사과를 모으는 브라우저 게임입니다. HTML5 Canvas와 Vanilla JavaScript를 사용하며, PC 키보드와 모바일 터치로 플레이할 수 있습니다.

[Coil Garden 플레이](https://kjw200810-coder.github.io/coil-garden/) · [GitHub 저장소](https://github.com/kjw200810-coder/coil-garden)

## 로컬 실행

Node.js가 설치된 환경에서 프로젝트 폴더를 열고 실행합니다. npm 패키지를 별도로 설치할 필요는 없습니다.

```powershell
npm start
```

브라우저에서 [http://127.0.0.1:8000](http://127.0.0.1:8000)을 엽니다. PowerShell에서 npm 스크립트 실행이 제한되면 `npm.cmd start`를 사용하세요. Python 3가 설치되어 있다면 `python -m http.server 8000 --bind 127.0.0.1`도 사용할 수 있습니다. 서버를 종료하려면 Ctrl+C를 누릅니다.

## 게임 방법

1. 홈에서 난이도를 선택하고 **시작**을 누릅니다.
2. 사과를 먹을 때마다 몸이 한 칸 늘고 10점을 얻습니다.
3. 벽이나 몸에 부딪히면 게임이 끝나고, 보드를 모두 채우면 승리합니다. 결과 화면에서 **다시 시작** 또는 **홈**을 선택할 수 있습니다.

| 조작 | 키 또는 입력 |
| --- | --- |
| 이동 | 방향키 또는 WASD |
| 터치 이동 | 보드를 24 CSS px 이상 스와이프하거나 4방향 버튼 누르기 |
| 일시정지·재개 | 보드에 포커스한 상태에서 Space 또는 화면 버튼 |
| 시작·다시 시작·홈 | 화면 버튼 누르기 또는 버튼에 포커스한 뒤 Enter |

| 난이도 | 한 칸 이동 간격 |
| --- | ---: |
| 쉬움 | 180ms |
| 보통 (기본) | 130ms |
| 어려움 | 85ms |

다른 탭으로 전환하면 게임이 일시정지됩니다. 돌아온 뒤 **계속하기**를 누르세요. 최고 기록은 현재 브라우저에 난이도별로 저장되며, 저장이 제한된 환경에서는 페이지를 열어 둔 동안 유지됩니다.

## 테스트와 검증 범위

```powershell
npm test
```

PowerShell에서 npm 스크립트 실행이 제한되면 `npm.cmd test`를 사용하세요. Node.js 내장 테스트가 게임 규칙, 상태 전이, 난이도, 저장 예외, 스와이프 판정을 검증합니다.

공개 사이트에서 Windows용 Edge·Chrome·Firefox Nightly와 Playwright WebKit을 검증했습니다. 360·768·1440 CSS px 레이아웃, 키보드·터치 조작과 새로고침 후 최고 기록 복원을 환경별로 확인했습니다. WebKit은 iPhone 화면과 탭 입력을 에뮬레이션했습니다. 실제 iOS·Android 기기, Safari 앱 및 스크린 리더 실사용은 미검증입니다. 환경별 결과는 [개발 상태](current_status.md)에 기록했습니다.

## 프로젝트 구조

```text
snake game/
├── .nojekyll
├── AGENTS.md
├── PRD (1).md
├── README.md
├── current_status.md
├── index.html
├── style.css
├── package.json
├── scripts/
│   └── serve.mjs
├── src/
│   ├── game.js
│   ├── input.js
│   ├── main.js
│   ├── renderer.js
│   └── storage.js
└── tests/
    ├── game.test.mjs
    ├── input.test.mjs
    └── storage.test.mjs
```

## 개발 문서

- [제품 요구사항과 인수 기준](PRD%20%281%29.md)
- [개발 지침](AGENTS.md)
- [현재 개발 상태와 T01~T20 검증 결과](current_status.md)

## 배포 및 라이선스

GitHub Pages는 공개 저장소의 `main` 브랜치 루트에서 게임을 게시합니다. 공개 HTTPS 주소에서 Chrome으로 시작 버튼, Canvas 렌더링, 10점 획득과 새로고침 후 최고 기록 복원을 확인했습니다. 배포 검증 상세는 [개발 상태](current_status.md)에 기록했습니다.

UI와 Canvas 도형은 프로젝트에서 직접 제작했습니다. 공개 라이선스는 아직 정해지지 않았습니다.
