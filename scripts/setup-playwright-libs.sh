#!/usr/bin/env bash
# Descarga librerías de Chromium que faltan en el sistema (Ubuntu/Debian) y las
# extrae en `.playwright-libs/lib` (ignorado por git). Playwright las carga con
# LD_LIBRARY_PATH, sin necesidad de permisos de administrador.
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
DEST="$ROOT/.playwright-libs/lib"

tiene_librerias_sistema() {
  local libs
  if command -v ldconfig >/dev/null 2>&1; then
    libs="$(ldconfig -p 2>/dev/null || true)"
    grep -q "libnspr4.so" <<<"$libs" &&
      grep -q "libnss3.so" <<<"$libs" &&
      grep -q "libasound.so.2" <<<"$libs"
  else
    return 1
  fi
}

if tiene_librerias_sistema; then
  exit 0
fi

if [[ -f "$DEST/libnspr4.so" && -f "$DEST/libnss3.so" && -f "$DEST/libasound.so.2" ]]; then
  exit 0
fi

if ! command -v apt-get >/dev/null 2>&1 || ! command -v dpkg-deb >/dev/null 2>&1; then
  echo "Playwright necesita libnspr4, libnss3 y libasound2. Instalalas con el gestor de paquetes del sistema." >&2
  exit 1
fi

TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT

echo "Descargando librerías locales para Chromium (sin sudo)…" >&2
(
  cd "$TMP"
  apt-get download libnspr4 libnss3 libasound2t64 >&2
  mkdir -p root
  for deb in ./*.deb; do
    dpkg-deb -x "$deb" root
  done

  mkdir -p "$DEST"
  while IFS= read -r -d '' archivo; do
    cp -aL "$archivo" "$DEST/$(basename "$archivo")"
  done < <(find root -path '*/lib*.so*' \( -type f -o -type l \) -print0)
)

echo "Listo: $DEST" >&2
