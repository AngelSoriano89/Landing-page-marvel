const state = { characters: [], filtered: [], search: '' };
const grid = document.querySelector('#character-grid');
const status = document.querySelector('#status');
const count = document.querySelector('#results-count');
const input = document.querySelector('#search-input');
const reset = document.querySelector('#reset-search');
const dialog = document.querySelector('#character-dialog');
const dialogContent = document.querySelector('#dialog-content');

const escapeHTML = (value = '') => String(value).replace(/[&<>'"]/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[char]));
const imageFor = character => character.thumbnail && !character.thumbnail.path.includes('image_not_available') ? `${character.thumbnail.path}.${character.thumbnail.extension}` : '';
const validItems = items => Array.isArray(items) ? items.filter(Boolean) : [];

function setStatus(message, type = 'loading') {
  status.className = `status ${type}`;
  status.innerHTML = type === 'loading' ? `<span class="loader"></span>${message}` : `<strong>${type === 'error' ? 'No pudimos abrir el archivo.' : 'No encontramos coincidencias.'}</strong><span>${message}</span>${type === 'error' ? '<button id="retry" class="text-button" type="button">Reintentar</button>' : ''}`;
  status.hidden = false;
}
function render() {
  const query = state.search.trim().toLowerCase();
  state.filtered = state.characters.filter(c => !query || `${c.name} ${c.description}`.toLowerCase().includes(query));
  count.textContent = `${state.filtered.length} ${state.filtered.length === 1 ? 'personaje' : 'personajes'}`;
  reset.hidden = !query;
  status.hidden = state.filtered.length > 0;
  grid.innerHTML = state.filtered.map((character, index) => {
    const image = imageFor(character);
    return `<li><button class="character-card" type="button" data-index="${index}" aria-label="Ver detalles de ${escapeHTML(character.name)}">${image ? `<img src="${escapeHTML(image)}" alt="" loading="lazy">` : '<div class="image-fallback" aria-hidden="true">M</div>'}<span class="card-shade"></span><span class="card-number">${String(index + 1).padStart(2, '0')}</span><span class="card-info"><span class="card-kicker">Personaje</span><strong>${escapeHTML(character.name)}</strong><span class="card-action">Ver expediente <i aria-hidden="true">→</i></span></span></button></li>`;
  }).join('');
  if (!state.filtered.length && state.characters.length) setStatus('Prueba con otro nombre o término.', 'empty');
}
function listMarkup(title, items) { const entries = validItems(items).slice(0, 4); return entries.length ? `<section class="detail-list"><h3>${title}</h3><p>${entries.map(escapeHTML).join(' · ')}</p></section>` : ''; }
function openDetails(character) {
  const image = imageFor(character);
  dialogContent.innerHTML = `<div class="detail-image">${image ? `<img src="${escapeHTML(image)}" alt="Ilustración de ${escapeHTML(character.name)}">` : '<div class="image-fallback">M</div>'}</div><div class="detail-copy"><p class="eyebrow"><span></span> Expediente de personaje</p><h2 id="dialog-title">${escapeHTML(character.name)}</h2><p class="detail-description">${escapeHTML(character.description?.trim() || 'Este personaje no dispone de una descripción en el archivo.')}</p><div class="detail-columns">${listMarkup('Cómics', character.comics)}${listMarkup('Series', character.series)}${listMarkup('Eventos', character.events)}</div></div>`;
  dialog.showModal();
}
async function loadCharacters() {
  setStatus('Consultando el archivo...');
  try { const response = await fetch('/api/marvel'); if (!response.ok) throw new Error('Request failed'); state.characters = await response.json(); render(); } catch (error) { setStatus('Comprueba la conexión e inténtalo de nuevo.', 'error'); }
}
let searchTimer;
input.addEventListener('input', () => { clearTimeout(searchTimer); searchTimer = setTimeout(() => { state.search = input.value; render(); }, 180); });
reset.addEventListener('click', () => { input.value = ''; state.search = ''; render(); input.focus(); });
grid.addEventListener('click', event => { const button = event.target.closest('[data-index]'); if (button) openDetails(state.filtered[Number(button.dataset.index)]); });
status.addEventListener('click', event => { if (event.target.id === 'retry') loadCharacters(); });
document.querySelector('#close-dialog').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
document.addEventListener('keydown', event => { if (event.key === '/' && document.activeElement !== input) { event.preventDefault(); input.focus(); } });
loadCharacters();
