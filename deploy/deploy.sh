#!/usr/bin/env bash
# Push an already-reviewed main commit. Authentication belongs in gh/SSH, not .env.
set -euo pipefail
DEPLOY_ROOT="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$DEPLOY_ROOT"
python3 - <<'PY'
from pathlib import Path
expected = {'GITHUB_REPOSITORY': 'Auruah/auruah', 'GIT_REMOTE_URL': 'https://github.com/Auruah/auruah.git', 'DEPLOY_BRANCH': 'main', 'SITE_DOMAIN': 'auruah.com', 'SITE_URL': 'https://auruah.com', 'GIT_PUSH_URL': 'git@github.com:Auruah/auruah.git', 'DEPLOY_SSH_KEY': 'deploy/keys/auruah_ed25519'}
path = Path('.env') if Path('.env').is_file() else Path('.env.example')
config = dict(line.split('=', 1) for line in path.read_text().splitlines() if line and not line.startswith('#'))
if config != expected:
    raise SystemExit('Deployment configuration differs from the expected AURUAH destination. Review .env.')
PY
[[ "$(git branch --show-current)" == main ]] || { echo 'main 브랜치에서 실행하세요.' >&2; exit 1; }
[[ "$(git remote get-url origin)" == 'https://github.com/Auruah/auruah.git' ]] || { echo 'origin 저장소 주소를 확인하세요.' >&2; exit 1; }
[[ -z "$(git status --porcelain)" ]] || { echo '변경 내용을 검토하고 커밋한 후 실행하세요.' >&2; exit 1; }
[[ -z "$(git ls-files .env deploy/keys)" ]] || { echo '로컬 설정 또는 인증 키가 Git에 포함되어 있습니다. 배포를 중단합니다.' >&2; exit 1; }
[[ "$(git remote get-url --push origin)" == 'git@github.com:Auruah/auruah.git' ]] || { echo 'push 목적지를 확인하세요.' >&2; exit 1; }
[[ -f deploy/keys/auruah_ed25519 && -f deploy/keys/known_hosts ]] || { echo '로컬 배포 키가 없습니다. deploy/README.md를 확인하세요.' >&2; exit 1; }
git -c core.sshCommand="bash \"$DEPLOY_ROOT/deploy/ssh.sh\"" push origin main
echo 'main push 완료. GitHub Actions: https://github.com/Auruah/auruah/actions'
