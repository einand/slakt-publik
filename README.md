# Släkt-publik

Offentlig historisk utgåva av släktträdet Andersson och Tomson.

Webbplatsen byggs med Hugo. Personakterna ligger i `content/personer/` som Markdown. Trädet läser `data/tree.json` och varje klickbar person länkar till sin akt. Obekräftade uppgifter är fortsatt markerade som sådana.

## Underhåll

1. Uppdatera de offentliga Markdown-filerna eller träddata.
2. Kör `hugo --minify` på Debian. Det skapar webbplatsen under `docs/`.
3. Lägg till den tomma filen `docs/.nojekyll` och publicera ändringarna till `main`.

GitHub Pages läser `main:/docs`. Det privata släktarkivet och privata originalbilder finns inte i detta repo. Levande personer kan omnämnas i de historiska akterna, men deras egna akter och privata personuppgifter publiceras inte.
