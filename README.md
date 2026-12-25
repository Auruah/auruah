# AURUAH

https://auruah.com — 이미지, 실제 3D 코인과 사운드로 구성한 전체 화면 브랜딩 사이트.

2026-12-25 사용자 요청에 따라 설명 문구, 백서, 토크노믹스, 로드맵, 텍스트 메뉴를 화면에서 제거했습니다. 이전 안내 페이지는 Git 이력에 보존되어 있습니다. 브랜드명과 조작 설명은 문서 메타데이터 및 접근성 이름으로만 제공됩니다.

## 비주얼

- Runway로 금·숨결·정신·영혼을 상징하는 코인과 금빛 아우라 배경을 제작했습니다.
- `assets/brand/coin.webp`: 즉시 표시되는 투명 코인 이미지.
- `assets/brand/aura.webp` 및 `aura-mobile.webp`: 가로·세로 화면 전용 금빛 배경.
- `assets/brand/auruah-coin.glb`: 같은 코인 이미지를 바탕으로 Runway가 만든 실제 PBR 3D 모델. 약 8만 삼각형이며 웹용 텍스처는 2K입니다.
- WebGL 2 지원 환경은 Three.js 0.188.0으로 GLB를 표시합니다. 코인을 드래그하거나 포커스한 뒤 화살표 키로 회전하며 Home 키로 초기 방향으로 돌아갑니다.
- WebGL을 지원하지 않거나 모델 로딩에 실패한 환경은 같은 코인 이미지에 원근 모션을 적용합니다. WebGL 미지원 환경에서는 무거운 GLB 다운로드를 시작하지 않습니다.
- 원본 이미지와 원본 GLB는 `.design-source/`에 보존하고 Git 및 배포에서 제외합니다. 공개 화면은 최적화된 자산만 사용합니다.

## 사운드 및 접근성

55초 오리지널 배경 사운드의 자동 재생을 시도합니다. 브라우저가 제한하면 첫 터치·클릭·키 입력으로 시작합니다. 오른쪽 아래 스피커 아이콘으로 끌 수 있고, 끈 뒤에는 다른 화면 터치로 다시 시작하지 않습니다. 탭을 벗어나면 일시정지합니다.

오른쪽 아래 모션 아이콘은 모든 움직임을 멈추거나 재개합니다. 시스템의 모션 줄이기 설정을 존중합니다. 조작 버튼에는 화면 읽기 프로그램용 이름과 키보드 포커스 표시가 있으며, 페이지에는 눈에 보이는 설명 문구가 없습니다.

## 개발 및 배포

`python3 deploy/build.py --output /tmp/auruah-preview-새이름`으로 공개 파일만 패키징한 뒤 `python3 -m http.server 4173 --bind 127.0.0.1 --directory /tmp/auruah-preview-새이름`으로 미리봅니다. 프로젝트 전체를 서버 루트로 제공하지 않습니다.

검증 후 main에 커밋하고 `bash deploy/deploy.sh`를 실행하면 GitHub Pages로 자동 배포됩니다. 루트 `CNAME`은 `auruah.com`을 유지합니다. `.env`, 배포 키, 원본 자산은 공개하지 않습니다. 인증 및 운영 안내는 [deploy/README.md](deploy/README.md)를 확인하세요.

Three.js 공식 npm 패키지 0.188.0의 코어와 GLTFLoader, BufferGeometryUtils, SkeletonUtils를 로컬로 제공합니다. 애드온의 import 경로만 같은 폴더에 맞췄으며 MIT 라이선스는 `assets/vendor/THREE-LICENSE.txt`에 포함합니다. 이전 단계에서 Sound로 생성한 오디오를 유지합니다.

## Au coin homepage

The current homepage uses the approved Au / AURUAH coin artwork, the repeating RUAH = AURUM rim inscription, and a locally constructed Three.js coin body with reeded edges. The artwork is mapped onto the face to preserve its lettering and surface detail. The default presentation is gray/silver (`data-metal="silver"` on the HTML root); `gold` retains the original artwork colors.

The approved artwork is `assets/brand/coin-au.webp`. WebGL-capable devices render the local coin mesh; other devices display the same artwork with CSS perspective motion. Drag and arrow keys tilt the coin, Home resets its orientation. Motion respects reduced-motion preferences. Audio attempts autoplay, falls back to the first user interaction when blocked, and retains manual mute for the page session.

Only files listed in `deploy/build.py` enter the Pages artifact. Earlier concept images and 3D models remain preserved in the repository but are excluded from the current published build.
