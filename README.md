# 99 Storie Translator — prima versione

Questa è una prima base web statica.

## Cosa fa già
- Carica più immagini di un carosello.
- Carica l'immagine della mascotte.
- Applica la mascotte alle slide con dimensione e posizione regolabili.
- Mostra un'anteprima ed esporta le immagini PNG in uno ZIP.
- Elabora le immagini nel browser: non le invia a un server.

## Cosa NON fa ancora
- Non legge automaticamente i testi delle immagini.
- Non traduce automaticamente dall'inglese all'italiano.
- Non sposta la mascotte per evitare automaticamente le scritte: bisogna controllare l'anteprima e scegliere una posizione libera.

Queste funzioni richiedono un passaggio successivo con OCR e un servizio di traduzione/AI. Non inserire chiavi API in un sito pubblico.

## Pubblicazione su GitHub dal telefono
1. Apri il repository `99-storie-translator` su GitHub.
2. Tocca **Add file** → **Upload files**.
3. Estrai questo ZIP sul telefono (dall'app File/Archivio).
4. Carica `index.html`, `style.css`, `app.js` e `README.md` nella cartella principale del repository. Non caricare il file ZIP come unico elemento.
5. Seleziona **Commit changes**.

## Pubblicazione con GitHub Pages
Nel repository vai su **Settings** → **Pages**. In **Build and deployment**, scegli **Deploy from a branch**, branch `main`, cartella `/ (root)`, poi salva. Attendi la pubblicazione: GitHub mostrerà il link del sito nella stessa pagina.

## Mascotte
Quando usi il sito, seleziona il file immagine originale della mascotte dal telefono. Non è necessario inserirlo nel repository.
