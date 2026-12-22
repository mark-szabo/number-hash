const input = document.querySelector('#number');
const prefix = document.querySelector('#prefix');
const fullHash = document.querySelector('#hash');
const status = document.querySelector('#status');
const buttons = document.querySelectorAll('[data-copy]');
let revision = 0;

async function updateHash() {
  const request = ++revision;
  input.value = input.value.replace(/[^0-9]/g, '');
  prefix.textContent = fullHash.textContent = '—';
  status.textContent = '';
  buttons.forEach(button => { button.disabled = true; });
  if (!input.value) return;

  try {
    const bytes = new TextEncoder().encode(input.value);
    const digest = await crypto.subtle.digest('SHA-256', bytes);
    if (request !== revision) return;
    const hex = Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('');
    prefix.textContent = hex.slice(0, 6);
    fullHash.textContent = hex;
    buttons.forEach(button => { button.disabled = false; });
  } catch {
    if (request === revision) status.textContent = 'Hashing requires HTTPS or localhost.';
  }
}

input.addEventListener('input', updateHash);
buttons.forEach(button => {
  button.addEventListener('click', async () => {
    const request = revision;
    try {
      await navigator.clipboard.writeText(document.getElementById(button.dataset.copy).textContent);
      if (request === revision) status.textContent = 'Copied.';
    } catch {
      if (request === revision) status.textContent = 'Clipboard unavailable. Select the hash to copy it.';
    }
  });
});

updateHash();
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js').catch(console.error);
}
