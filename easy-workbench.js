(() => {
'use strict';
const modes = {
  "write": {
    "title": "Ξαναγράψε ένα μήνυμα χωρίς να αλλάξεις τα στοιχεία",
    "desc": "Για σημειώσεις που πρέπει να γίνουν ένα σαφές μήνυμα.",
    "before": "Meeting Παρασκευή 10:00, 30′, όποιος μπορεί.",
    "after": "Η συνάντηση θα γίνει την Παρασκευή στις 10:00 και θα διαρκέσει 30 λεπτά. Η συμμετοχή είναι προαιρετική.",
    "next": "Έλεγξε ότι κράτησε την ημέρα, την ώρα, τη διάρκεια και ότι η συμμετοχή είναι προαιρετική.",
    "prompt": "Μετέτρεψε τις παρακάτω σημειώσεις σε σύντομο, φυσικό μήνυμα στα ελληνικά, έτοιμο για αποστολή. Διατήρησε ακριβώς τις ημερομηνίες, τις ώρες και τους περιορισμούς. Μην προσθέσεις κανένα στοιχείο. Αν μια πληροφορία είναι αντιφατική, ρώτησέ με πριν γράψεις. Αλλιώς δώσε μόνο το τελικό μήνυμα."
  },
  "organize": {
    "title": "Κάνε τις σημειώσεις σου λίστα ενεργειών",
    "desc": "Για να ξεχωρίζεις τι πρέπει να γίνει, ποιος το ανέλαβε και τι μένει ανοιχτό.",
    "before": "Η Άννα στέλνει την προσφορά μέχρι Πέμπτη. Να ελεγχθεί η τιμή. Δεν έχουμε ημερομηνία έναρξης.",
    "after": "Ενέργεια: Αποστολή προσφοράς · Άννα · Πέμπτη.\nΕνέργεια: Έλεγχος τιμής · δεν ορίστηκε υπεύθυνος ή προθεσμία.\nΑνοιχτό: Ημερομηνία έναρξης.",
    "next": "Έλεγξε ότι δεν πρόσθεσε υπεύθυνο ή προθεσμία και ότι οι ανοιχτές αποφάσεις φαίνονται χωριστά.",
    "prompt": "Οργάνωσε τις σημειώσεις σε δύο ενότητες: «Ενέργειες» και «Ανοιχτές αποφάσεις». Για κάθε ενέργεια γράψε τι πρέπει να γίνει, υπεύθυνο και προθεσμία. Όπου κάτι λείπει, γράψε «δεν ορίστηκε». Μην επινοήσεις ονόματα, ημερομηνίες ή δεσμεύσεις. Δώσε σύντομη λίστα."
  },
  "check": {
    "title": "Έλεγξε ένα προσχέδιο απέναντι στην πηγή",
    "desc": "Για να βρεις τι άλλαξε ή λείπει πριν χρησιμοποιήσεις ένα κείμενο.",
    "before": "Πηγή: Παράδοση την Τρίτη, μόνο σε PDF.\nΠροσχέδιο: Θα παραδώσουμε την Τετάρτη σε PDF και Word.",
    "after": "Ημέρα: Τρίτη, όχι Τετάρτη.\nΑρχείο: μόνο PDF. Το Word προστέθηκε χωρίς βάση.",
    "next": "Διόρθωσε μόνο όσα τεκμηριώνονται στην πηγή. Μην αντιμετωπίσεις την απάντηση ως ανεξάρτητη επαλήθευση.",
    "prompt": "Σύγκρινε το προσχέδιο με την πηγή που ακολουθεί. Παράθεσε μόνο τις αντιφάσεις, τις παραλείψεις και τις προσθήκες που δεν στηρίζονται στην πηγή. Για κάθε σημείο δείξε την αντίστοιχη φράση της πηγής ή γράψε «δεν αναφέρεται». Μην εφεύρεις στοιχεία και μην ξαναγράψεις το προσχέδιο."
  }
};
const el = id => document.getElementById('easy-' + id);
const tabs = Array.from(el('tabs').querySelectorAll('[role=tab]'));
const input = el('input'), status = el('status'), fallback = el('copy-fallback');
const reference = el('reference');
const key = 'learning-center-easy-practice-v1';
const texts = Object.create(null);
let mode = 'write', done = new Set(), stored = true;
try {
  const values = JSON.parse(localStorage.getItem(key) || '[]');
  if (Array.isArray(values)) done = new Set(values.filter(v => Object.hasOwn(modes,v)));
} catch { stored = false; }
const legacyTarget = hash => {
  if (!hash || hash === '#easy-reference' || hash[0] !== '#') return null;
  try { const target = document.getElementById(decodeURIComponent(hash.slice(1))); return target && reference.contains(target) ? target : null; } catch { return null; }
};
function syncReference(){document.body.classList.toggle('easy-reference-open',reference.open);}
function openAnchor(){
  const target=legacyTarget(window.location.hash);
  if (!target && window.location.hash !== '#easy-reference') return false;
  reference.open=true;syncReference();
  if(target) requestAnimationFrame(() => target.scrollIntoView({block:'start'}));
  return true;
}
reference.open=false;
openAnchor();syncReference();
reference.addEventListener('toggle',syncReference);
window.addEventListener('hashchange',openAnchor);
document.addEventListener('click',event=>{
  const a=event.target.closest('a[href^="#"]');
  if(a && legacyTarget(a.getAttribute('href'))){reference.open=true;syncReference();}
},true);
function progress(){
  el('complete').setAttribute('aria-pressed',String(done.has(mode)));
  el('complete').textContent=done.has(mode)?'✓ Το δοκίμασα':'Το δοκίμασα';
  el('progress').textContent=done.size+' από 3 δοκιμές · '+(stored?'Πρόοδος σε αυτόν τον browser':'Η πρόοδος δεν αποθηκεύεται σε αυτόν τον browser');
}
function render(next) {
  mode=next;
  for(const tab of tabs){const selected=tab.dataset.mode===mode;tab.setAttribute('aria-selected',String(selected));tab.tabIndex=selected?0:-1;}
  el('panel').setAttribute('aria-labelledby','easy-tab-'+mode);
  el('task-title').textContent=modes[mode].title;el('task-description').textContent=modes[mode].desc;
  const brief = {
    write: ['Meeting Παρασκευή 10:00, 30′, όποιος μπορεί.', 'Συνάντηση Παρασκευή στις 10:00, για 30 λεπτά. Προαιρετική συμμετοχή.'],
    organize: ['Η Άννα στέλνει την προσφορά μέχρι Πέμπτη. Να ελεγχθεί η τιμή.', 'Προσφορά: Άννα, Πέμπτη. Έλεγχος τιμής: δεν ορίστηκε υπεύθυνος.'],
    check: ['Πηγή: Τρίτη, μόνο PDF. Προσχέδιο: Τετάρτη, PDF και Word.', 'Κράτα την Τρίτη και μόνο το PDF.']
  }[mode];
  el('before-brief').textContent=brief[0];el('after-brief').textContent=brief[1];
  el('before').textContent=modes[mode].before;el('after').textContent=modes[mode].after;
  el('next').textContent=modes[mode].next;
  input.placeholder=mode==='check'?'Πηγή: …\nΠροσχέδιο: …':'Επικόλλησε τις σημειώσεις σου ή βάλε το παράδειγμα.';
  input.value=texts[mode]||'';fallback.hidden=true;status.textContent='';progress();
}
input.addEventListener('input',()=>{texts[mode]=input.value;fallback.hidden=true;status.textContent='';});
tabs.forEach((tab,i)=>{
  tab.addEventListener('click',()=>render(tab.dataset.mode));
  tab.addEventListener('keydown',e=>{
    const i2=e.key==='Home'?0:e.key==='End'?tabs.length-1:e.key==='ArrowRight'||e.key==='ArrowDown'?(i+1)%tabs.length:e.key==='ArrowLeft'||e.key==='ArrowUp'?(i+tabs.length-1)%tabs.length:null;
    if(i2===null) return;e.preventDefault();render(tabs[i2].dataset.mode);tabs[i2].focus();
  });
});
el('example-fill').addEventListener('click',()=>{
  if(input.value.trim() && input.value.trim()!==modes[mode].before && !window.confirm('Να αντικατασταθεί το κείμενο στο πεδίο με το παράδειγμα;'))return;
  input.value=modes[mode].before;texts[mode]=input.value;fallback.hidden=true;status.textContent='Το παράδειγμα μπήκε στο πεδίο.';
});
el('copy').addEventListener('click',async ()=>{
  const value=input.value.trim();
  if(!value){status.textContent='Γράψε κάτι στο πεδίο ή πάτησε «Βάλε το παράδειγμα».';input.focus();return;}
  const selectedMode=mode;
  const packet=modes[mode].prompt+'\n\nΥλικό για την εργασία:\n'+value;
  try { await navigator.clipboard.writeText(packet); if(mode===selectedMode) status.textContent='Αντιγράφηκε. Άνοιξε το ChatGPT και επικόλλησε την οδηγία.'; }
  catch {
    if(mode!==selectedMode) return;
    el('output').value=packet;fallback.hidden=false;el('output').focus();el('output').select();
    status.textContent='Δεν έγινε αυτόματη αντιγραφή. Αντέγραψε το επιλεγμένο κείμενο χειροκίνητα.';
  }
});
el('complete').addEventListener('click',()=>{
  if(done.has(mode))done.delete(mode);else done.add(mode);
  try {localStorage.setItem(key,JSON.stringify([...done]));stored=true;}catch{stored=false;}
  progress();
  status.textContent=stored?'Ενημερώθηκε η πρόοδος.':'Η πρόοδος ισχύει μόνο μέχρι να κλείσεις ή να ανανεώσεις τη σελίδα.';
});
render('write');
})();
