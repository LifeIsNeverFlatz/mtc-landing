#!/usr/bin/env bash
set -euo pipefail

# Jalankan dari checkout MTC EmDash atau melalui mtc-deployd.
APP_ENV="${1:-${DEPLOY_ENVIRONMENT:-}}"
case "$APP_ENV" in
  staging) port=4322 ;;
  production) port=4321 ;;
  *) echo "Usage: $0 staging|production" >&2; exit 64 ;;
esac
CURRENT_STEP="menyiapkan rebuild"
cd "${PROJECT_ROOT:-${DEPLOY_DIRECTORY:-$PWD}}"
[[ -f docker-compose.yaml ]] || { echo "Jalankan dari root MTC EmDash." >&2; exit 66; }

PROJECT_SLUG=mtc-emdash
APP_NAME="${DEPLOY_APP_NAME:-MTC EmDash}"
COMPOSE_PROJECT_NAME="${COMPOSE_PROJECT_NAME:-$PROJECT_SLUG-$APP_ENV}"
export APP_ENV
export MTC_PORT="${MTC_PORT:-$port}"
export COMPOSE_ENV_FILE="${COMPOSE_ENV_FILE:-/etc/mtc-deployd/$PROJECT_SLUG-$APP_ENV.app.env}"
[[ -r "$COMPOSE_ENV_FILE" && -f "$COMPOSE_ENV_FILE" ]] || {
  echo "File aplikasi tidak dapat dibaca: $COMPOSE_ENV_FILE" >&2
  exit 66
}

if [[ -z "${PODMAN_COMPOSE_PROVIDER:-}" ]]; then
  if [[ -x "/opt/podman-compose/venv/bin/podman-compose" ]]; then
    export PODMAN_COMPOSE_PROVIDER="/opt/podman-compose/venv/bin/podman-compose"
  elif command -v podman-compose >/dev/null 2>&1; then
    export PODMAN_COMPOSE_PROVIDER="$(command -v podman-compose)"
  fi
fi

ENABLE_BUN_CACHE="${ENABLE_BUN_CACHE:-1}"
MIN_COMPOSE_VERSION="${MIN_COMPOSE_VERSION:-1.5}"
HEALTH_GATE_TIMEOUT="${HEALTH_GATE_TIMEOUT:-90}"
KEEP_FAILED_LOG_DIRS="${KEEP_FAILED_LOG_DIRS:-5}"
LOCK_FILE="${DEPLOY_LOCK_FILE:-${TMPDIR:-/tmp}/${COMPOSE_PROJECT_NAME}.deploy.lock}"

IS_TTY=0
if [[ -t 1 && "${TERM:-dumb}" != "dumb" && -z "${DEPLOYD_MANAGED:-}" ]]; then
  IS_TTY=1
fi

if (( IS_TTY )) && [[ -z "${NO_COLOR:-}" ]]; then
  RST=$'\033[0m'
  BOLD=$'\033[1m'
  RED=$'\033[38;5;203m'
  GREEN=$'\033[38;5;78m'
  YELLOW=$'\033[38;5;221m'
  CYAN=$'\033[38;5;45m'
  GRAY=$'\033[38;5;245m'
else
  RST=''
  BOLD=''
  RED=''
  GREEN=''
  YELLOW=''
  CYAN=''
  GRAY=''
fi

HIDE_CURSOR=''
SHOW_CURSOR=''
if (( IS_TTY )); then
  HIDE_CURSOR=$'\033[?25l'
  SHOW_CURSOR=$'\033[?25h'
fi

COLS="$(tput cols 2>/dev/null || echo 80)"
[[ "$COLS" =~ ^[0-9]+$ ]] || COLS=80
if (( COLS < 50 )); then COLS=50; fi

SPIN_FRAMES=(⠋ ⠙ ⠹ ⠸ ⠼ ⠴ ⠦ ⠧ ⠇ ⠏)

LOG_DIR=""
STEP_LOG=""
CHILD_PID=""
LOCK_ACQUIRED=0
TOTAL_START=$SECONDS

emit_step() {
  CURRENT_STEP="$1"
  if [[ -n "${DEPLOYD_MANAGED:-}" ]] || (( ! IS_TTY )); then
    printf '::step::%s\n' "$CURRENT_STEP"
  fi
}

emit_no_cancel() {
  if [[ -n "${DEPLOYD_MANAGED:-}" ]] || (( ! IS_TTY )); then
    printf '::no-cancel::\n'
  fi
}

fmt_dur() {
  local s=$1
  if (( s >= 60 )); then
    printf '%dm %02ds' $((s / 60)) $((s % 60))
  else
    printf '%ds' "$s"
  fi
}

clean_stream() {
  tr '\r\t' '\n ' |
    LC_ALL=C sed $'s/\033\\[[0-9;?]*[A-Za-z]//g' |
    tr -d '\000-\010\013\014\016-\037' |
    grep -v '^[[:space:]]*$' || true
}

print_banner() {
  local color="$1"
  shift
  local lines=("$@")
  local max_len=44
  local line clean_len

  for line in "${lines[@]}"; do
    clean_len=${#line}
    if (( clean_len + 4 > max_len )); then
      max_len=$(( clean_len + 4 ))
    fi
  done

  local hline=""
  local i
  for ((i = 0; i < max_len; i++)); do
    hline+='─'
  done

  printf '\n%s╭%s╮%s\n' "$color" "$hline" "$RST"
  for line in "${lines[@]}"; do
    local pad=$(( max_len - ${#line} - 2 ))
    if (( pad < 0 )); then pad=0; fi
    printf '%s│%s  %s%*s%s│%s\n' "$color" "$RST" "$line" "$pad" '' "$color" "$RST"
  done
  printf '%s╰%s╯%s\n\n' "$color" "$hline" "$RST"
}

die() {
  local code="$1"
  shift
  printf '%s✖%s %s\n' "$RED" "$RST" "$*" >&2
  exit "$code"
}

prune_old_log_dirs() {
  local tmp_root="${TMPDIR:-/tmp}"
  local prefix="${PROJECT_SLUG}-${APP_ENV}-rebuild."
  local dirs=()
  local d

  while IFS= read -r d; do
    [[ -n "$d" ]] && dirs+=("$d")
  done < <(ls -1dt "${tmp_root}/${prefix}"* 2>/dev/null || true)

  if (( ${#dirs[@]} > KEEP_FAILED_LOG_DIRS )); then
    for d in "${dirs[@]:KEEP_FAILED_LOG_DIRS}"; do
      rm -rf "$d" 2>/dev/null || true
    done
  fi
}

on_error() {
  local exit_code="$?"
  trap - ERR
  printf '\n%s💥 Rebuild %s berhenti di tahap: %s (exit code %s).%s\n' \
    "$RED" "$APP_ENV" "$CURRENT_STEP" "$exit_code" "$RST" >&2
  if [[ -n "$STEP_LOG" && -f "$STEP_LOG" ]]; then
    printf '%s   Log lengkap: %s%s\n' "$GRAY" "$STEP_LOG" "$RST" >&2
  fi
  exit "$exit_code"
}

cleanup() {
  local rc=$?
  if [[ -n "$CHILD_PID" ]]; then
    kill "$CHILD_PID" 2>/dev/null || true
  fi
  printf '%s' "$SHOW_CURSOR"
  if [[ -n "$LOG_DIR" ]]; then
    if (( rc == 0 || rc == 130 )); then
      rm -rf "$LOG_DIR"
    else
      prune_old_log_dirs
    fi
  fi
  if (( LOCK_ACQUIRED )); then
    flock -u 9 2>/dev/null || true
    exec 9>&- 2>/dev/null || true
    LOCK_ACQUIRED=0
  fi
}

trap on_error ERR
trap cleanup EXIT
trap 'printf "\n%s⚠ Rebuild %s dibatalkan.%s\n" "$YELLOW" "$APP_ENV" "$RST" >&2; exit 130' INT TERM

run_step() {
  local n="$1"
  local total="$2"
  local emoji="$3"
  local label="$4"
  shift 4

  emit_step "$label"

  local tag="[$n/$total]"
  local start=$SECONDS
  local rc=0
  local max_label=$(( COLS - 20 ))
  local max_tail=$(( COLS - 20 ))
  local short_label="${label:0:max_label}"

  STEP_LOG="$LOG_DIR/step-$n.log"
  : >"$STEP_LOG"

  if (( ! IS_TTY )); then
    printf '\n%s %s %s\n' "$tag" "$emoji" "$label"
    set +e
    # Aktifkan kembali set -e di subshell dan tutup FD 9 agar conmon tidak mewarisi flock.
    (set -e; "$@") 9>&- 2>&1 | tee "$STEP_LOG" 9>&-
    rc="${PIPESTATUS[0]}"
    set -e
  else
    "$@" >"$STEP_LOG" 2>&1 </dev/null 9>&- &
    CHILD_PID=$!

    local i=0
    local elapsed
    local tail_line=""

    printf '%s' "$HIDE_CURSOR"
    while kill -0 "$CHILD_PID" 2>/dev/null; do
      elapsed=$(( SECONDS - start ))
      if (( i % 4 == 0 )); then
        tail_line="$(
          tail -c 1024 "$STEP_LOG" 2>/dev/null |
            clean_stream |
            tail -n 1 || true
        )"
        tail_line="${tail_line:0:max_tail}"
      fi
      printf '\r\033[2K  %s%s%s %s%s%s %s %s\n\033[2K      %s%02d:%02d  › %s%s\033[1A\r' \
        "$CYAN" "${SPIN_FRAMES[i % 10]}" "$RST" \
        "$GRAY" "$tag" "$RST" "$emoji" "$short_label" \
        "$GRAY" $((elapsed / 60)) $((elapsed % 60)) \
        "$tail_line" "$RST"
      i=$((i + 1))
      sleep 0.08
    done

    wait "$CHILD_PID" || rc=$?
    CHILD_PID=""
    printf '\r\033[2K\n\033[2K\033[1A\r%s' "$SHOW_CURSOR"
  fi

  local dur
  dur="$(fmt_dur $(( SECONDS - start )))"

  if (( rc == 0 )); then
    printf '  %s✔%s %s%s%s %s %s  %s%s%s\n' \
      "$GREEN" "$RST" "$GRAY" "$tag" "$RST" \
      "$emoji" "$short_label" "$GRAY" "$dur" "$RST"
    return 0
  fi

  printf '  %s✖%s %s%s%s %s %s  %s%s%s\n' \
    "$RED" "$RST" "$GRAY" "$tag" "$RST" \
    "$emoji" "$short_label" "$GRAY" "$dur" "$RST" >&2

  if (( IS_TTY )) && [[ -s "$STEP_LOG" ]]; then
    printf '\n  %s┌─ log terakhir%s\n' "$RED" "$RST" >&2
    clean_stream <"$STEP_LOG" |
      tail -n 20 |
      while IFS= read -r line; do
        printf '  %s│%s %s\n' "$RED" "$RST" "${line:0:COLS-6}" >&2
      done
    printf '  %s└─%s\n' "$RED" "$RST" >&2
  fi

  exit "$rc"
}

show_log() {
  [[ -s "$STEP_LOG" ]] || return 0
  printf '\n'
  while IFS= read -r line; do
    printf '     %s\n' "$line"
  done <"$STEP_LOG"
}

service_container_id() {
  local service="$1"
  local cid=""

  cid="$(
    podman ps -a \
      --filter "label=com.docker.compose.project=${COMPOSE_PROJECT_NAME}" \
      --filter "label=com.docker.compose.service=${service}" \
      --format '{{.ID}}' 2>/dev/null | head -n 1 || true
  )"

  if [[ -z "$cid" ]]; then
    cid="$(
      podman ps -a \
        --filter "name=^${COMPOSE_PROJECT_NAME}_${service}_1$" \
        --format '{{.ID}}' 2>/dev/null | head -n 1 || true
    )"
  fi

  printf '%s' "$cid"
}

container_field() {
  local cid="$1"
  local format="$2"
  podman inspect --format "$format" "$cid" 2>/dev/null || true
}

dump_container_logs() {
  local service="$1"
  local cid="$2"
  printf -- '--- Log terakhir container %s (%s) ---\n' "$service" "$cid"
  if [[ -n "$cid" ]]; then
    podman logs --tail 25 "$cid" 2>&1 || true
  else
    printf 'Container %s tidak ditemukan.\n' "$service"
  fi
}

wait_for_service_healthy() {
  local service="$1"
  local timeout="$2"
  local deadline=$(( SECONDS + timeout ))
  local cid="" status="" health=""

  while (( SECONDS <= deadline )); do
    cid="$(service_container_id "$service")"
    if [[ -n "$cid" ]]; then
      status="$(container_field "$cid" '{{.State.Status}}')"
      health="$(container_field "$cid" '{{if .State.Health}}{{.State.Health.Status}}{{end}}')"

      if [[ "$status" == "running" ]]; then
        if [[ "$health" == "healthy" ]]; then
          printf '✓ %s running & healthy\n' "$service"
          return 0
        fi
      elif [[ "$status" == "exited" || "$status" == "dead" ]]; then
        local exit_code
        exit_code="$(container_field "$cid" '{{.State.ExitCode}}')"
        printf 'Service %s berhenti dengan status=%s exit_code=%s.\n' "$service" "$status" "$exit_code"
        dump_container_logs "$service" "$cid"
        return 1
      fi

      if [[ "$health" == "unhealthy" ]]; then
        printf 'Service %s berstatus unhealthy.\n' "$service"
        dump_container_logs "$service" "$cid"
        return 1
      fi
    fi
    sleep 2
  done

  printf 'Timeout (%ss) menunggu service %s healthy (status=%s health=%s).\n' \
    "$timeout" "$service" "${status:-missing}" "${health:-none}"
  dump_container_logs "$service" "$cid"
  return 1
}

verify_web() {
  wait_for_service_healthy web "$HEALTH_GATE_TIMEOUT" || return 1
  "${compose[@]}" ps
}

emit_step "memeriksa lock deployment"
if command -v flock >/dev/null 2>&1; then
  exec 9>"$LOCK_FILE"
  if ! flock -n 9; then
    exec 9>&- 2>/dev/null || true
    die 75 "Deployment lain untuk ${COMPOSE_PROJECT_NAME} sedang berjalan (lock: ${LOCK_FILE})."
  fi
  LOCK_ACQUIRED=1
fi

emit_step "validasi argumen dan environment"

if ! command -v podman >/dev/null 2>&1; then
  die 127 "Podman tidak ditemukan."
fi

if [[ -z "${PODMAN_COMPOSE_PROVIDER:-}" || ! -x "$PODMAN_COMPOSE_PROVIDER" ]]; then
  die 69 "Provider podman-compose tidak ditemukan: ${PODMAN_COMPOSE_PROVIDER:-<unset>}"
fi

COMPOSE_VERSION="$(
  "$PODMAN_COMPOSE_PROVIDER" --version 9>&- |
    sed -nE 's/^podman-compose version:? ([0-9]+\.[0-9]+(\.[0-9]+)?).*/\1/p' |
    head -n 1
)"

if [[ -z "$COMPOSE_VERSION" ]]; then
  die 69 "Tidak dapat mendeteksi versi podman-compose."
fi

if ! printf '%s\n%s\n' "$MIN_COMPOSE_VERSION" "$COMPOSE_VERSION" | sort -V -C; then
  die 69 "Deploy memerlukan podman-compose >= ${MIN_COMPOSE_VERSION}. Versi: $COMPOSE_VERSION"
fi

printf '✓ Podman: %s\n' "$(podman --version 9>&-)"
printf '✓ Compose provider: %s\n' "$PODMAN_COMPOSE_PROVIDER"
printf '✓ Compose version: %s\n' "$COMPOSE_VERSION"

build_args="--network=host"
if [[ "$ENABLE_BUN_CACHE" == "1" ]]; then
  # Cache tarball Bun dipisah per environment agar staging & production tidak race.
  BUN_CACHE_DIR="${XDG_CACHE_HOME:-$HOME/.cache}/${COMPOSE_PROJECT_NAME}-bun"
  mkdir -p "$BUN_CACHE_DIR"
  build_args+=" --volume=$BUN_CACHE_DIR:/root/.bun/install/cache"
fi

compose=(
  podman compose
  --podman-build-args="$build_args"
  --project-name "$COMPOSE_PROJECT_NAME"
  --env-file "$COMPOSE_ENV_FILE"
  -f docker-compose.yaml
)

emit_step "validasi konfigurasi Compose"
SERVICES="$("${compose[@]}" config --services 9>&-)" || die 65 "Konfigurasi Compose tidak valid."
grep -Fxq web <<<"$SERVICES" || die 65 "Service web tidak ditemukan."

LOG_DIR="$(mktemp -d "${TMPDIR:-/tmp}/${PROJECT_SLUG}-${APP_ENV}-rebuild.XXXXXX")"
print_banner "$CYAN" "🐳 ${APP_NAME} Podman Rebuild" "env: ${APP_ENV}  |  project: ${COMPOSE_PROJECT_NAME}"

run_step 1 3 "🧱" "Build image (web)" "${compose[@]}" build web
emit_no_cancel
run_step 2 3 "🚀" "Recreate container (web)" "${compose[@]}" up --detach --force-recreate --no-deps web
run_step 3 3 "🩺" "Verifikasi kesehatan web" verify_web
if (( IS_TTY )); then
  show_log
fi

total="$(fmt_dur $(( SECONDS - TOTAL_START )))"
print_banner "$GREEN" \
  "✅ Rebuild ${APP_ENV} selesai!" \
  "Container berjalan & lolos health check (${total})"
