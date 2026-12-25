# 배포 및 다음 작업 안내

## 대상

- 저장소: https://github.com/Auruah/auruah.git
- 브랜치: `main`
- 사이트: https://auruah.com
- 설정: https://github.com/Auruah/auruah/settings/pages
- 배포 기록: https://github.com/Auruah/auruah/actions

## 최초 설정

1. GitHub 저장소 Settings → Pages에서 Source를 **GitHub Actions**로 설정합니다.
2. Custom domain에 `auruah.com`을 저장합니다. DNS 검증과 인증서 발급이 완료되면 Enforce HTTPS를 사용합니다.
3. `.github/workflows/deploy.yml`이 main에 들어가면 자동 배포가 실행됩니다.

루트 CNAME 파일과 GitHub의 Custom domain 설정을 함께 유지하세요. GitHub Actions 배포는 CNAME 파일만으로 저장소 도메인 설정을 변경하지 않습니다.

## 환경 및 인증

`.env.example`을 `.env`로 복사하면 이 저장소의 배포 설정을 사용할 수 있습니다. `.env`에는 공개 주소만 저장하며 Git에서 제외합니다. HTML은 `.env`를 읽지 않습니다.

`.env`는 로그인 권한을 만들지 않습니다. GitHub Pages는 SSH로 접속하는 서버가 아니며 별도 서버 비밀번호가 필요하지 않습니다. 자동 배포는 GitHub Actions의 일시적인 GITHUB_TOKEN과 OIDC를 사용하므로 개인 토큰을 저장소나 HTML에 넣지 않습니다.

이 컴퓨터의 로컬 push는 아래에 설명된 저장소 전용 SSH 배포 키를 사용합니다. Chrome 로그인이나 GitHub CLI 계정 전환 없이 `bash deploy/deploy.sh`로 배포할 수 있습니다. 다른 컴퓨터에서 작업할 때에는 해당 컴퓨터의 저장소 접근 인증을 별도로 준비하세요. 다른 저장소의 전역 Git/CLI 인증 설정은 유지합니다.

## 수정 후 배포

1. 수정하고 모바일/PC 화면을 확인합니다.
2. 변경 파일을 명시하여 `git add`한 후 `git diff --cached`로 검토합니다. `.env`와 인증 정보를 포함하지 않습니다.
3. `git commit -m "Update AURUAH website"`로 커밋합니다.
4. `bash deploy/deploy.sh`를 실행합니다. 이 스크립트는 목적지, 브랜치, 작업 상태를 확인한 후 main을 push합니다. 강제 push나 자동 커밋은 하지 않습니다.
5. Actions에서 배포 성공을 확인하고 실제 도메인을 열어 확인합니다.

## 배포 파일 범위

`python3 deploy/build.py --output 새출력폴더`는 `index.html`, `CNAME`, `.nojekyll`과 명시된 Three.js 코어·GLTF 로더, 3D·오디오 컨트롤 스크립트, 라이선스, 최종 MP3, 최적화된 코인·배경 이미지와 GLB 모델만 복사합니다. 출력 폴더가 이미 있으면 중단하며 기존 파일을 삭제하지 않습니다. `.env`, 개인 키, `.audio-source/` 및 `.design-source/` 원본, Git 메타데이터, 운영 문서는 배포하지 않습니다.

## DNS

기존 도메인의 이메일/MX/TXT 레코드는 유지하세요. GitHub Pages DNS 요구사항은 [GitHub 공식 문서](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site)를 기준으로 확인합니다. HTTPS 인증서 발급이나 DNS 전파가 진행 중이면 상태를 확인하고 기다립니다.

## 이 컴퓨터의 전용 배포 키

`deploy/keys/auruah_ed25519`에 이 저장소 전용 개인 키를 보관하며 Git과 배포에서 제외합니다. `.env`에는 키의 경로만 기록합니다. 공개 키는 2026-12-24에 사용자 승인으로 GitHub의 Auruah/auruah → Settings → Deploy keys에 `AURUAH local deploy — 2026-12-24`라는 이름으로 등록했습니다. 권한은 이 저장소의 읽기/쓰기이며, 이 컴퓨터에서 브라우저 로그인 없이 push할 수 있습니다.

로컬 작업 위치는 `/home/ben/Projects/Auruah/website`입니다. 이후 작업은 이 폴더에서 `git pull --ff-only`로 최신 상태를 확인한 후 수정·검증·커밋하고 `bash deploy/deploy.sh`를 실행합니다. main에 새 커밋이 push되면 GitHub Actions가 자동으로 https://auruah.com 을 배포합니다. 배포 키가 취소되거나 이 컴퓨터의 키 파일이 없어지면 새 인증 설정이 필요합니다.

HTTPS origin은 유지하고 push URL은 `git@github.com:Auruah/auruah.git`으로 설정합니다. `deploy/ssh.sh`는 해당 키만 사용하며 GitHub 공식 HTTPS API에서 확인한 호스트 키와 일치하는 서버에만 연결합니다. 다른 계정의 전역 Git/CLI 인증은 변경하지 않습니다. 새 컴퓨터로 이동할 때 개인 키를 공개 저장소에 복사하지 말고 별도 인증을 준비하세요.
