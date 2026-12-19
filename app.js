
const slidesInput = document.getElementById('slides');
const mascotInput = document.getElementById('mascot');
const scaleInput = document.getElementById('scale');
const positionInput = document.getElementById('position');

const applyBtn = document.getElementById('apply');
const downloadBtn = document.getElementById('download');
const readTextBtn = document.getElementById('readText');

const gallery = document.getElementById('gallery');
const statusEl = document.getElementById('status');
const countEl = document.getElementById('count');
const extractedText = document.getElementById('extractedText');

let slides = [];
let mascot = null;
let rendered = [];
let reading = false;

function loadImage(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();

    img.onload = () => resolve({ img, url });
    img.onerror = reject;

    img.src = url;
  });
}

function updateButtons() {
  applyBtn.disabled = !(slides.length && mascot);
  downloadBtn.disabled = !rendered.length;
  readTextBtn.disabled = !slides.length || reading;
}

slidesInput.addEventListener('change', async (e) => {
  slides = [];
  rendered = [];
  gallery.innerHTML = '';
  extractedText.value = '';

  const files = [...e.target.files].sort((a, b) =>
    a.name.localeCompare(b.name, undefined, { numeric: true })
  );

  for (const file of files) {
    try {
      const loaded = await loadImage(file);
      slides.push({ file, ...loaded });
    } catch (error) {
      console.error('Immagine non caricata:', error);
    }
  }

  countEl.textContent = `${slides.length} immagini`;

  gallery.innerHTML = slides.length
    ? ''
    : '<div class="empty">Nessuna immagine valida selezionata.</div>';

  statusEl.textContent =
    `Caricate ${slides.length} slide. Ora puoi leggere il testo.`;

  updateButtons();
});

mascotInput.addEventListener('change', async (e) => {
  mascot = null;

  if (e.target.files[0]) {
    const loaded = await loadImage(e.target.files[0]);
    mascot = loaded.img;
    statusEl.textContent = 'Mascotte caricata correttamente!';
  }

  updateButtons();
});

function drawSlide(slide) {
  const img = slide.img;
  const canvas = document.createElement('canvas');

  canvas.width = img.naturalWidth;
  canvas.height = img.naturalHeight;

  const ctx = canvas.getContext('2d');
  ctx.drawImage(img, 0, 0);

  const fraction = Number(scaleInput.value) / 100;
  const w = canvas.width * fraction;
  const h = w * (mascot.naturalHeight / mascot.naturalWidth);

  const margin = canvas.width * 0.035;

  let x = margin;
  let y = canvas.height - h - margin;

  const pos = positionInput.value;

  if (pos.endsWith('r')) {
    x = canvas.width - w - margin;
  }

  if (pos.startsWith('t')) {
    y = margin;
  }

  ctx.drawImage(mascot, x, y, w, h);

  return canvas;
}

// RICONOSCIMENTO TESTO OCR

readTextBtn.addEventListener('click', async () => {
  if (!slides.length || reading) return;

  if (!window.Tesseract) {
    statusEl.textContent =
      'Motore OCR non disponibile. Controlla la connessione e ricarica il sito.';
    return;
  }

  reading = true;
  extractedText.value = '';
  updateButtons();

  try {
    for (let i = 0; i < slides.length; i++) {
      statusEl.textContent =
        `Lettura slide ${i + 1} di ${slides.length}...`;

      const result = await Tesseract.recognize(
        slides[i].file,
        'ita+eng',
        {
          logger: (message) => {
            if (message.status === 'recognizing text') {
              const percent = Math.round(message.progress * 100);
              statusEl.textContent =
                `Lettura slide ${i + 1}: ${percent}%`;
            }
          }
        }
      );

      extractedText.value +=
        `SLIDE ${i + 1}\n${result.data.text.trim()}\n\n`;
    }

    statusEl.textContent =
      'Lettura completata! Controlla il testo riconosciuto.';
  } catch (error) {
    console.error(error);
    statusEl.textContent =
      'Errore durante la lettura. Riprova con una connessione internet stabile.';
  } finally {
    reading = false;
    updateButtons();
  }
});

// INSERIMENTO MASCOTTE

applyBtn.addEventListener('click', () => {
  if (!slides.length || !mascot) return;

  rendered = slides.map((slide, i) => ({
    name: `slide-${String(i + 1).padStart(2, '0')}.png`,
    canvas: drawSlide(slide)
  }));

  gallery.innerHTML = '';

  rendered.forEach((item, i) => {
    const tile = document.createElement('div');
    tile.className = 'tile';

    tile.appendChild(item.canvas);

    const label = document.createElement('small');
    label.textContent = `Slide ${i + 1}`;

    tile.appendChild(label);
    gallery.appendChild(tile);
  });

  statusEl.textContent =
    `Pronto: ${rendered.length} slide elaborate. Controlla le immagini prima di scaricarle.`;

  updateButtons();
});

// DOWNLOAD ZIP

downloadBtn.addEventListener('click', async () => {
  if (!window.JSZip) {
    statusEl.textContent =
      'Libreria ZIP non disponibile. Controlla la connessione.';
    return;
  }

  if (!rendered.length) return;

  try {
    const zip = new JSZip();

    for (const item of rendered) {
      const blob = await new Promise(resolve =>
        item.canvas.toBlob(resolve, 'image/png')
      );

      zip.file(item.name, blob);
    }

    zip.file(
      'LEGGIMI.txt',
      'Slide esportate da 99 Storie Translator. Controlla ogni immagine prima di pubblicarla.\n'
    );

    const blob = await zip.generateAsync({ type: 'blob' });

    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');

    a.href = url;
    a.download = '99-storie-slide.zip';
    a.click();

    setTimeout(() => URL.revokeObjectURL(url), 1000);

    statusEl.textContent = 'Download ZIP completato!';
  } catch (error) {
    console.error(error);
    statusEl.textContent = 'Errore durante la creazione dello ZIP.';
  }
});

scaleInput.addEventListener('input', () => {
  if (rendered.length) {
    statusEl.textContent =
      'Dimensione modificata. Premi Applica la mascotte per aggiornare.';
  }
});

positionInput.addEventListener('change', () => {
  if (rendered.length) {
    statusEl.textContent =
      'Posizione modificata. Premi Applica la mascotte per aggiornare.';
  }
});

updateButtons();
