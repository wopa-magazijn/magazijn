#!/bin/bash
# WISE-kastje herstellen na een harde herstart (stroom eruit) of als het opstartscherm blijft staan.
# - wist achtergebleven Chromium-slotbestanden (anders start het tv-scherm niet: "profile in use")
# - zet een kleine opkuis bij elke opstart, zodat dit niet meer gebeurt
# - haalt het nieuwste opstartscherm (geluid rechtstreeks naar HDMI)
set -e
[ "$(id -u)" = 0 ] || { echo "Draai dit als root."; exit 1; }
echo "Chromium draait nu: $(pgrep -c chromium || true) processen"
find / -xdev -path '*chromium*' -name 'Singleton*' -print -delete 2>/dev/null || true
cat > /etc/systemd/system/wise-chromium-schoon.service <<'EOF'
[Unit]
Description=WISE: oude Chromium-slotbestanden wissen bij het opstarten
DefaultDependencies=no
After=local-fs.target
Before=getty@tty1.service display-manager.service

[Service]
Type=oneshot
ExecStart=/bin/sh -c "find / -xdev -path '*chromium*' -name 'Singleton*' -delete 2>/dev/null; true"

[Install]
WantedBy=multi-user.target
EOF
systemctl daemon-reload
systemctl enable wise-chromium-schoon >/dev/null 2>&1 || true
curl -fsSL https://wopa-magazijn.github.io/magazijn/kastje/wise_bootscherm.py -o /opt/wise/wise_bootscherm.py && chmod 755 /opt/wise/wise_bootscherm.py || true

rm -f /etc/cron.d/wise-herstart   # 7/12: zachte herstart gaf zwart scherm
echo "Klaar."
