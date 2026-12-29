@echo off
rem Double-clic : ouvre la page de gestion du site. Fermer la fenetre noire arrete le programme.
cd /d "%~dp0"
start "" http://127.0.0.1:8095
node admin.js 8095
pause
