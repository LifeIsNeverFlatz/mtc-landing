#!/usr/bin/env bash
set -euo pipefail

# Installer untuk deployd.
# Membangun binary /usr/local/bin/mtc-deployd, memasang script pusat
# /etc/mtc-deployd/scripts/podman.sh, template systemd /etc/systemd/system/mtc-deployd@.service,
# dan opsional langsung membuat + mengaktifkan instance di /etc/mtc-deployd/<instance>.env.

SCRIPT_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd -- "$SCRIPT_DIR/.." && pwd)"
BIN_PATH="/usr/local/bin/mtc-deployd"
ENV_DIR="/etc/mtc-deployd"
SHARED_SCRIPTS_DIR="${ENV_DIR}/scripts"
PODMAN_SCRIPT_PATH="${SHARED_SCRIPTS_DIR}/podman.sh"
UNIT_PATH="/etc/systemd/system/mtc-deployd@.service"

BINARY_ONLY=0
NO_START=0
FORCE=0

DEPLOY_USER="${SUDO_USER:-$(id -un)}"
USER_EXPLICIT=0
SOURCE_ENV_FILE=""
SOURCE_ENV_EXPLICIT=0
INSTANCE=""
REPO=""
BRANCH="main"
BRANCH_EXPLICIT=0
ENV_NAME="production"
ENV_EXPLICIT=0
APP_NAME=""
PROJECT_DIR=""
SCRIPT_PATH=""
PORT=""
WEBHOOK_SECRET=""
DISCORD_URL=""
TIMEOUT_VAL=""
GRACE_VAL=""

usage() {
  cat <<'EOF'
Usage: sudo ./deploy/scripts/install.sh [options]

Mode:
  (default)               Install/update binary + systemd template, lalu setup 1 instance proyek
                          (memuat template sesuai --env)
  --binary-only           Hanya build & install binary + script pusat + template systemd

Opsi:
  --env-file PATH         File .env sumber untuk setup instance (default: <environment>.env.example)
  --user USER             Linux user untuk menjalankan service deployd (default: $SUDO_USER / user aktif)
  --instance NAME         Nama instance systemd, mis. mtc-emdash-production (file: /etc/mtc-deployd/NAME.env)
  --repo OWNER/REPO       Repository GitHub target
  --branch BRANCH         Branch target (default: main)
  --env ENV               Nama environment (default: production)
  --app NAME              Nama aplikasi di log & Discord (default: sama dengan --repo)
  --dir ABS_PATH          Path absolut direktori checkout Git di server
  --script ABS_PATH       Path absolut script deploy (default: /etc/mtc-deployd/scripts/podman.sh)
  --port PORT             Port lokal 127.0.0.1:PORT (default: dari .env atau cari port bebas mulai 9080)
  --secret VALUE          Webhook secret minimal 32 byte (default: dari .env / secret lama / acak)
  --discord URL           URL Discord webhook (opsional)
  --no-start              Buat & validasi env tanpa langsung systemctl enable & restart
  --force                 Timpa file env instance jika sudah ada
  -h, --help              Tampilkan bantuan ini

Contoh:
  sudo ./deploy/scripts/install.sh --env staging --no-start
  sudo ./deploy/scripts/install.sh --env production --no-start
  sudo ./deploy/scripts/install.sh --binary-only
EOF
}

while [[ $# -gt 0 ]]; do
  case "$1" in
    --binary-only) BINARY_ONLY=1; shift ;;
    --no-start) NO_START=1; shift ;;
    --force) FORCE=1; shift ;;
    --env-file) SOURCE_ENV_FILE="$2"; SOURCE_ENV_EXPLICIT=1; shift 2 ;;
    --user) DEPLOY_USER="$2"; USER_EXPLICIT=1; shift 2 ;;
    --instance) INSTANCE="$2"; shift 2 ;;
    --repo) REPO="$2"; shift 2 ;;
    --branch) BRANCH="$2"; BRANCH_EXPLICIT=1; shift 2 ;;
    --env) ENV_NAME="$2"; ENV_EXPLICIT=1; shift 2 ;;
    --app) APP_NAME="$2"; shift 2 ;;
    --dir) PROJECT_DIR="$2"; shift 2 ;;
    --script) SCRIPT_PATH="$2"; shift 2 ;;
    --port) PORT="$2"; shift 2 ;;
    --secret) WEBHOOK_SECRET="$2"; shift 2 ;;
    --discord) DISCORD_URL="$2"; shift 2 ;;
    -h|--help) usage; exit 0 ;;
    *)
      printf 'Unknown option: %s\n\n' "$1" >&2
      usage >&2
      exit 2
      ;;
  esac
done

die() {
  printf '✖ %s\n' "$*" >&2
  exit 1
}

info() {
  printf '➜ %s\n' "$*"
}

ok() {
  printf '✔ %s\n' "$*"
}

require_root() {
  if [[ "$(id -u)" -ne 0 ]]; then
    die "Jalankan installer dengan sudo (mis. sudo ./deploy/scripts/install.sh) karena menulis ke /usr/local/bin dan /etc."
  fi
}

next_free_port() {
  local p=9080
  while true; do
    local used=0
    if [[ -d "$ENV_DIR" ]] && grep -RqsE "^DEPLOY_LISTEN=.*:${p}(\"|$)" "$ENV_DIR"/*.env 2>/dev/null; then
      used=1
    fi
    if (( ! used )) && command -v ss >/dev/null 2>&1; then
      if ss -tln 2>/dev/null | awk '{print $4}' | grep -qE ":${p}$"; then
        used=1
      fi
    fi
    if (( ! used )); then
      printf '%s' "$p"
      return 0
    fi
    p=$((p + 1))
  done
}

prompt_default() {
  local label="$1"
  local default_val="$2"
  local input=""
  if [[ -n "$default_val" ]]; then
    printf '%s [%s]: ' "$label" "$default_val" >&2
  else
    printf '%s: ' "$label" >&2
  fi
  IFS= read -r input || true
  if [[ -z "$input" ]]; then
    printf '%s' "$default_val"
  else
    printf '%s' "$input"
  fi
}

read_env_value() {
  local file="$1"
  local target_key="$2"
  local line key val found=""
  [[ -f "$file" ]] || return 1

  while IFS= read -r line || [[ -n "$line" ]]; do
    line="${line%$'\r'}"
    line="${line#"${line%%[![:space:]]*}"}"
    [[ -z "$line" || "${line:0:1}" == "#" ]] && continue
    [[ "$line" == export\ * ]] && line="${line#export }" && line="${line#"${line%%[![:space:]]*}"}"
    [[ "$line" == *"="* ]] || continue

    key="${line%%=*}"
    key="${key%"${key##*[![:space:]]}"}"
    [[ "$key" == "$target_key" ]] || continue

    val="${line#*=}"
    val="${val#"${val%%[![:space:]]*}"}"
    val="${val%"${val##*[![:space:]]}"}"
    if [[ ${#val} -ge 2 ]]; then
      if [[ ( "${val:0:1}" == '"' && "${val: -1}" == '"' ) || ( "${val:0:1}" == "'" && "${val: -1}" == "'" ) ]]; then
        val="${val:1:${#val}-2}"
      fi
    fi
    found="$val"
  done <"$file"

  printf '%s' "$found"
}

upsert_env_line() {
  local file="$1"
  local key="$2"
  local raw_line="$3"
  local tmp
  tmp="$(mktemp "${TMPDIR:-/tmp}/deployd-env.XXXXXX")"
  UPSERT_KEY="$key" UPSERT_LINE="$raw_line" awk '
    BEGIN {
      k = ENVIRON["UPSERT_KEY"]
      repl = ENVIRON["UPSERT_LINE"]
      prefix = k "="
      done = 0
    }
    index($0, prefix) == 1 {
      if (!done) {
        print repl
        done = 1
      }
      next
    }
    { print }
    END {
      if (!done) print repl
    }
  ' "$file" >"$tmp"
  mv "$tmp" "$file"
}

merge_extra_env_keys() {
  local src="$1"
  local dst="$2"
  local line key
  [[ -f "$src" ]] || return 0

  while IFS= read -r line || [[ -n "$line" ]]; do
    line="${line%$'\r'}"
    line="${line#"${line%%[![:space:]]*}"}"
    [[ -z "$line" || "${line:0:1}" == "#" ]] && continue
    [[ "$line" == export\ * ]] && line="${line#export }" && line="${line#"${line%%[![:space:]]*}"}"
    [[ "$line" == *"="* ]] || continue

    key="${line%%=*}"
    key="${key%"${key##*[![:space:]]}"}"
    [[ -n "$key" ]] || continue

    case "$key" in
      DEPLOY_WEBHOOK_SECRET|DEPLOY_REPOSITORY|DEPLOY_BRANCH|DEPLOY_DIRECTORY|DEPLOY_SCRIPT|DEPLOY_ENVIRONMENT|DEPLOY_LISTEN|DEPLOY_APP_NAME|DEPLOY_TIMEOUT|DEPLOY_SHUTDOWN_GRACE|DISCORD_WEBHOOK_URL)
        continue
        ;;
      *)
        upsert_env_line "$dst" "$key" "$line"
        ;;
    esac
  done <"$src"
}

find_go() {
  if [[ -n "${GO_BIN:-}" && -x "$GO_BIN" ]]; then
    printf '%s' "$GO_BIN"
    return 0
  fi
  if command -v go >/dev/null 2>&1; then
    command -v go
    return 0
  fi
  local candidate
  for candidate in /usr/local/go/bin/go /snap/bin/go; do
    if [[ -x "$candidate" ]]; then
      printf '%s' "$candidate"
      return 0
    fi
  done
  if [[ -n "${SUDO_USER:-}" ]] && id "$SUDO_USER" >/dev/null 2>&1; then
    candidate="$(runuser -u "$SUDO_USER" -- bash -lc 'command -v go' 2>/dev/null || true)"
    if [[ -n "$candidate" && -x "$candidate" ]]; then
      printf '%s' "$candidate"
      return 0
    fi
  fi
  return 1
}

require_root
case "$ENV_NAME" in
  staging|production) ;;
  *) die "Gunakan --env staging atau --env production." ;;
esac

GO_BIN="$(find_go || true)"
if [[ -z "$GO_BIN" ]]; then
  die "Go tidak ditemukan di PATH (termasuk /usr/local/go/bin). Jalankan dengan: sudo env \"PATH=\$PATH\" ./deploy/scripts/install.sh"
fi

if (( ! USER_EXPLICIT )) && [[ -f "$UNIT_PATH" ]]; then
  EXISTING_USER="$(sed -nE 's/^User=(.+)$/\1/p' "$UNIT_PATH" | head -n 1 || true)"
  if [[ -n "$EXISTING_USER" ]] && id "$EXISTING_USER" >/dev/null 2>&1; then
    DEPLOY_USER="$EXISTING_USER"
  fi
fi

if ! id "$DEPLOY_USER" >/dev/null 2>&1; then
  die "Linux user '${DEPLOY_USER}' tidak ditemukan. Tentukan user valid dengan --user."
fi
DEPLOY_GROUP="$(id -gn "$DEPLOY_USER")"

info "Membangun binary deployd dari ${REPO_ROOT}..."
TMP_BIN="$(mktemp "${TMPDIR:-/tmp}/deployd-build.XXXXXX")"
trap 'rm -f "$TMP_BIN"' EXIT
(
  cd "$REPO_ROOT"
  "$GO_BIN" build -o "$TMP_BIN" ./cmd/deployd
)
install -m 0755 "$TMP_BIN" "$BIN_PATH"
ok "Binary terpasang di ${BIN_PATH}"

mkdir -p "$ENV_DIR" "$SHARED_SCRIPTS_DIR"
chmod 0750 "$ENV_DIR"
chown "root:${DEPLOY_GROUP}" "$ENV_DIR"
chmod 0755 "$SHARED_SCRIPTS_DIR"
chown "root:${DEPLOY_GROUP}" "$SHARED_SCRIPTS_DIR"

if [[ -f "${REPO_ROOT}/scripts/podman.sh" ]]; then
  install -m 0755 -o root -g "$DEPLOY_GROUP" "${REPO_ROOT}/scripts/podman.sh" "$PODMAN_SCRIPT_PATH"
  ok "Script Podman terpusat terpasang di ${PODMAN_SCRIPT_PATH}"
fi

UNIT_TEMPLATE="${REPO_ROOT}/systemd/mtc-deployd@.service"
if [[ -f "$UNIT_TEMPLATE" ]]; then
  sed \
    -e "s/^User=.*/User=${DEPLOY_USER}/" \
    -e "s/^Group=.*/Group=${DEPLOY_GROUP}/" \
    "$UNIT_TEMPLATE" >"$UNIT_PATH"
  chmod 0644 "$UNIT_PATH"
  ok "Template systemd terpasang di ${UNIT_PATH} (User=${DEPLOY_USER}, Group=${DEPLOY_GROUP})"
  if command -v systemctl >/dev/null 2>&1 && [[ -d /run/systemd/system ]]; then
    systemctl daemon-reload
    ok "systemd daemon-reload selesai"
  fi
else
  die "Template ${UNIT_TEMPLATE} tidak ditemukan."
fi

if (( BINARY_ONLY )); then
  printf '\nSelesai! Tambah instance proyek kapan saja dengan:\n'
  printf '  sudo ./deploy/scripts/install.sh --env staging --no-start\n'
  exit 0
fi

ACTIVE_SOURCE_ENV=""
if (( SOURCE_ENV_EXPLICIT )); then
  [[ -f "$SOURCE_ENV_FILE" ]] || die "File --env-file tidak ditemukan: ${SOURCE_ENV_FILE}"
  ACTIVE_SOURCE_ENV="$SOURCE_ENV_FILE"
else
  ACTIVE_SOURCE_ENV="${REPO_ROOT}/${ENV_NAME}.env.example"
  [[ -f "$ACTIVE_SOURCE_ENV" ]] || die "Gunakan --env staging atau --env production."
fi

if [[ -n "$ACTIVE_SOURCE_ENV" ]]; then
  info "Memuat default konfigurasi dari ${ACTIVE_SOURCE_ENV}"
  v="$(read_env_value "$ACTIVE_SOURCE_ENV" "DEPLOY_WEBHOOK_SECRET" || true)"
  if [[ -z "$WEBHOOK_SECRET" && -n "$v" && "$v" != "replace-with-a-random-secret-at-least-32-bytes" ]]; then
    WEBHOOK_SECRET="$v"
  fi
  v="$(read_env_value "$ACTIVE_SOURCE_ENV" "DEPLOY_REPOSITORY" || true)"
  if [[ -z "$REPO" && -n "$v" && "$v" != "owner/repository" ]]; then
    REPO="$v"
  fi
  v="$(read_env_value "$ACTIVE_SOURCE_ENV" "DEPLOY_BRANCH" || true)"
  if (( ! BRANCH_EXPLICIT )) && [[ -n "$v" ]]; then
    BRANCH="$v"
  fi
  v="$(read_env_value "$ACTIVE_SOURCE_ENV" "DEPLOY_ENVIRONMENT" || true)"
  if (( ! ENV_EXPLICIT )) && [[ -n "$v" ]]; then
    ENV_NAME="$v"
  fi
  v="$(read_env_value "$ACTIVE_SOURCE_ENV" "DEPLOY_DIRECTORY" || true)"
  if [[ -z "$PROJECT_DIR" && -n "$v" ]]; then
    PROJECT_DIR="$v"
  fi
  v="$(read_env_value "$ACTIVE_SOURCE_ENV" "DEPLOY_SCRIPT" || true)"
  if [[ -z "$SCRIPT_PATH" && -n "$v" ]]; then
    SCRIPT_PATH="$v"
  fi
  v="$(read_env_value "$ACTIVE_SOURCE_ENV" "DEPLOY_APP_NAME" || true)"
  if [[ -z "$APP_NAME" && -n "$v" ]]; then
    APP_NAME="$v"
  fi
  v="$(read_env_value "$ACTIVE_SOURCE_ENV" "DEPLOY_LISTEN" || true)"
  if [[ -z "$PORT" && -n "$v" && "$v" == *:* ]]; then
    CANDIDATE_PORT="${v##*:}"
    [[ "$CANDIDATE_PORT" =~ ^[0-9]+$ ]] && PORT="$CANDIDATE_PORT"
  fi
  v="$(read_env_value "$ACTIVE_SOURCE_ENV" "DISCORD_WEBHOOK_URL" || true)"
  if [[ -z "$DISCORD_URL" && -n "$v" ]]; then
    DISCORD_URL="$v"
  fi
  v="$(read_env_value "$ACTIVE_SOURCE_ENV" "DEPLOY_TIMEOUT" || true)"
  [[ -n "$v" ]] && TIMEOUT_VAL="$v"
  v="$(read_env_value "$ACTIVE_SOURCE_ENV" "DEPLOY_SHUTDOWN_GRACE" || true)"
  [[ -n "$v" ]] && GRACE_VAL="$v"

  if [[ -z "$INSTANCE" && -n "$REPO" && -n "$PROJECT_DIR" ]]; then
    INSTANCE="mtc-emdash-${ENV_NAME}"
  fi
fi

IS_INTERACTIVE=0
if [[ -t 0 ]] && [[ -z "$INSTANCE" || -z "$REPO" || -z "$PROJECT_DIR" ]]; then
  IS_INTERACTIVE=1
fi

if [[ -z "$PORT" ]]; then
  SUGGESTED_PORT="$(next_free_port)"
else
  SUGGESTED_PORT="$PORT"
fi

if (( IS_INTERACTIVE )); then
  printf '\n── Setup Instance Proyek Baru ──\n'
  [[ -z "$REPO" ]] && REPO="$(prompt_default 'Repository GitHub (owner/repo)' '')"
  BRANCH="$(prompt_default 'Branch target' "$BRANCH")"
  ENV_NAME="$(prompt_default 'Environment (production/staging)' "$ENV_NAME")"

  DEFAULT_SLUG="${REPO##*/}"
  DEFAULT_SLUG="${DEFAULT_SLUG:-mtc-emdash}"
  DEFAULT_INSTANCE="${INSTANCE:-${DEFAULT_SLUG}-${ENV_NAME}}"
  INSTANCE="$(prompt_default 'Nama instance systemd' "$DEFAULT_INSTANCE")"

  DEFAULT_DIR="${PROJECT_DIR:-/srv/${INSTANCE}}"
  PROJECT_DIR="$(prompt_default 'Path absolut checkout Git' "$DEFAULT_DIR")"

  DEFAULT_SCRIPT="${SCRIPT_PATH:-$PODMAN_SCRIPT_PATH}"
  SCRIPT_PATH="$(prompt_default 'Path absolut script deploy' "$DEFAULT_SCRIPT")"

  APP_NAME="$(prompt_default 'Nama aplikasi (di log & Discord)' "${APP_NAME:-$REPO}")"
  PORT="$(prompt_default 'Port lokal (127.0.0.1:<port>)' "$SUGGESTED_PORT")"
  if [[ -n "$WEBHOOK_SECRET" ]]; then
    SECRET_INPUT="$(prompt_default 'Webhook Secret (Enter untuk pakai yang sudah ada)' '')"
    [[ -n "$SECRET_INPUT" ]] && WEBHOOK_SECRET="$SECRET_INPUT"
  else
    WEBHOOK_SECRET="$(prompt_default 'Webhook Secret (min 32 byte, Enter untuk generate acak)' '')"
  fi
  if [[ -z "$DISCORD_URL" ]]; then
    DISCORD_URL="$(prompt_default 'Discord Webhook URL (opsional, Enter untuk lewati)' '')"
  fi
else
  PORT="$SUGGESTED_PORT"
  [[ -z "$APP_NAME" ]] && APP_NAME="$REPO"
  [[ -z "$SCRIPT_PATH" ]] && SCRIPT_PATH="$PODMAN_SCRIPT_PATH"
fi

[[ -n "$INSTANCE" ]] || die "--instance wajib diisi."
[[ "$INSTANCE" =~ ^[a-zA-Z0-9._-]+$ ]] || die "Nama instance hanya boleh huruf, angka, titik, dash, atau underscore."
[[ -n "$REPO" ]] || die "--repo wajib diisi (format owner/repo)."
[[ -n "$PROJECT_DIR" ]] || die "--dir wajib diisi (path absolut)."
[[ -n "$SCRIPT_PATH" ]] || die "--script wajib diisi (path absolut)."
[[ "$PORT" =~ ^[0-9]+$ ]] || die "--port harus angka."

ENV_FILE="${ENV_DIR}/${INSTANCE}.env"

# Saat --force tanpa secret baru, pertahankan secret lama agar webhook GitHub tetap sinkron.
if (( FORCE )) && [[ -z "$WEBHOOK_SECRET" && -f "$ENV_FILE" ]]; then
  EXISTING_SECRET="$(read_env_value "$ENV_FILE" "DEPLOY_WEBHOOK_SECRET" || true)"
  if [[ -n "$EXISTING_SECRET" ]]; then
    WEBHOOK_SECRET="$EXISTING_SECRET"
  fi
fi

INIT_ARGS=(
  init
  -out "$ENV_FILE"
  -repo "$REPO"
  -branch "$BRANCH"
  -dir "$PROJECT_DIR"
  -script "$SCRIPT_PATH"
  -env "$ENV_NAME"
  -app "$APP_NAME"
  -listen "127.0.0.1:${PORT}"
)
[[ -n "$WEBHOOK_SECRET" ]] && INIT_ARGS+=(-secret "$WEBHOOK_SECRET")
[[ -n "$DISCORD_URL" ]] && INIT_ARGS+=(-discord "$DISCORD_URL")
[[ -n "$TIMEOUT_VAL" ]] && INIT_ARGS+=(-timeout "$TIMEOUT_VAL")
[[ -n "$GRACE_VAL" ]] && INIT_ARGS+=(-shutdown-grace "$GRACE_VAL")
(( FORCE )) && INIT_ARGS+=(-force)

info "Membuat konfigurasi ${ENV_FILE}..."
"$BIN_PATH" "${INIT_ARGS[@]}"
if [[ -n "$ACTIVE_SOURCE_ENV" ]]; then
  merge_extra_env_keys "$ACTIVE_SOURCE_ENV" "$ENV_FILE"
fi
chown "${DEPLOY_USER}:${DEPLOY_GROUP}" "$ENV_FILE"
chmod 0600 "$ENV_FILE"

info "Menjalankan preflight check sebagai user ${DEPLOY_USER}..."
CHECK_OK=0
if runuser -u "$DEPLOY_USER" -- "$BIN_PATH" check -env-file "$ENV_FILE"; then
  CHECK_OK=1
else
  printf '\n⚠ Preflight check menemukan masalah di atas. Perbaiki lalu jalankan ulang:\n'
  printf '   sudo -u %s %s check -env-file %s\n' "$DEPLOY_USER" "$BIN_PATH" "$ENV_FILE"
  printf '   sudo systemctl enable --now mtc-deployd@%s\n' "$INSTANCE"
fi

if (( CHECK_OK && ! NO_START )) && command -v systemctl >/dev/null 2>&1 && [[ -d /run/systemd/system ]]; then
  info "Mengaktifkan service mtc-deployd@${INSTANCE}..."
  systemctl enable "mtc-deployd@${INSTANCE}"
  systemctl restart "mtc-deployd@${INSTANCE}"
  sleep 1
  if command -v curl >/dev/null 2>&1 && curl -fsS "http://127.0.0.1:${PORT}/healthz" >/dev/null 2>&1; then
    ok "Service mtc-deployd@${INSTANCE} aktif dan sehat (http://127.0.0.1:${PORT}/healthz)"
  else
    ok "Service mtc-deployd@${INSTANCE} diaktifkan; cek status: systemctl status mtc-deployd@${INSTANCE}"
  fi
fi

SECRET_VAL="$(read_env_value "$ENV_FILE" "DEPLOY_WEBHOOK_SECRET" || true)"

cat <<EOF

── Ringkasan Instance (${INSTANCE}) ──
  Env file       : ${ENV_FILE}
  Script deploy  : ${SCRIPT_PATH}
  Listen lokal   : http://127.0.0.1:${PORT}
  Healthcheck    : http://127.0.0.1:${PORT}/healthz
  Webhook Secret : ${SECRET_VAL}
  Log live       : journalctl -u mtc-deployd@${INSTANCE} -f

Cloudflare Tunnel:
  Service URL    : http://127.0.0.1:${PORT}
  GitHub Webhook : https://<subdomain>/webhook
EOF
