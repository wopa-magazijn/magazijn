#!/bin/bash
# WISE-kastje: elke nacht 03:20 de printerdienst en de vaste bestanden bijwerken vanaf GitHub Pages (17/12).
# Veilig: alleen via https, een nieuw printerscript wordt eerst gecontroleerd (python3 -m py_compile),
# en enkel bij een echte wijziging vervangen + de printerdienst herstart. Mislukt iets, dan blijft de oude versie staan.
# De sleutel (/etc/wise) en de tv-instellingen worden nooit aangeraakt.
BASIS="https://wopa-magazijn.github.io/magazijn"
T=$(mktemp -d) || exit 0
trap 'rm -rf "$T"' EXIT
log() { logger -t wise-update "$*"; }

zet() {  # zet <bron-url> <doel> <modus>; geeft 0 als het bestand veranderde
  curl -fsSL --max-time 60 "$1" -o "$T/nieuw" || { log "download mislukt: $1"; return 1; }
  [ -s "$T/nieuw" ] || return 1
  if [ -f "$2" ] && cmp -s "$T/nieuw" "$2"; then return 1; fi
  install -m "$3" "$T/nieuw" "$2" && log "bijgewerkt: $2" && return 0
  return 1
}

# 1. printerdienst (alleen op een kastje met printer)
if [ -f /opt/wise/wise_printer.py ]; then
  if curl -fsSL --max-time 60 "$BASIS/kastje/wise_printer.py" -o "$T/wise_printer.py" && python3 -m py_compile "$T/wise_printer.py" 2>/dev/null; then
    if ! cmp -s "$T/wise_printer.py" /opt/wise/wise_printer.py; then
      install -m 755 "$T/wise_printer.py" /opt/wise/wise_printer.py && log "printerscript bijgewerkt" && systemctl restart wise-printer
    fi
  else
    log "printerscript niet bijgewerkt (download of controle mislukt) - oude versie blijft"
  fi
  zet "$BASIS/wopa-logo-zw.png" /opt/wise/wopa-logo-zw.png 644 && systemctl restart wise-printer
fi

# 2. opkuisscript bij het opstarten
[ -f /opt/wise/herstel.sh ] && zet "$BASIS/kastje/herstel.sh" /opt/wise/herstel.sh 755

# 3. dit script zelf (pas volgende nacht actief)
if curl -fsSL --max-time 60 "$BASIS/kastje/update.sh" -o "$T/update.sh" && bash -n "$T/update.sh" 2>/dev/null; then
  cmp -s "$T/update.sh" /opt/wise/update.sh || install -m 755 "$T/update.sh" /opt/wise/update.sh
fi
exit 0
