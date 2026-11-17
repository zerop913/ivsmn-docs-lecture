#!/usr/bin/env bash
# Деплой ivsmn.ru на общий VPS (135.106.220.49) через отдельное подключение `ssh ivsmn`.
# Схема на сервере:
#   /opt/ivsmn/releases/<id>   — релизы (Next.js standalone + static + public)
#   /opt/ivsmn/current         — симлинк на активный релиз
#   ivsmn-docs.service         — node server.js на 127.0.0.1:3200
#   /etc/nginx/sites-available/ivsmn — nginx + Basic Auth для /teacher
# Откат: ssh ivsmn 'ln -sfn /opt/ivsmn/releases/<старый id> /opt/ivsmn/current && sudo systemctl restart ivsmn-docs'
set -euo pipefail

cd "$(dirname "$0")/.."
HOST=ivsmn
KEEP=3
ID=$(git rev-parse --short HEAD)-$(date +%Y%m%d%H%M%S)

[ "${SKIP_BUILD:-}" = 1 ] || npm run build

STAGE=$(mktemp -d)
trap 'rm -rf "$STAGE"' EXIT
cp -R .next/standalone/. "$STAGE/"
mkdir -p "$STAGE/.next"
cp -R .next/static "$STAGE/.next/static"
cp -R public "$STAGE/public"
rm -rf "$STAGE/.next/cache"

# Сборка идёт на Mac, а сервер — linux x64: подменяем бинарники sharp той же версии.
if [ -f "$STAGE/node_modules/sharp/package.json" ]; then
  SHARP_JSON="$STAGE/node_modules/sharp/package.json"
  IMG=$(mktemp -d)
  pkgs=$(node -e 'const o=require(process.argv[1]).optionalDependencies||{};for(const n of ["@img/sharp-linux-x64","@img/sharp-libvips-linux-x64"]) if(o[n]) console.log(n+"@"+o[n])' "$SHARP_JSON")
  (cd "$IMG" && npm install --no-save --no-package-lock --no-audit --no-fund --force --os=linux --cpu=x64 --libc=glibc $pkgs >/dev/null)
  rm -rf "$STAGE"/node_modules/@img/sharp-darwin-* "$STAGE"/node_modules/@img/sharp-libvips-darwin-*
  cp -R "$IMG"/node_modules/@img/. "$STAGE/node_modules/@img/"
  rm -rf "$IMG"
fi

COPYFILE_DISABLE=1 tar --no-xattrs -C "$STAGE" -czf - . | ssh "$HOST" "mkdir -p /opt/ivsmn/releases/$ID && tar -C /opt/ivsmn/releases/$ID -xzf -"

ssh "$HOST" "set -e
ln -sfn /opt/ivsmn/releases/$ID /opt/ivsmn/current
sudo /usr/bin/systemctl restart ivsmn-docs
sleep 2
sudo /usr/bin/systemctl is-active ivsmn-docs
curl -fsS -o /dev/null -w 'local %{http_code}\n' http://127.0.0.1:3200/
cd /opt/ivsmn/releases && ls -1t | tail -n +$((KEEP + 1)) | xargs -r rm -rf
ls -1t /opt/ivsmn/releases"

echo "Готово: релиз $ID"
