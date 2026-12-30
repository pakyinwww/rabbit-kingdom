#!/bin/sh
set -eu

if [ -t 1 ]; then
  C_RED='\033[0;31m'
  C_CYAN='\033[0;36m'
  C_GREEN='\033[0;32m'
  C_RESET='\033[0m'
else
  C_RED=''
  C_CYAN=''
  C_GREEN=''
  C_RESET=''
fi

info() {
  printf '%b%s%b\n' "$C_CYAN" "$1" "$C_RESET"
}

success() {
  printf '%b%s%b\n' "$C_GREEN" "$1" "$C_RESET"
}

die() {
  printf '%b%s%b\n' "$C_RED" "$1" "$C_RESET" >&2
  exit 1
}

CR="$(printf '\r')"

trim() {
  s="$1"
  # Strip leading spaces and tabs
  s="${s#"${s%%[! 	]*}"}"
  # Strip trailing spaces, tabs, and CR (CRLF compatibility)
  s="${s%"${s##*[! 	"$CR"]}"}"
  printf '%s' "$s"
}

strip_quotes() {
  s="$1"
  while :; do
    case "$s" in
      \"*) s="${s#\"}" ;;
      \'*) s="${s#\'}" ;;
      *) break ;;
    esac
  done
  while :; do
    case "$s" in
      *\") s="${s%\"}" ;;
      *\') s="${s%\'}" ;;
      *) break ;;
    esac
  done
  printf '%s' "$s"
}

usage() {
  cat <<'EOF'
Usage: ./scripts/deploy.sh [options]

Options:
  -H, --host <host>          VPS hostname or IP (env: VPS_HOST)
  -u, --user <user>          SSH username (env: VPS_USER)
  -d, --target-dir <dir>     Remote target directory (env: VPS_TARGET_DIR)
  -p, --port <port>          SSH port (env: VPS_PORT, default: 22)
  -i, --key-path <path>      SSH private key path (env: VPS_SSH_KEY_PATH)
      --skip-build           Skip 'npm run build' and deploy existing dist/
  -h, --help                 Show this help message
EOF
}

HOST_VAL="${VPS_HOST:-}"
USER_VAL="${VPS_USER:-}"
TARGET_DIR="${VPS_TARGET_DIR:-}"
PORT_VAL="${VPS_PORT:-22}"
PORT_FROM_ENV=0
if [ -n "${VPS_PORT:-}" ]; then
  PORT_FROM_ENV=1
fi
PORT_FROM_CLI=0
KEY_PATH="${VPS_SSH_KEY_PATH:-}"
SKIP_BUILD=0

while [ $# -gt 0 ]; do
  case "$1" in
    -H|--host|--vps-host)
      [ $# -ge 2 ] || die "Missing value for $1"
      HOST_VAL="$2"
      shift 2
      ;;
    --host=*|--vps-host=*)
      HOST_VAL="${1#*=}"
      shift
      ;;
    -u|--user|--vps-user)
      [ $# -ge 2 ] || die "Missing value for $1"
      USER_VAL="$2"
      shift 2
      ;;
    --user=*|--vps-user=*)
      USER_VAL="${1#*=}"
      shift
      ;;
    -d|--target-dir)
      [ $# -ge 2 ] || die "Missing value for $1"
      TARGET_DIR="$2"
      shift 2
      ;;
    --target-dir=*)
      TARGET_DIR="${1#*=}"
      shift
      ;;
    -p|--port)
      [ $# -ge 2 ] || die "Missing value for $1"
      PORT_VAL="$2"
      PORT_FROM_CLI=1
      shift 2
      ;;
    --port=*)
      PORT_VAL="${1#*=}"
      PORT_FROM_CLI=1
      shift
      ;;
    -i|--key|--key-path)
      [ $# -ge 2 ] || die "Missing value for $1"
      KEY_PATH="$2"
      shift 2
      ;;
    --key=*|--key-path=*)
      KEY_PATH="${1#*=}"
      shift
      ;;
    --skip-build)
      SKIP_BUILD=1
      shift
      ;;
    -h|--help)
      usage
      exit 0
      ;;
    *)
      die "Unknown option: $1 (use --help for usage)"
      ;;
  esac
done

SCRIPT_DIR="$(CDPATH='' cd -- "$(dirname -- "$0")" && pwd)"
REPO_ROOT="$(CDPATH='' cd -- "$SCRIPT_DIR/.." && pwd)"
ENV_FILE="$REPO_ROOT/deploy.env.local"

# Load defaults from gitignored deploy.env.local if present
if [ -f "$ENV_FILE" ]; then
  while IFS= read -r line || [ -n "$line" ]; do
    trimmed="$(trim "$line")"
    case "$trimmed" in
      ""|\#*) continue ;;
      *=*) ;;
      *) continue ;;
    esac

    k="$(trim "${trimmed%%=*}")"
    [ -n "$k" ] || continue
    v="$(strip_quotes "$(trim "${trimmed#*=}")")"

    case "$k" in
      VPS_HOST)
        if [ -z "$HOST_VAL" ]; then HOST_VAL="$v"; fi
        ;;
      VPS_USER)
        if [ -z "$USER_VAL" ]; then USER_VAL="$v"; fi
        ;;
      VPS_TARGET_DIR)
        if [ -z "$TARGET_DIR" ]; then TARGET_DIR="$v"; fi
        ;;
      VPS_PORT)
        if [ "$PORT_FROM_CLI" -eq 0 ] && [ "$PORT_FROM_ENV" -eq 0 ] && [ -n "$v" ]; then
          PORT_VAL="$v"
        fi
        ;;
      VPS_SSH_KEY_PATH)
        if [ -z "$KEY_PATH" ]; then KEY_PATH="$v"; fi
        ;;
    esac
  done < "$ENV_FILE"
fi

# Expand leading ~ in key path if present
case "$KEY_PATH" in
  "~/"*) KEY_PATH="$HOME/${KEY_PATH#"~/"}" ;;
  "~")   KEY_PATH="$HOME" ;;
esac

if [ -z "$HOST_VAL" ] || [ -z "$USER_VAL" ] || [ -z "$TARGET_DIR" ]; then
  printf '%bMissing VPS configuration.%b\n' "$C_RED" "$C_RESET" >&2
  cat >&2 <<'EOF'

Create a gitignored file 'deploy.env.local' in the repo root:
  VPS_HOST=your.vps.ip.or.domain
  VPS_USER=your_ssh_user
  VPS_TARGET_DIR=/var/www/rabbit-kingdom
  VPS_PORT=22
  # Optional if not using default ~/.ssh key:
  # VPS_SSH_KEY_PATH=~/.ssh/id_ed25519

Or pass parameters directly:
  ./scripts/deploy.sh --host 1.2.3.4 --user root --target-dir /var/www/rabbit-kingdom
EOF
  exit 1
fi

case "$PORT_VAL" in
  ""|*[!0-9]*)
    die "Invalid port: $PORT_VAL"
    ;;
esac

if [ "$(trim "$TARGET_DIR")" = "/" ]; then
  die "Refusing to deploy to '/'."
fi

TMP_BASE="${TMPDIR:-/tmp}"
TMP_DIR="$(mktemp -d "${TMP_BASE%/}/rabbit-kingdom-dist.XXXXXX")"
TMP_ARCHIVE="$TMP_DIR/dist.tar.gz"

cleanup() {
  rm -rf "$TMP_DIR"
}
trap cleanup EXIT
trap 'cleanup; exit 130' INT
trap 'cleanup; exit 143' TERM

run_scp() {
  if [ -n "$KEY_PATH" ]; then
    scp -P "$PORT_VAL" -i "$KEY_PATH" "$@"
  else
    scp -P "$PORT_VAL" "$@"
  fi
}

run_ssh() {
  if [ -n "$KEY_PATH" ]; then
    ssh -p "$PORT_VAL" -i "$KEY_PATH" "$@"
  else
    ssh -p "$PORT_VAL" "$@"
  fi
}

cd "$REPO_ROOT"

if [ "$SKIP_BUILD" -eq 0 ]; then
  info "==> Building production bundle..."
  npm run build
fi

DIST_DIR="$REPO_ROOT/dist"
if [ ! -d "$DIST_DIR" ]; then
  die "dist/ folder not found. Run without --skip-build first."
fi

info "==> Packaging dist/..."
case "$(tar --version 2>/dev/null || true)" in
  *bsdtar*)
    COPYFILE_DISABLE=1 tar --no-xattrs --no-mac-metadata --exclude='.DS_Store' -czf "$TMP_ARCHIVE" -C "$DIST_DIR" .
    ;;
  *)
    COPYFILE_DISABLE=1 tar --exclude='.DS_Store' -czf "$TMP_ARCHIVE" -C "$DIST_DIR" .
    ;;
esac

REMOTE_ARCHIVE="/tmp/rabbit-kingdom-dist.tar.gz"
REMOTE_TARGET="${USER_VAL}@${HOST_VAL}"

info "==> Uploading archive to ${REMOTE_TARGET}..."
run_scp "$TMP_ARCHIVE" "${REMOTE_TARGET}:${REMOTE_ARCHIVE}"

SAFE_TARGET_DIR="$(printf '%s' "$TARGET_DIR" | sed "s/'/'\\\\''/g")"
REMOTE_SCRIPT="set -eu
TARGET='${SAFE_TARGET_DIR}'
STAGE=\$(mktemp -d /tmp/rabbit-kingdom-stage.XXXXXX)
trap 'rm -rf \"\$STAGE\" ${REMOTE_ARCHIVE}' EXIT
tar -xzf ${REMOTE_ARCHIVE} -C \"\$STAGE\"
mkdir -p \"\$TARGET\"
if command -v rsync >/dev/null 2>&1; then
  rsync -a --delete \"\$STAGE/\" \"\$TARGET/\"
else
  find \"\$TARGET\" -mindepth 1 -maxdepth 1 -exec rm -rf {} +
  cp -a \"\$STAGE/.\" \"\$TARGET/\"
fi"

info "==> Extracting and syncing into ${TARGET_DIR}..."
run_ssh "$REMOTE_TARGET" "$REMOTE_SCRIPT"

success "==> Deploy complete!"
