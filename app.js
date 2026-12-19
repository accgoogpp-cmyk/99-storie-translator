const slidesInput=document.getElementById('slides');
const mascotInput=document.getElementById('mascot');
const scaleInput=document.getElementById('scale');
const positionInput=document.getElementById('position');
const applyBtn=document.getElementById('apply');
const downloadBtn=document.getElementById('download');
const gallery=document.getElementById('gallery');
const statusEl=document.getElementById('status');
const countEl=document.getElementById('count');
let slides=[], mascot=null, rendered=[];

function loadImage(file){return new Promise((resolve,reject)=>{const url=URL.createObjectURL(file);const img=new Image();img.onload=()=>resolve({img,url});img.onerror=reject;img.src=url;});}
function updateButtons(){applyBtn.disabled=!(slides.length&&mascot);downloadBtn.disabled=!rendered.length;}
slidesInput.addEventListener('change',async e=>{
  slides=[];rendered=[];gallery.innerHTML='';
  for(const file of [...e.target.files].sort((a,b)=>a.name.localeCompare(b.name,undefined,{numeric:true}))){
    try{const loaded=await loadImage(file);slides.push({file,...loaded});}catch{}
  }
  countEl.textContent=`${slides.length} immagini`;
  gallery.innerHTML=slides.length?'':'<div class="empty">Nessuna immagine valida selezionata.</div>';
  statusEl.textContent=`Caricate ${slides.length} slide. Ora carica la mascotte.`;
  updateButtons();
});
mascotInput.addEventListener('change',async e=>{
  mascot=null;
  if(e.target.files[0]){const loaded=await loadImage(e.target.files[0]);mascot=loaded.img;statusEl.textContent='Mascotte caricata. Puoi applicarla alle slide.';}
  updateButtons();
});
function drawSlide(slide){
  const img=slide.img, canvas=document.createElement('canvas');
  canvas.width=img.naturalWidth;canvas.height=img.naturalHeight;
  const ctx=canvas.getContext('2d');ctx.drawImage(img,0,0);
  const fraction=Number(scaleInput.value)/100;
  const w=canvas.width*fraction,h=w*(mascot.naturalHeight/mascot.naturalWidth);
  const margin=canvas.width*.035;
  let x=margin,y=canvas.height-h-margin;
  const pos=positionInput.value;
  if(pos.endsWith('r'))x=canvas.width-w-margin;
  if(pos.startsWith('t'))y=margin;
  // Mantiene la mascotte entro la slide; non può rilevare automaticamente il testo.
  ctx.drawImage(mascot,x,y,w,h);
  return canvas;
}
applyBtn.addEventListener('click',()=>{
  if(!slides.length||!mascot)return;
  rendered=slides.map((slide,i)=>({name:`slide-${String(i+1).padStart(2,'0')}.png`,canvas:drawSlide(slide)}));
  gallery.innerHTML='';
  rendered.forEach((item,i)=>{
    const tile=document.createElement('div');tile.className='tile';
    tile.appendChild(item.canvas);
    const label=document.createElement('small');label.textContent=`Slide ${i+1}`;tile.appendChild(label);gallery.appendChild(tile);
  });
  statusEl.textContent=`Pronto: ${rendered.length} slide elaborate. Controlla che la mascotte non copra testi prima di scaricare.`;
  updateButtons();
});
downloadBtn.addEventListener('click',async()=>{
  if(!window.JSZip){statusEl.textContent='Libreria ZIP non disponibile: controlla la connessione e ricarica la pagina.';return;}
  const zip=new JSZip();
  for(const item of rendered){
    const blob=await new Promise(resolve=>item.canvas.toBlob(resolve,'image/png'));
    zip.file(item.name,blob);
  }
  zip.file('LEGGIMI.txt','Slide esportate da 99 Storie Translator. Controlla ogni immagine prima di pubblicarla.\\n');
  const blob=await zip.generateAsync({type:'blob'});
  const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='99-storie-slide.zip';a.click();URL.revokeObjectURL(url);
});
scaleInput.addEventListener('input',()=>{if(rendered.length)statusEl.textContent='Hai cambiato la dimensione: premi “Applica a tutte le slide” per aggiornare l’anteprima.';});
positionInput.addEventListener('change',()=>{if(rendered.length)statusEl.textContent='Hai cambiato la posizione: premi “Applica a tutte le slide” per aggiornare l’anteprima.';});
const readTextBtn = document.getElementById('readText');
const extractedText = document.getElementById('extractedText');

slidesInput.addEventListener('change', () => {
  readTextBtn.disabled = slides.length === 0;
});

readTextBtn.addEventListener('click', async () => {
  if (!window.Tesseract || !slides.length) {
    statusEl.textContent = 'Motore OCR non disponibile. Controlla la connessione.';
    return;
  }

  readTextBtn.disabled = true;
  extractedText.value = '';

  try {
    for (let i = 0; i < slides.length; i++) {
      statusEl.textContent = `Lettura slide ${i + 1} di ${slides.length}...`;

      const result = await Tesseract.recognize(
        slides[i].file,
        'ita+eng'
      );

      extractedText.value +=
        `SLIDE ${i + 1}\n${result.data.text}\n\n`;
    }

    statusEl.textContent = 'Lettura completata!';
  } catch (error) {
    statusEl.textContent = 'Errore durante la lettura delle immagini.';
  } finally {
    readTextBtn.disabled = false;
  }
});
