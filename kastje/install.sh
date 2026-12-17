#!/bin/bash
# WISE – installatie van een kastje achter een tv in het magazijn (ODROID-C5 met DietPi v10.9 of nieuwer; een N2+ werkt ook) – 3/12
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
# Opstartscherm: WISE-logo tijdens het opstarten (kastje/bootscherm.png), daarna meteen het tv-scherm.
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

URL=""; PSLEUTEL=""
if [ "$ROL" = "wise" ]; then
  read -r -p "Link van het tv-scherm (WISE → Beheer → 📺 Toestellen → Scherm toevoegen): " TVLINK
  TVCODE="${TVLINK##*#c=}"; [ ${#TVCODE} -ge 24 ] || { echo "Dat lijkt geen geldige schermlink."; exit 1; }
  URL="$BASIS/tv.html#c=$TVCODE"
  read -r -p "Printstation-link (WISE → Beheer → Instellingen → printstation, leeg = nog geen printer): " PSLINK
  PSLEUTEL="${PSLINK##*#k=}"
  # de printer zelf (USB/netwerk, IP, breedte, logo, mes, tekenset) stel je in WISE in: Beheer → 🖨️ Bonprinter
else
  read -r -p "Webadres van het monitoringscherm (magazijnversie): " URL
  [ -n "$URL" ] || { echo "Een webadres is nodig."; exit 1; }
fi
read -r -p "Tv op werkdagen om 05:45 aan en elke dag om 18:00 uit via HDMI-CEC? (ja/nee) [ja]: " CEC; CEC="${CEC:-ja}"

echo; echo "→ Naam en tijdzone…"
hostnamectl set-hostname "$NAAM" 2>/dev/null || echo "$NAAM" > /etc/hostname
find / -xdev -path '*chromium*' -name 'Singleton*' -exec rm -f {} + 2>/dev/null || true   # na een naamswijziging start Chromium anders niet
# tijdzone Brussel (ook zonder systemd-timedated)
ln -sf /usr/share/zoneinfo/Europe/Brussels /etc/localtime; echo Europe/Brussels > /etc/timezone
timedatectl set-timezone Europe/Brussels 2>/dev/null || true

echo "→ Systeem bijwerken en pakketten installeren (kan 10 minuten duren)…"
apt-get update -qq
DEBIAN_FRONTEND=noninteractive apt-get -y -qq upgrade >/dev/null
DEBIAN_FRONTEND=noninteractive apt-get install -y -qq ufw unattended-upgrades v4l-utils curl python3-pil python3-serial fonts-noto-color-emoji fonts-noto-core >/dev/null   # emoji-lettertype: anders vierkantjes op de tv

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
if [ "$ROL" = "wise" ]; then
  echo "→ Geluid via HDMI (belletjes op de tv)…"
  G_INTERACTIVE=0 /boot/dietpi/dietpi-software install 5 >/dev/null 2>&1 || true   # 5 = ALSA
fi
# extra opties: geen foutmeldingen, geen vertalen-balk, geluid mag (bel bij een nieuwe bestelling)
mkdir -p /etc/chromium.d
mkdir -p /etc/chromium/policies/managed
echo '{"TranslateEnabled": false, "DefaultBrowserSettingEnabled": false}' > /etc/chromium/policies/managed/wise.json   # nooit een vertaalbalk
cat > /etc/chromium.d/wise <<'EOF'
export CHROMIUM_FLAGS="$CHROMIUM_FLAGS --default-background-color=0b1033ff --noerrdialogs --disable-infobars --disable-translate --no-first-run --disable-session-crashed-bubble --check-for-update-interval=31536000 --autoplay-policy=no-user-gesture-required --overscroll-history-navigation=0 --lang=nl --disable-features=Translate,TranslateUI --password-store=basic"
EOF

if [ -n "$PSLEUTEL" ]; then
  echo "→ Printerdienst installeren…"
  id wise >/dev/null 2>&1 || useradd --system --no-create-home --shell /usr/sbin/nologin wise
  usermod -aG lp wise; usermod -aG dialout wise   # dialout = signaallamp (USB-toren)
  mkdir -p /opt/wise /etc/wise
  curl -fsSL "$BASIS/kastje/wise_printer.py" -o /opt/wise/wise_printer.py
  curl -fsSL "$BASIS/wopa-logo-zw.png" -o /opt/wise/wopa-logo-zw.png
  chmod 755 /opt/wise/wise_printer.py
  umask 077
  cat > /etc/wise/printstation.conf <<EOF
# WISE printstation – niet delen. Nieuwe sleutel? WISE → Beheer → printstation, en hier vervangen.
# De printer zelf stel je in WISE in: Beheer → Bonprinter.
sleutel=$PSLEUTEL
usb_pad=/dev/usb/lp0
interval=3
EOF
  umask 022
  chown root:wise /etc/wise/printstation.conf; chmod 640 /etc/wise/printstation.conf
  echo usblp > /etc/modules-load.d/usblp.conf; modprobe usblp 2>/dev/null || true
  TOEGANG="SupplementaryGroups=lp dialout
DevicePolicy=closed
DeviceAllow=char-usb rw
DeviceAllow=/dev/usb/lp0 rw
DeviceAllow=char-ttyUSB rw
DeviceAllow=char-ttyACM rw"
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
  echo "   Printer instellen en testen: WISE → Beheer → 🖨️ Bonprinter → 🧪 Testbon."
fi

echo "→ Opstartscherm WISE: uiltje licht op, laadbolletjes en een korte jingle (niet tussen 22 en 6 uur)…"
mkdir -p /opt/wise
curl -fsSL "$BASIS/kastje/bootscherm.png" -o /opt/wise/bootscherm.png
curl -fsSL "$BASIS/kastje/bootscherm_achter.png" -o /opt/wise/bootscherm_achter.png
curl -fsSL "$BASIS/kastje/bootscherm_uil.png" -o /opt/wise/bootscherm_uil.png
curl -fsSL "$BASIS/kastje/bootgeluid.wav" -o /opt/wise/bootgeluid.wav
DEBIAN_FRONTEND=noninteractive apt-get install -y -qq alsa-utils >/dev/null 2>&1 || true   # aplay voor het opstartgeluid
curl -fsSL "$BASIS/kastje/geluid_mengen.sh" -o /opt/wise/geluid_mengen.sh && bash /opt/wise/geluid_mengen.sh >/dev/null || true   # 7/12: radio + belletje tegelijk (dmix)
curl -fsSL "$BASIS/kastje/wise_bootscherm.py" -o /opt/wise/wise_bootscherm.py
chmod 755 /opt/wise/wise_bootscherm.py
cat > /etc/systemd/system/wise-bootscherm.service <<'EOF'
[Unit]
Description=WISE opstartscherm
DefaultDependencies=no
After=local-fs.target systemd-udevd.service

[Service]
Type=simple
ExecStart=/usr/bin/python3 /opt/wise/wise_bootscherm.py

[Install]
WantedBy=sysinit.target
EOF
systemctl daemon-reload; systemctl enable wise-bootscherm >/dev/null 2>&1 || true
curl -fsSL "$BASIS/kastje/herstel.sh" -o /opt/wise/herstel.sh && bash /opt/wise/herstel.sh >/dev/null 2>&1 || true   # 7/12: Chromium-slotbestanden opkuisen bij elke opstart
# stille opstart: geen kernelberichten, geen pinguïns, geen knipperende cursor
STIL="quiet loglevel=0 vt.global_cursor_default=0 logo.nologo consoleblank=0"
if [ -f /boot/dietpiEnv.txt ]; then
  if grep -q '^extraargs=' /boot/dietpiEnv.txt; then
    grep -q 'vt.global_cursor_default=0' /boot/dietpiEnv.txt || sed -i "s|^extraargs=\(.*\)|extraargs=\1 $STIL|" /boot/dietpiEnv.txt
  else echo "extraargs=$STIL" >> /boot/dietpiEnv.txt; fi
else
  echo "   (geen /boot/dietpiEnv.txt gevonden: opstarttekst blijft zichtbaar, het opstartscherm werkt wel)"
fi
touch /root/.hushlogin

if [ "$CEC" = "ja" ]; then
  echo "→ Tv aan/uit via HDMI-CEC (werkdagen 05:45 aan, elke dag 18:00 uit)…"
  cat > /etc/cron.d/wise-tv <<'EOF'
# WISE: tv aan/uit via HDMI-CEC (werkdagen)
45 5 * * 1-5 root cec-ctl -d /dev/cec0 --playback >/dev/null 2>&1; cec-ctl -d /dev/cec0 --to 0 --image-view-on >/dev/null 2>&1
0 18 * * * root cec-ctl -d /dev/cec0 --to 0 --standby >/dev/null 2>&1
EOF
fi

# 17/12: elke nacht 03:20 zichzelf bijwerken (printerscript, logo, opkuisscript) – zo hoeft niemand nog via SSH
curl -fsSL "$BASIS/kastje/update.sh" -o /opt/wise/update.sh && chmod 755 /opt/wise/update.sh
echo "20 3 * * * root bash /opt/wise/update.sh" > /etc/cron.d/wise-update

# 7/12: geen nachtelijke herstart meer – een zachte herstart gaf op de ODROID-C5 een zwart scherm (enkel stroom uit/aan hielp)
rm -f /etc/cron.d/wise-herstart

echo
echo "✅ Klaar. Het kastje herstart nu en toont daarna vanzelf het scherm."
[ -n "$PSLEUTEL" ] && echo "   Printer nakijken: systemctl status wise-printer   |   wat hij doet: journalctl -u wise-printer -f"
sleep 5
reboot
