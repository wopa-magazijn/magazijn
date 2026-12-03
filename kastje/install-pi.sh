#!/bin/bash
# WISE – installatie Raspberry Pi in het magazijn (3/12)
#
# Eén Raspberry Pi 5 (Raspberry Pi OS Bookworm 64-bit, met bureaublad) doet:
#   1. Printstation: drukt WISE-bonnen rechtstreeks af op de bonprinter in het netwerk (ESC/POS, poort 9100)
#   2. Scherm 1 (HDMI 0): WISE-tv met de bestellingen      (tv.html met een schermcode uit Beheer → Toestellen)
#   3. Scherm 2 (HDMI 1): monitoring / ander scherm        (optioneel, een webadres naar keuze)
#
# Gebruik (op de Pi, in een terminal):
#   curl -fsSL https://wopa-magazijn.github.io/magazijn/kastje/install-pi.sh -o install.sh
#   sudo bash install.sh
#
# Het script vraagt de sleutels; ze komen NIET in dit script of op GitHub, enkel in /etc/wise (alleen root).
# Veilig: geen open poorten naar buiten (firewall), SSH enkel vanuit het lokale netwerk, automatische beveiligingsupdates.
set -euo pipefail

BASIS="https://wopa-magazijn.github.io/magazijn"
[ "$(id -u)" = "0" ] || { echo "Start dit script met: sudo bash install.sh"; exit 1; }
GEBRUIKER="${SUDO_USER:-pi}"
THUIS="$(getent passwd "$GEBRUIKER" | cut -d: -f6)"

echo "=============================================="
echo " WISE by WOPA – Raspberry Pi voor het magazijn"
echo "=============================================="
echo
read -r -p "Printstation-link of -sleutel (WISE → Beheer → Printstation, leeg = geen printer): " PSLINK
PSLEUTEL="${PSLINK##*#k=}"
PRINTER_IP=""; BREEDTE="80"
if [ -n "$PSLEUTEL" ]; then
  read -r -p "IP-adres van de bonprinter (staat op het testblad, bv. 192.168.1.87): " PRINTER_IP
  read -r -p "Papierbreedte 80 of 58 mm [80]: " BREEDTE; BREEDTE="${BREEDTE:-80}"
fi
read -r -p "Schermcode voor de WISE-tv (Beheer → Toestellen, leeg = geen tv): " TVCODE
read -r -p "Webadres voor het 2de scherm (monitoring, leeg = geen): " SCHERM2
read -r -p "Tv's 's ochtends aan- en 's avonds uitzetten via HDMI-CEC? (ja/nee) [ja]: " CEC; CEC="${CEC:-ja}"

echo; echo "→ Pakketten installeren en systeem bijwerken…"
apt-get update -qq
apt-get install -y -qq python3-pil unattended-upgrades ufw cec-utils curl >/dev/null
apt-get install -y -qq chromium-browser >/dev/null 2>&1 || apt-get install -y -qq chromium >/dev/null
CHROMIUM="$(command -v chromium-browser || command -v chromium)"

echo "→ Automatische beveiligingsupdates aan…"
dpkg-reconfigure -f noninteractive unattended-upgrades >/dev/null 2>&1 || true
cat > /etc/apt/apt.conf.d/20auto-upgrades <<'EOF'
APT::Periodic::Update-Package-Lists "1";
APT::Periodic::Unattended-Upgrade "1";
EOF

echo "→ Firewall: niets binnen, alles buiten; SSH enkel uit het lokale netwerk…"
ufw --force reset >/dev/null
ufw default deny incoming >/dev/null
ufw default allow outgoing >/dev/null
for NET in 192.168.0.0/16 10.0.0.0/8 172.16.0.0/12; do ufw allow from "$NET" to any port 22 proto tcp >/dev/null; done
ufw --force enable >/dev/null

if [ -n "$PSLEUTEL" ]; then
  echo "→ Printstation installeren…"
  id wise >/dev/null 2>&1 || useradd --system --no-create-home --shell /usr/sbin/nologin wise
  mkdir -p /opt/wise /etc/wise
  curl -fsSL "$BASIS/kastje/wise_printer.py" -o /opt/wise/wise_printer.py
  curl -fsSL "$BASIS/wopa-logo-zw.png" -o /opt/wise/wopa-logo-zw.png
  chmod 755 /opt/wise/wise_printer.py
  umask 077
  cat > /etc/wise/printstation.conf <<EOF
# WISE printstation – niet delen. Nieuwe sleutel? WISE → Beheer → Printstation, en hier vervangen.
sleutel=$PSLEUTEL
printer=$PRINTER_IP
poort=9100
breedte=$BREEDTE
logo=ja
interval=3
EOF
  umask 022
  chown root:wise /etc/wise/printstation.conf; chmod 640 /etc/wise/printstation.conf
  cat > /etc/systemd/system/wise-printer.service <<'EOF'
[Unit]
Description=WISE printstation (bonprinter magazijn)
After=network-online.target
Wants=network-online.target

[Service]
User=wise
Group=wise
ExecStart=/usr/bin/python3 /opt/wise/wise_printer.py
Restart=always
RestartSec=10
NoNewPrivileges=yes
ProtectSystem=strict
ProtectHome=yes
PrivateTmp=yes
PrivateDevices=yes
ProtectKernelTunables=yes
ProtectKernelModules=yes
ProtectControlGroups=yes
RestrictSUIDSGID=yes
LockPersonality=yes
MemoryMax=200M

[Install]
WantedBy=multi-user.target
EOF
  systemctl daemon-reload
  systemctl enable --now wise-printer
  echo "   Testbon afdrukken…"
  sudo -u wise WISE_CONF=/etc/wise/printstation.conf python3 /opt/wise/wise_printer.py test || echo "   ⚠️  Testbon mislukt: klopt het IP-adres van de printer? Staat hij aan?"
fi

if [ -n "$TVCODE" ] || [ -n "$SCHERM2" ]; then
  echo "→ Schermen instellen (kiosk, start vanzelf)…"
  raspi-config nonint do_boot_behaviour B4 >/dev/null 2>&1 || true   # automatisch aanmelden op het bureaublad
  raspi-config nonint do_blanking 1 >/dev/null 2>&1 || true          # scherm nooit zwart
  mkdir -p "$THUIS/.config/labwc" "$THUIS/.local/bin"
  cat > "$THUIS/.local/bin/wise-schermen.sh" <<EOF
#!/bin/bash
# start de WISE-schermen (wordt automatisch gestart bij het aanmelden)
sleep 8
OPTS="--kiosk --noerrdialogs --disable-infobars --no-first-run --check-for-update-interval=31536000 --disable-session-crashed-bubble --password-store=basic --autoplay-policy=no-user-gesture-required"
pkill -f wise-scherm || true
$( [ -n "$TVCODE" ] && echo "\"$CHROMIUM\" \$OPTS --user-data-dir=\$HOME/.wise-scherm1 --window-position=0,0 \"$BASIS/tv.html#c=$TVCODE\" &" )
$( [ -n "$SCHERM2" ] && echo "sleep 4; \"$CHROMIUM\" \$OPTS --user-data-dir=\$HOME/.wise-scherm2 --window-position=1920,0 \"$SCHERM2\" &" )
wait
EOF
  chmod 700 "$THUIS/.local/bin/wise-schermen.sh"
  grep -q wise-schermen "$THUIS/.config/labwc/autostart" 2>/dev/null || echo "$THUIS/.local/bin/wise-schermen.sh &" >> "$THUIS/.config/labwc/autostart"
  mkdir -p "$THUIS/.config/autostart"
  cat > "$THUIS/.config/autostart/wise-schermen.desktop" <<EOF
[Desktop Entry]
Type=Application
Name=WISE schermen
Exec=$THUIS/.local/bin/wise-schermen.sh
EOF
  chown -R "$GEBRUIKER:$GEBRUIKER" "$THUIS/.config" "$THUIS/.local"
fi

if [ "$CEC" = "ja" ]; then
  echo "→ Tv's: werkdagen 06:00 aan, 19:00 uit (HDMI-CEC)…"
  cat > /etc/cron.d/wise-tv <<'EOF'
# WISE: tv's aan/uit via HDMI-CEC (werkdagen)
0 6 * * 1-5 root echo 'on 0' | cec-client -s -d 1 >/dev/null 2>&1
0 19 * * 1-5 root echo 'standby 0' | cec-client -s -d 1 >/dev/null 2>&1
EOF
fi

echo "→ Elke nacht om 03:30 herstarten (alles fris)…"
echo "30 3 * * * root /sbin/shutdown -r now" > /etc/cron.d/wise-herstart

echo
echo "✅ Klaar. Herstart de Pi één keer: sudo reboot"
echo "   Printer: 'systemctl status wise-printer' toont of hij draait; 'journalctl -u wise-printer -f' toont wat hij doet."
echo "   Tip (extra veilig, daarna): sudo raspi-config → Performance → Overlay File System aanzetten,"
echo "   dan kan een stroomonderbreking het kaartje niet beschadigen (voor wijzigingen eerst terug uitzetten)."
