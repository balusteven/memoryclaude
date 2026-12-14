cd /home/claude/doodle
python3 -m http.server 9001 >/dev/null 2>&1 &
SRV=$!; sleep 1.5
PAGE=rpg2.html node render.mjs 9001 q1.mp4 0 108.5 24 > q1.log 2>&1 &
A=$!
PAGE=rpg2.html node render.mjs 9001 q2.mp4 108.5 217 24 > q2.log 2>&1 &
B=$!
wait $A $B; kill $SRV; echo ALLDONE > r2_done
