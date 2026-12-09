#!/bin/bash
# WISE – Raspberry Pi als kastje achter de tv (WISE-tv + bonprinter) – 3/12
#
# Werkt op een Raspberry Pi 3B+, 4 of 5 met "Raspberry Pi OS (64-bit) met bureaublad" (Bookworm), gemaakt met Raspberry Pi Imager.
# Doet:  tv in volledig scherm met tv.html (bestellingen) + de printerdienst voor de bonprinter (USB of netwerk).
# De printer zelf (USB/netwerk, IP, 80/58 mm, logo, mes, tekenset) stel je in WISE in: Beheer → 🖨️ Bonprinter.
# Andere printer gekocht? Enkel in WISE aanpassen; op de Pi hoeft niets te veranderen.
#
# Gebruik (op de Pi, via SSH of in een terminal):
#   curl -fsSL https://wopa-magazijn.github.io/magazijn/kastje/install-pi.sh -o install-pi.sh
#   sudo bash install-pi.sh
#
# Veilig: firewall (niets binnen; SSH enkel vanuit het lokale netwerk), automatische beveiligingsupdates,
# printerdienst als eigen gebruiker zonder rechten (systemd-sandbox), sleutels enkel op de Pi (nooit op GitHub),
# Bluetooth uit, nachtelijke herstart.
set -euo pipefail

BASIS="https://wopa-magazijn.github.io/magazijn"
[ "$(id -u)" = "0" ] || { echo "Start dit script met: sudo bash install-pi.sh"; exit 1; }
GEBRUIKER="${SUDO_USER:-}"
[ -n "$GEBRUIKER" ] && [ "$GEBRUIKER" != "root" ] || { echo "Start het script als je gewone gebruiker met sudo (niet als root)."; exit 1; }
THUIS="$(getent passwd "$GEBRUIKER" | cut -d: -f6)"

echo "=============================================="
echo " WISE by WOPA – Raspberry Pi achter de tv"
echo "=============================================="
echo
read -r -p "Link van het tv-scherm (WISE → Beheer → 📺 Toestellen → Scherm toevoegen): " TVLINK
TVCODE="${TVLINK##*#c=}"; [ ${#TVCODE} -ge 24 ] || { echo "Dat lijkt geen geldige schermlink."; exit 1; }
read -r -p "Printstation-link (WISE → Beheer → ⚙️ Instellingen → 🖨️ Printstation koppelen; leeg = nog geen printer): " PSLINK
PSLEUTEL="${PSLINK##*#k=}"
[ -z "$PSLEUTEL" ] || [ ${#PSLEUTEL} -ge 20 ] || { echo "Dat lijkt geen geldige printstation-link."; exit 1; }
read -r -p "Tv op werkdagen om 05:45 aan en elke dag om 18:00 uit via HDMI-CEC? (ja/nee) [ja]: " CEC; CEC="${CEC:-ja}"

echo; echo "→ Systeem bijwerken en pakketten installeren (kan 10 minuten duren)…"
apt-get update -qq
DEBIAN_FRONTEND=noninteractive apt-get -y -qq full-upgrade >/dev/null
DEBIAN_FRONTEND=noninteractive apt-get install -y -qq python3-pil python3-serial unattended-upgrades ufw cec-utils curl >/dev/null
DEBIAN_FRONTEND=noninteractive apt-get install -y -qq chromium-browser >/dev/null 2>&1 || DEBIAN_FRONTEND=noninteractive apt-get install -y -qq chromium >/dev/null
CHROMIUM="$(command -v chromium-browser || command -v chromium)"
timedatectl set-timezone Europe/Brussels 2>/dev/null || true

echo "→ Automatische beveiligingsupdates aan…"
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

echo "→ Bluetooth uit (niet nodig)…"
CFG=/boot/firmware/config.txt; [ -f "$CFG" ] || CFG=/boot/config.txt
grep -q "^dtoverlay=disable-bt" "$CFG" || echo "dtoverlay=disable-bt" >> "$CFG"
systemctl disable --now bluetooth hciuart >/dev/null 2>&1 || true

if [ -n "$PSLEUTEL" ]; then
  echo "→ Printerdienst installeren (instellingen van de printer komen uit WISE)…"
  id wise >/dev/null 2>&1 || useradd --system --no-create-home --shell /usr/sbin/nologin wise
  usermod -aG lp wise; usermod -aG dialout wise   # dialout = signaallamp (USB-toren)
  mkdir -p /opt/wise /etc/wise
  curl -fsSL "$BASIS/kastje/wise_printer.py" -o /opt/wise/wise_printer.py
  curl -fsSL "$BASIS/wopa-logo-zw.png" -o /opt/wise/wopa-logo-zw.png
  chmod 755 /opt/wise/wise_printer.py
  umask 077
  cat > /etc/wise/printstation.conf <<EOF
# WISE printstation – niet delen. Nieuwe sleutel? WISE → Beheer → Printstation koppelen, en hier vervangen.
# De printer zelf (USB/netwerk, IP, breedte, logo, mes, tekenset) stel je in WISE in: Beheer → Bonprinter.
sleutel=$PSLEUTEL
usb_pad=/dev/usb/lp0
interval=3
EOF
  umask 022
  chown root:wise /etc/wise/printstation.conf; chmod 640 /etc/wise/printstation.conf
  echo usblp > /etc/modules-load.d/usblp.conf; modprobe usblp 2>/dev/null || true
  cat > /etc/systemd/system/wise-printer.service <<'EOF'
[Unit]
Description=WISE printstation (bonprinter magazijn)
After=network-online.target
Wants=network-online.target

[Service]
User=wise
Group=wise
SupplementaryGroups=lp dialout
ExecStart=/usr/bin/python3 /opt/wise/wise_printer.py
Restart=always
RestartSec=10
NoNewPrivileges=yes
ProtectSystem=strict
ProtectHome=yes
PrivateTmp=yes
DevicePolicy=closed
DeviceAllow=char-usb rw
DeviceAllow=/dev/usb/lp0 rw
DeviceAllow=char-ttyUSB rw
DeviceAllow=char-ttyACM rw
ProtectKernelTunables=yes
ProtectKernelModules=yes
ProtectKernelLogs=yes
ProtectControlGroups=yes
ProtectClock=yes
ProtectHostname=yes
RestrictSUIDSGID=yes
RestrictNamespaces=yes
RestrictRealtime=yes
LockPersonality=yes
MemoryDenyWriteExecute=yes
SystemCallArchitectures=native
CapabilityBoundingSet=
AmbientCapabilities=
RestrictAddressFamilies=AF_INET AF_INET6 AF_UNIX
MemoryMax=200M

[Install]
WantedBy=multi-user.target
EOF
  systemctl daemon-reload
  systemctl enable --now wise-printer
fi

echo "→ Tv-scherm instellen (volledig scherm, start vanzelf)…"
raspi-config nonint do_boot_behaviour B4 >/dev/null 2>&1 || true   # automatisch aanmelden op het bureaublad
raspi-config nonint do_blanking 1 >/dev/null 2>&1 || true          # scherm nooit zwart
mkdir -p "$THUIS/.config/labwc" "$THUIS/.config/autostart" "$THUIS/.local/bin"
cat > "$THUIS/.local/bin/wise-scherm.sh" <<EOF
#!/bin/bash
# start het WISE-tv-scherm (automatisch bij het aanmelden)
sleep 8
pkill -f wise-scherm1 || true
exec "$CHROMIUM" --kiosk --noerrdialogs --disable-infobars --disable-translate --no-first-run \\
  --check-for-update-interval=31536000 --disable-session-crashed-bubble --password-store=basic \\
  --autoplay-policy=no-user-gesture-required --overscroll-history-navigation=0 \\
  --user-data-dir="\$HOME/.wise-scherm1" "$BASIS/tv.html#c=$TVCODE"
EOF
chmod 700 "$THUIS/.local/bin/wise-scherm.sh"
# labwc (Pi OS Bookworm, nieuwere versies) en klassiek bureaublad (oudere versies)
touch "$THUIS/.config/labwc/autostart"
grep -q wise-scherm "$THUIS/.config/labwc/autostart" || echo "$THUIS/.local/bin/wise-scherm.sh &" >> "$THUIS/.config/labwc/autostart"
cat > "$THUIS/.config/autostart/wise-scherm.desktop" <<EOF
[Desktop Entry]
Type=Application
Name=WISE scherm
Exec=$THUIS/.local/bin/wise-scherm.sh
EOF
chown -R "$GEBRUIKER:$GEBRUIKER" "$THUIS/.config" "$THUIS/.local"

if [ "$CEC" = "ja" ]; then
  echo "→ Tv aan/uit via HDMI-CEC (werkdagen 05:45 aan, elke dag 18:00 uit)…"
  cat > /etc/cron.d/wise-tv <<'EOF'
# WISE: tv aan/uit via HDMI-CEC (werkdagen)
45 5 * * 1-5 root echo 'on 0' | cec-client -s -d 1 >/dev/null 2>&1
0 18 * * * root echo 'standby 0' | cec-client -s -d 1 >/dev/null 2>&1
EOF
fi

echo "→ Elke nacht om 03:30 herstarten (alles fris)…"
echo "30 3 * * * root /sbin/shutdown -r now" > /etc/cron.d/wise-herstart

echo
echo "✅ Klaar. De Pi herstart nu en toont daarna vanzelf het WISE-scherm."
[ -n "$PSLEUTEL" ] && echo "   Printer: in WISE → Beheer → 🖨️ Bonprinter instellen en op 🧪 Testbon tikken."
echo "   Wat de printer doet: journalctl -u wise-printer -f"
sleep 5
reboot
