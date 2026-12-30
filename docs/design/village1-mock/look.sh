#!/bin/bash
# VILLAGE1 (2026-12-30): everything that needs a browser, in five short jobs, each taking and giving back the browser line. Results: tests/out/village1
cd "$(dirname "$0")/../../.." || exit 1; O=tests/out/village1; M=docs/design/village1-mock; mkdir -p $O; L="timeout 3600 bash tools/pipeline/locked.sh --class ui timeout 290"
if [ "$1" = scan ]; then  # the detector needs the repository as web root, for the art and the fonts
  python3 -m http.server 18377 --bind 127.0.0.1 >/dev/null 2>&1 & S=$!; trap "kill $S" EXIT; sleep 1; U="http://127.0.0.1:18377/$M/index.html?panel=0"
  python3 tools/ui/detect.py "$U&s=3" "$U&s=5&bars=wood" "$U&s=6" "$U&s=3&open=notice" --viewport 390x844; python3 tools/ui/detect.py "$U&s=5" "$U&s=5&bars=wood" --viewport 1366x768; exit
fi
$L python3 $M/shoot.py --bars cream | tee $O/1-cream.log
$L python3 $M/shoot.py --bars wood | tee $O/2-wood.log
$L python3 $M/shoot.py --measure | tee $O/3-tags.log
$L bash $M/look.sh scan | tee $O/4-detect.log
$L python3 tools/ui/squint.py $O/{1,3,5,6}-390-cream.png $O/{3,5}-1366-cream.png $O/5-1366-wood.png --out $O/squint.png | tee $O/5-squint.log
python3 $M/shoot.py --only-sheet
