/* FilterController - owns the "what is the visitor looking at" state.
   It is the only object that knows the current query and tag; it asks the
   Portfolio for a filtered list and hands the result to the list view.
   The list view does not know about search, and the Portfolio does not know
   that a screen exists at all. */
class FilterController {
  #portfolio;
  #input;
  #chipRoot;
  #countEl;
  #onChange;
  #state = { query: '', tag: '' };

  constructor({ portfolio, input, chipRoot, countEl, onChange }) {
    this.#portfolio = portfolio;
    this.#input = input;
    this.#chipRoot = chipRoot;
    this.#countEl = countEl;
    this.#onChange = onChange;
  }

  get state() { return { ...this.#state }; }

  start() {
    this.#input.addEventListener('input', () => this.setQuery(this.#input.value));
    this.renderChips();
    this.emit();
    return this;
  }

  setQuery(query) {
    this.#state.query = String(query ?? '');
    this.renderChips();
    this.emit();
  }

  setTag(tag) {
    const next = String(tag ?? '').trim();
    const current = this.#state.tag.toLowerCase();
    this.#state.tag = current === next.toLowerCase() ? '' : next;
    this.renderChips();
    this.emit();
  }

  clear() {
    this.#state = { query: '', tag: '' };
    this.#input.value = '';
    this.renderChips();
    this.emit();
  }

  /* Chips are rebuilt from the tag index, so a new record brings its own
     filter button with it automatically. */
  renderChips() {
    this.#chipRoot.replaceChildren();
    const makeChip = (label, value, count) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'chip';
      button.dataset.tag = value;
      const active = this.#state.tag.toLowerCase() === value.toLowerCase();
      if (active) button.classList.add('is-active');
      button.setAttribute('aria-pressed', String(active));
      button.textContent = count === null ? label : `${label} · ${count}`;
      button.addEventListener('click', () => this.setTag(value));
      return button;
    };

    this.#chipRoot.appendChild(makeChip('전체', '', null));
    for (const item of this.#portfolio.tagIndex()) {
      this.#chipRoot.appendChild(makeChip(item.tag, item.tag, item.count));
    }
  }

  emit() {
    const results = this.#portfolio.filter(this.#state);
    if (this.#countEl) {
      const total = this.#portfolio.size;
      this.#countEl.textContent = `${total}개 중 ${results.length}개 표시`;
    }
    this.#onChange(results, this.state);
  }
}

if (typeof module !== 'undefined' && module.exports) module.exports = { FilterController };
