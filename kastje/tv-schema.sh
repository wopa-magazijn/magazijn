#!/bin/bash
# WISE (9/12): tv-schema op het kastje zetten. Werkdagen 05:45 aan, elke dag 18:00 uit (ook in het weekend, als iemand hem met de hand aanzette).
# In het weekend gaat de tv niet vanzelf aan; met de afstandsbediening kan het altijd.
# Gebruik (als root op het kastje):  curl -fsSL https://wopa-magazijn.github.io/magazijn/kastje/tv-schema.sh | bash
set -e
if ! command -v cec-ctl >/dev/null 2>&1; then echo "cec-ctl ontbreekt: installeer met  apt-get install -y v4l-utils"; exit 1; fi
cat > /etc/cron.d/wise-tv <<'EOF'
# WISE: tv aan/uit via HDMI-CEC – werkdagen 05:45 aan, elke dag 18:00 uit
45 5 * * 1-5 root cec-ctl -d /dev/cec0 --playback >/dev/null 2>&1; cec-ctl -d /dev/cec0 --to 0 --image-view-on >/dev/null 2>&1
0 18 * * * root cec-ctl -d /dev/cec0 --to 0 --standby >/dev/null 2>&1
EOF
chmod 644 /etc/cron.d/wise-tv
rm -f /root/wise-tv
echo "Tijdzone: $(cat /etc/timezone 2>/dev/null || timedatectl show -p Timezone --value)"
echo "Nu op het kastje: $(date '+%A %d/%m %H:%M')"
if cec-ctl -d /dev/cec0 --playback >/dev/null 2>&1 && cec-ctl -d /dev/cec0 --to 0 --give-device-power-status 2>/dev/null | grep -qi "pwr-state"; then
  echo "OK: de tv antwoordt via HDMI-CEC."
else
  echo "LET OP: de tv antwoordt niet via HDMI-CEC. Zet in het menu van de tv HDMI-CEC aan (bij Samsung 'Anynet+', LG 'SimpLink', Philips 'EasyLink', Sony 'Bravia Sync')."
fi
# 9/12: meteen ook de nieuwste printercode ophalen (pickbon), als de bonprinter op dit kastje draait
if [ -f /opt/wise/wise_printer.py ]; then
  if curl -fsSL https://wopa-magazijn.github.io/magazijn/kastje/wise_printer.py -o /opt/wise/wise_printer.py.nieuw && python3 -m py_compile /opt/wise/wise_printer.py.nieuw; then
    mv /opt/wise/wise_printer.py.nieuw /opt/wise/wise_printer.py; chmod 755 /opt/wise/wise_printer.py
    systemctl restart wise-printer 2>/dev/null && echo "OK: bonprinter bijgewerkt (pickbon)."
  else rm -f /opt/wise/wise_printer.py.nieuw; echo "LET OP: printercode niet bijgewerkt (geen internet?). De oude blijft werken."; fi
fi
# 9/12: elke nacht om 03:30 zelf de nieuwste printercode ophalen (alleen als ze verschilt en geldig is; anders blijft de oude)
if [ -f /opt/wise/wise_printer.py ]; then
cat > /opt/wise/update.sh <<'EOF'
#!/bin/bash
# WISE: nachtelijke update van de printercode (veilig: eerst controleren, oude blijft bij een fout)
U=https://wopa-magazijn.github.io/magazijn/kastje/wise_printer.py
curl -fsSL "$U?t=$(date +%s)" -o /opt/wise/wise_printer.py.nieuw || { rm -f /opt/wise/wise_printer.py.nieuw; exit 0; }
python3 -m py_compile /opt/wise/wise_printer.py.nieuw 2>/dev/null || { rm -f /opt/wise/wise_printer.py.nieuw; exit 0; }
if cmp -s /opt/wise/wise_printer.py.nieuw /opt/wise/wise_printer.py; then rm -f /opt/wise/wise_printer.py.nieuw; exit 0; fi
mv /opt/wise/wise_printer.py.nieuw /opt/wise/wise_printer.py; chmod 755 /opt/wise/wise_printer.py
systemctl restart wise-printer 2>/dev/null
logger -t wise-update "printercode bijgewerkt"
EOF
chmod 755 /opt/wise/update.sh
echo "30 3 * * * root /opt/wise/update.sh >/dev/null 2>&1" > /etc/cron.d/wise-update; chmod 644 /etc/cron.d/wise-update
echo "OK: het kastje werkt de printercode voortaan elke nacht om 03:30 zelf bij."
fi
echo "Klaar: werkdagen 05:45 aan, elke dag 18:00 uit."
