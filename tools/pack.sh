#!/bin/bash
# Copies the app into repo/ with the installable-app extras. Run after any change, and raise V in repo/sw.js.
set -e; cd /mnt/project-files/board-games
cp -r style.css draw.js core.js games fonts tools repo/
sed 's#<!--head-->#<meta name="theme-color" content="\#1d43a8"><link rel="manifest" href="manifest.json"><link rel="icon" href="icon-192.png"><link rel="apple-touch-icon" href="icon-192.png">#; s#<script>boot()</script>#<script>boot();if("serviceWorker"in navigator)navigator.serviceWorker.register("sw.js")</script>#' index.html > repo/index.html
