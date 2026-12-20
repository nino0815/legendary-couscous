# Nino Football — Arena Cloud Test

EIGENSTÄNDIGE Testversion des ursprünglichen 60-Sekunden-1-gegen-1-Spiels.
Die Originaldatei im Repository-Stamm bleibt unverändert. Eigener Branch `cloud-webgpu-test`.
Three.js r180 mit WebGPURenderer (WebGPU → WebGL 2), zusätzlich 2D-Notmodus.
Leichtgewichtige prozedurale Arena und animierte Spieler; keine externen Assets.

## Codex Cloud
1. In https://chatgpt.com/codex/settings/environments eine Umgebung für `nino0815/legendary-couscous` erstellen.
2. Den Branch `cloud-webgpu-test` für Entwicklungsaufgaben auswählen.
3. Setup-Skript:
   ```sh
   cd cloud-football
   npm ci --no-audit --no-fund
   ```
4. Wartungsskript (optional): dasselbe. Keine Secrets oder kostenpflichtigen Dienste.
5. Aufgabe starten: „Arbeite ausschließlich in cloud-football. Führe npm test und npm run build aus. Erstelle keine Änderungen an main.“
   Cloud-Umgebung kann CPU-Tests und Builds erledigen, ersetzt aber keinen GPU-Cloud-PC.

## Start und Test
```sh
cd cloud-football
npm ci
npm test
npm run build
npm run dev
```
Vite zeigt die URL. Für Build-Vorschau: `npm run preview`.
`?renderer=webgl` erzwingt WebGL 2, `?renderer=2d` den 2D-Notmodus.
WebGPU benötigt sicheren Kontext (HTTPS oder localhost) und einen kompatiblen Browser.
Das Spiel selbst wird im Browser auf dessen GPU gerendert. Cloud-Builds vermeiden lokale Entwicklungsrechenlast, nicht die lokale Spielgrafik.

## Bedienung und Mobilgeräte
Touch: Joystick/Schuss; Xbox-kompatible Standard-Gamepads: linker Stick/A; Tastatur: WASD/Pfeile/Leertaste.
Responsive Quer-/Hochformat-Ansicht, Safe Area, fixe Spielfeldmaße ohne Neustart bei Größenwechsel, adaptive reduzierte Pixeldichte im Automodus.
AUTO/SPAREN/HOCH umschaltbar. Bei verdeckter Seite pausiert die Simulation.
Noch erforderlich: reale Geräteprüfung auf dem iPhone Duo (WebGPU, WebGL, Touch, Xbox-Controller, Thermik und FPS).

## Hosting ohne zusätzliche Abos
`dist/` ist statisch und kann auf einem bereits verfügbaren HTTPS-Host bereitgestellt werden.
Der Build ist für relative Pfade konfiguriert. Keine automatische Veröffentlichung und keine kostenpflichtige Infrastruktur.
