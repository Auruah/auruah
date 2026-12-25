# AURUAH

AURUAH 공식 프로젝트 안내 및 백서 초안 페이지. https://auruah.com

외부 라이브러리, 폰트, 이미지 요청 없이 동작하는 단일 `index.html`입니다. CSS, SVG 그래픽, 모바일 메뉴 및 백서 요약 인쇄 기능을 포함합니다. 사용자에게 확인되지 않은 토큰 정책과 일정은 모두 미정으로 표시했습니다.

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
