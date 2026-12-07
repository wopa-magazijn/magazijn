#!/bin/bash
# WISE-kastje: laat meerdere geluiden tegelijk spelen (radio + belletje).
# Zonder dit neemt de radio de geluidskaart helemaal in beslag en valt elk ander geluid weg (stil).
# Veilig om opnieuw te draaien. Maakt een reservekopie van /etc/asound.conf.
set -e
[ "$(id -u)" = 0 ] || { echo "Draai dit als root (sudo)."; exit 1; }
KAART=0; TOESTEL=0
if [ -f /etc/asound.conf ]; then
  cp -n /etc/asound.conf /etc/asound.conf.voor-wise 2>/dev/null || true
  k=$(grep -oE 'card[[:space:]]+[0-9]+' /etc/asound.conf.voor-wise 2>/dev/null | head -1 | grep -oE '[0-9]+' || true)
  d=$(grep -oE 'device[[:space:]]+[0-9]+' /etc/asound.conf.voor-wise 2>/dev/null | head -1 | grep -oE '[0-9]+' || true)
  [ -n "$k" ] && KAART=$k; [ -n "$d" ] && TOESTEL=$d
fi
cat > /etc/asound.conf <<EOF
# WISE: dmix = meerdere geluiden tegelijk (radio + belletjes). Origineel: /etc/asound.conf.voor-wise
pcm.!default { type plug; slave.pcm "wisemix" }
pcm.wisemix {
  type dmix
  ipc_key 4242
  ipc_perm 0666
  slave { pcm "hw:${KAART},${TOESTEL}"; rate 48000; channels 2; period_size 1024; buffer_size 8192 }
}
ctl.!default { type hw; card ${KAART} }
EOF
echo "Geluid mengen staat aan (kaart ${KAART}, toestel ${TOESTEL})."
echo "Herstart het kastje met:  reboot"
