// The "Clear everything" button on the Privacy page. These are all the names the app saves under.
const SAVED = ['pdg-v2', 'pdg-exp', 'pdg-map']; // courses and GPA, experiences, map settings
document.getElementById('clearAll').addEventListener('click', () => {
  if (!confirm('Clear your courses, grades, GPA and experiences from this browser?')) return;
  const msg = document.getElementById('clearMsg');
  try {
    for (const name of SAVED) localStorage.removeItem(name);
    msg.textContent = 'Done. Everything saved in this browser is cleared. If the guide is open in another tab, close that tab too.';
  } catch (e) {
    msg.textContent = 'Your browser blocked this. Clear this site\u2019s data in your browser settings instead.';
  }
});
