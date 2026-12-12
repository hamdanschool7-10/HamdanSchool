#!/usr/bin/env bash
# إنشاء فيديو جديد من القالب الثابت: ./videos/new-video.sh 02-sakan
set -euo pipefail
cd "$(dirname "$0")"
name="${1:?اكتب اسم الفيديو، مثل: 02-sakan}"
[ -e "$name" ] && { echo "المجلد $name موجود"; exit 1; }
cp -r _template "$name"
rm -rf "$name/.hyperframes"
printf '{\n  "id": "%s",\n  "name": "%s"\n}\n' "$name" "$name" > "$name/meta.json"
echo "تم: videos/$name — عدّل المشاهد ثم:"
echo "  cd videos/$name && HYPERFRAMES_NO_TELEMETRY=1 node ../../.claude/skills/hyperframes/scripts/plugin-cli.mjs check"
