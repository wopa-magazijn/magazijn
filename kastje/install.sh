#!/bin/bash
# WISE – installatie van een kastje achter een tv in het magazijn (Odroid N2+ met DietPi) – 3/12
#
# Twee soorten kastjes:
#   wise        → tv met de WISE-bestellingen (tv.html) + de bonprinter (USB of netwerk)
#   monitoring  → tv met het dashboard-monitoringscherm (een webadres)
#
# Gebruik op het kastje (na de eerste opstart van DietPi, aangemeld als root):
#   curl -fsSL https://wopa-magazijn.github.io/magazijn/kastje/install.sh -o install.sh
#   bash install.sh
#
# Codes en sleutels worden gevraagd en komen enkel op het kastje (/etc/wise, /boot/dietpi.txt), nooit op GitHub.
# Veilig: firewall (niets binnen, SSH enkel vanuit het lokale netwerk), automatische beveiligingsupdates,
# de printerdienst draait als eigen gebruiker zonder rechten, elke nacht een herstart.
set -euo pipefail

BASIS="https://wopa-magazijn.github.io/magazijn"
[ "$(id -u)" = "0" ] || { echo "Start dit script als root (sudo -i)."; exit 1; }
[ -x /boot/dietpi/dietpi-software ] || { echo "Dit script is gemaakt voor DietPi. Installeer eerst DietPi op het kastje."; exit 1; }

echo "=================================================="
echo " WISE by WOPA – kastje achter de tv (magazijn)"
echo "=================================================="
echo
echo "Welk kastje is dit?"
echo "  1) WISE-tv + bonprinter"
echo "  2) Dashboard monitoring"
read -r -p "Kies 1 of 2: " ROL
case "$ROL" in 1) ROL=wise ;; 2) ROL=monitoring ;; *) echo "Kies 1 of 2."; exit 1 ;; esac
read -r -p "Naam van dit kastje [wise-$ROL]: " NAAM; NAAM="${NAAM:-wise-$ROL}"

URL=""; PSLEUTEL=""; PRINTER=""; BREEDTE="80"
if [ "$ROL" = "wise" ]; then
  read -r -p "Link van het tv-scherm (WISE → Beheer → 📺 Toestellen → Scherm toevoegen): " TVLINK
  TVCODE="${TVLINK##*#c=}"; [ ${#TVCODE} -ge 24 ] || { echo "Dat lijkt geen geldige schermlink."; exit 1; }
  URL="$BASIS/tv.html#c=$TVCODE"
  read -r -p "Printstation-link (WISE → Beheer → Instellingen → printstation, leeg = nog geen printer): " PSLINK
  PSLEUTEL="${PSLINK##*#k=}"
  if [ -n "$PSLEUTEL" ]; then
    read -r -p "Printer via USB of via netwerk? (usb/netwerk) [usb]: " AANSL; AANSL="${AANSL:-usb}"
    if [ "$AANSL" = "netwerk" ]; then read -r -p "IP-adres van de printer (staat op het testblad): " PRINTER; else PRINTER="usb"; fi
    read -r -p "Papierbreedte 80 of 58 mm [80]: " BREEDTE; BREEDTE="${BREEDTE:-80}"
  fi
else
  read -r -p "Webadres van het monitoringscherm (magazijnversie): " URL
  [ -n "$URL" ] || { echo "Een webadres is nodig."; exit 1; }
fi
read -r -p "Tv op werkdagen om 06:00 aan en om 19:00 uit via HDMI-CEC? (ja/nee) [ja]: " CEC; CEC="${CEC:-ja}"

echo; echo "→ Naam en tijdzone…"
hostnamectl set-hostname "$NAAM" 2>/dev/null || echo "$NAAM" > /etc/hostname
timedatectl set-timezone Europe/Brussels 2>/dev/null || true

echo "→ Systeem bijwerken en pakketten installeren (kan 10 minuten duren)…"
apt-get update -qq
DEBIAN_FRONTEND=noninteractive apt-get -y -qq upgrade >/dev/null
DEBIAN_FRONTEND=noninteractive apt-get install -y -qq ufw unattended-upgrades v4l-utils curl python3-pil >/dev/null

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

echo "→ Chromium in volledig scherm (kiosk) installeren…"
G_INTERACTIVE=0 /boot/dietpi/dietpi-software install 113 >/dev/null 2>&1 || /boot/dietpi/dietpi-software install 113
zet() { if grep -q "^$1=" /boot/dietpi.txt; then sed -i "s|^$1=.*|$1=$2|" /boot/dietpi.txt; else echo "$1=$2" >> /boot/dietpi.txt; fi; }
zet SOFTWARE_CHROMIUM_RES_X 1920
zet SOFTWARE_CHROMIUM_RES_Y 1080
zet SOFTWARE_CHROMIUM_AUTOSTART_URL "$URL"
chmod 600 /boot/dietpi.txt 2>/dev/null || true
/boot/dietpi/dietpi-autostart 11 >/dev/null 2>&1 || true      # 11 = Chromium kiosk zonder bureaublad
# extra opties: geen foutmeldingen, geen vertalen-balk, geluid mag (bel bij een nieuwe bestelling)
mkdir -p /etc/chromium.d
cat > /etc/chromium.d/wise <<'EOF'
export CHROMIUM_FLAGS="$CHROMIUM_FLAGS --noerrdialogs --disable-infobars --disable-translate --no-first-run --disable-session-crashed-bubble --check-for-update-interval=31536000 --autoplay-policy=no-user-gesture-required --overscroll-history-navigation=0"
EOF

if [ -n "$PSLEUTEL" ]; then
  echo "→ Printerdienst installeren…"
  id wise >/dev/null 2>&1 || useradd --system --no-create-home --shell /usr/sbin/nologin wise
  usermod -aG lp wise
  mkdir -p /opt/wise /etc/wise
  curl -fsSL "$BASIS/kastje/wise_printer.py" -o /opt/wise/wise_printer.py
  curl -fsSL "$BASIS/wopa-logo-zw.png" -o /opt/wise/wopa-logo-zw.png
  chmod 755 /opt/wise/wise_printer.py
  umask 077
  cat > /etc/wise/printstation.conf <<EOF
# WISE printstation – niet delen. Nieuwe sleutel? WISE → Beheer → printstation, en hier vervangen.
sleutel=$PSLEUTEL
printer=$PRINTER
poort=9100
usb_pad=/dev/usb/lp0
breedte=$BREEDTE
logo=ja
interval=3
EOF
  umask 022
  chown root:wise /etc/wise/printstation.conf; chmod 640 /etc/wise/printstation.conf
  if [ "$PRINTER" = "usb" ]; then
    echo usblp > /etc/modules-load.d/usblp.conf; modprobe usblp 2>/dev/null || true
    TOEGANG="SupplementaryGroups=lp
DeviceAllow=char-usb_device rw
DeviceAllow=/dev/usb/lp0 rw"
  else
    TOEGANG="PrivateDevices=yes"
  fi
  cat > /etc/systemd/system/wise-printer.service <<EOF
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
$TOEGANG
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
  sudo -u wise WISE_CONF=/etc/wise/printstation.conf python3 /opt/wise/wise_printer.py test \
    || echo "   ⚠️  Testbon mislukt. Staat de printer aan, zit de kabel goed (of klopt het IP-adres)?"
fi

if [ "$CEC" = "ja" ]; then
  echo "→ Tv aan/uit via HDMI-CEC (werkdagen 06:00 aan, 19:00 uit)…"
  cat > /etc/cron.d/wise-tv <<'EOF'
# WISE: tv aan/uit via HDMI-CEC (werkdagen)
0 6 * * 1-5 root cec-ctl -d /dev/cec0 --playback >/dev/null 2>&1; cec-ctl -d /dev/cec0 --to 0 --image-view-on >/dev/null 2>&1
0 19 * * 1-5 root cec-ctl -d /dev/cec0 --to 0 --standby >/dev/null 2>&1
EOF
fi

echo "→ Elke nacht om 03:30 herstarten (alles fris)…"
echo "30 3 * * * root /sbin/shutdown -r now" > /etc/cron.d/wise-herstart

echo
echo "✅ Klaar. Het kastje herstart nu en toont daarna vanzelf het scherm."
[ -n "$PSLEUTEL" ] && echo "   Printer nakijken: systemctl status wise-printer   |   wat hij doet: journalctl -u wise-printer -f"
sleep 5
reboot
