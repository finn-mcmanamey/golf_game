#!/usr/bin/env bash
# Fails if the deterministic rules core uses anything that can differ between machines or runs.
# The asmdef's noEngineReferences already blocks UnityEngine; this catches the rest.
set -euo pipefail
dir="${1:-Assets/Sleepwalker/Rules}"
banned='\bfloat\b|\bdouble\b|\bdecimal\b|MathF\.|Math\.(Sin|Cos|Tan|Asin|Acos|Atan2?|Sqrt|Pow|Exp|Log|Round)\b|System\.Random|new Random\(|DateTime|Stopwatch|Environment\.TickCount|Guid\.NewGuid|UnityEngine|Parallel\.|Task\.Run|ThreadPool'
# strip // comments, then search
hits=$(grep -rn --include='*.cs' -e '' "$dir" | sed -E 's#//.*$##' | grep -E "$banned" || true)
if [ -n "$hits" ]; then echo "Rules core purity check failed:"; echo "$hits"; exit 1; fi
echo "Rules core purity check passed ($dir)."
