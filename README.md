# AURUAH

AURUAH 공식 프로젝트 안내 및 백서 초안 페이지. https://auruah.com

CSS를 포함한 `index.html`과 로컬 정적 자산으로 구성됩니다. 첫 화면은 Three.js 0.188.0의 금빛 3D 조형물, 금빛 입자, 시간의 궤도와 오리지널 배경 사운드를 사용합니다. Three.js와 오디오 파일을 같은 도메인에서 제공하며 외부 CDN에 의존하지 않습니다. 모바일 메뉴 및 백서 요약 인쇄 기능을 포함합니다. 사용자에게 확인되지 않은 토큰 정책과 일정은 모두 미정으로 표시했습니다.

## 파일

- `index.html`: 반응형 공식 안내 페이지
- `CNAME`: 커스텀 도메인 `auruah.com`
- `.nojekyll`: 정적 파일 제공
- `.env.example`: 공개 배포 설정 템플릿
- `.env`: 로컬 설정. Git 및 배포 대상에서 제외
- `deploy/`: 배포 스크립트와 운영 안내
- `.github/workflows/deploy.yml`: main push 시 GitHub Pages 자동 배포

## 로컬 확인

프로젝트 루트에서 `python3 deploy/build.py --output /tmp/auruah-preview-새이름`으로 공개 파일만 패키징한 후 `python3 -m http.server 4173 --bind 127.0.0.1 --directory /tmp/auruah-preview-새이름`으로 실행합니다. `http://127.0.0.1:4173`에서 확인합니다. 설정이나 Git 파일이 노출되지 않도록 프로젝트 전체를 서버 루트로 제공하지 않습니다.

운영 방법과 인증 안내는 [deploy/README.md](deploy/README.md)를 확인하세요.

## 금의 숨결 인터랙션

- WebGL이 가능하면 금속 반사와 조명이 적용된 3D 장면을 렌더링합니다. 현재 Chrome처럼 WebGL이 비활성화된 환경에서는 Three.js 기하 구조를 Canvas 2D로 투영하여 입체 모션을 유지합니다. JavaScript를 사용할 수 없으면 SVG 이미지를 표시합니다.
- 사운드는 자동 재생하지 않습니다. 사용자가 **사운드 켜기**를 누르면 55초 분량의 루프를 낮은 볼륨으로 재생합니다. 탭을 벗어나면 일시정지하고, 사용자가 켜 둔 경우 돌아왔을 때만 재개합니다.
- **모션 멈추기** 버튼과 시스템의 모션 줄이기 설정을 지원합니다. 화면 밖의 3D 장면은 애니메이션을 멈춥니다.
- Sound로 생성한 60초 원본은 로컬 `.audio-source/`에 WAV와 재편집 파일을 보존했습니다. 양 끝 5초를 크로스페이드한 55초 MP3만 웹에 제공합니다.
- `assets/vendor/THREE-LICENSE.txt`에 Three.js MIT 라이선스를 포함합니다.
- 금의 이미지는 시각적 콘셉트이며 금 보유, 금 담보 또는 금 상환을 의미하지 않습니다. 토큰 정보는 미정입니다.
