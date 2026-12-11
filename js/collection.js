/**
 * THE CLASSIC VAULT — Collection Gallery & Dossier Modal Controller
 */
import { VAULT_CARS } from './cars-data.js';

const grid = document.getElementById('collection-grid');
const filterBtns = document.querySelectorAll('.filter-pill');
const searchInput = document.getElementById('car-search');
const countLabel = document.getElementById('collection-count');

const modal = document.getElementById('dossier-modal');
const modalClose = document.getElementById('dossier-close');

let activeFilter = 'all';
let searchTerm = '';

function matchesFilter(car) {
  if (activeFilter === '1950s' && car.era !== '1950s') return false;
  if (activeFilter === '1960s' && car.era !== '1960s') return false;
  if (activeFilter === 'prewar' && car.era !== 'Pre-War') return false;
  if (activeFilter === 'italian' && !car.origin.includes('Italy')) return false;
  if (activeFilter === 'british' && !car.origin.includes('England')) return false;

  if (searchTerm.trim()) {
    const q = searchTerm.toLowerCase();
    const hay = `${car.name} ${car.year} ${car.origin} ${car.category} ${car.coachbuilder} ${car.engine}`.toLowerCase();
    if (!hay.includes(q)) return false;
  }
  return true;
}

function openDossier(car) {
  if (!modal) return;
  document.getElementById('dossier-img').src = car.image;
  document.getElementById('dossier-img').alt = `${car.year} ${car.name}`;
  document.getElementById('dossier-eyebrow').textContent = `Lot ${String(car.id).padStart(2, '0')} · ${car.origin}`;
  document.getElementById('dossier-title').textContent = `${car.name} (${car.year})`;
  document.getElementById('dossier-note').textContent = car.curatorialNote;

  document.getElementById('d-engine').textContent = car.engine;
  document.getElementById('d-power').textContent = car.power;
  document.getElementById('d-coachbuilder').textContent = car.coachbuilder;
  document.getElementById('d-production').textContent = car.production;
  document.getElementById('d-speed').textContent = car.topSpeed;
  document.getElementById('d-valuation').textContent = car.valuation;

  const hlList = document.getElementById('dossier-highlights');
  hlList.innerHTML = car.highlights.map((h) => `<li>${h}</li>`).join('');

  const exploreLink = document.getElementById('dossier-explore-link');
  exploreLink.href = `./experience.html?car=${car.slug}`;

  modal.classList.add('is-open');
  modal.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
}

function closeDossier() {
  if (!modal) return;
  modal.classList.remove('is-open');
  modal.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
}

function renderCollection() {
  if (!grid) return;
  const filtered = VAULT_CARS.filter(matchesFilter);

  if (countLabel) {
    countLabel.textContent = `Showing ${filtered.length} of ${VAULT_CARS.length} Vault Icons`;
  }

  if (filtered.length === 0) {
    grid.innerHTML = `
      <div style="grid-column: 1 / -1; text-align:center; padding: 4rem 1rem; border: 1px solid var(--border-subtle); background: var(--bg-surface);">
        <p class="eyebrow" style="margin-bottom:0.75rem;">No Matching Chassis</p>
        <p style="color: var(--pewter);">Refine your era filter or search query to inspect the private collection.</p>
      </div>
    `;
    return;
  }

  grid.innerHTML = filtered
    .map(
      (car) => `
    <article class="car-card" data-slug="${car.slug}">
      <div class="car-card-media">
        <img src="${car.image}" alt="${car.year} ${car.name}" loading="lazy" />
        <span class="car-card-badge">VAULT NO. ${String(car.id).padStart(2, '0')}</span>
        <span class="car-card-origin">${car.origin}</span>
      </div>
      <div class="car-card-body">
        <div class="car-card-head">
          <h2 class="car-card-title">${car.name}</h2>
          <span class="car-card-year">${car.year}</span>
        </div>
        <div class="car-card-cat">${car.category}</div>
        <p class="car-card-desc">${car.shortDescription}</p>
        <div class="car-card-specs">
          <div class="spec-cell">
            <span class="k">Powertrain</span>
            <span class="v" title="${car.engine}">${car.engine}</span>
          </div>
          <div class="spec-cell">
            <span class="k">Output</span>
            <span class="v">${car.power}</span>
          </div>
          <div class="spec-cell">
            <span class="k">Rarity</span>
            <span class="v">${car.production}</span>
          </div>
        </div>
        <div class="car-card-actions">
          <a class="btn btn-gold btn-explore" href="./experience.html?car=${car.slug}">
            EXPLORE CAR
            <span aria-hidden="true">→</span>
          </a>
          <button type="button" class="btn-dossier" data-dossier="${car.slug}">
            Dossier
          </button>
        </div>
      </div>
    </article>
  `
    )
    .join('');

  grid.querySelectorAll('[data-dossier]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const car = VAULT_CARS.find((c) => c.slug === btn.dataset.dossier);
      if (car) openDossier(car);
    });
  });
}

filterBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    filterBtns.forEach((b) => b.classList.remove('is-active'));
    btn.classList.add('is-active');
    activeFilter = btn.dataset.filter || 'all';
    renderCollection();
  });
});

if (searchInput) {
  searchInput.addEventListener('input', (e) => {
    searchTerm = e.target.value;
    renderCollection();
  });
}

if (modalClose) {
  modalClose.addEventListener('click', closeDossier);
}

if (modal) {
  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeDossier();
  });
}

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeDossier();
});

renderCollection();
