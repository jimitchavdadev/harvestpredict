#!/usr/bin/env bash
set -euo pipefail
MAX_LINES=200
violations=0
while IFS= read -r -d '' file; do
  lines=$(wc -l < "$file")
  [ "$lines" -gt "$MAX_LINES" ] && { echo "VIOLATION: $file ($lines lines)"; violations=$((violations + 1)); }
done < <(find . -path './.git' -prune -o -path './.venv' -prune -o -path '*/node_modules' -prune -o -path '*/dist' -prune -o -type f \( -name '*.py' -o -name '*.ts' -o -name '*.tsx' -o -name '*.sh' \) -print0)
[ "$violations" -eq 0 ] && echo "Line-limit check passed." || exit 1
