/* Portfolio - the collection object.
   It is the only place that knows "which records exist". Adding a record
   validates it and checks id uniqueness, filtering never touches the stored
   list (it returns a new array), and every change is announced to subscribers
   so the views can redraw themselves without knowing each other.
   Responsibilities are therefore split: Entry = one record's data and rules,
   Portfolio = the set of records and its invariants, views = HTML only. */
class Portfolio {
  #entries = [];
  #listeners = new Set();

  constructor(entries = []) {
    entries.forEach((entry) => this.add(entry, { silent: true }));
  }

  get size() { return this.#entries.length; }

  all() { return [...this.#entries]; }

  get(id) {
    const key = String(id ?? '').toLowerCase();
    return this.#entries.find((entry) => entry.id === key) ?? null;
  }

  add(entry, { silent = false } = {}) {
    if (!(entry instanceof Entry)) {
      throw new ValidationError('entry', 'entry-type', 'Entry 객체만 추가할 수 있습니다.');
    }
    if (this.get(entry.id)) {
      throw new ValidationError('id', 'id-duplicated', `id "${entry.id}"가 이미 있습니다.`);
    }
    this.#entries.push(entry);
    if (!silent) this.#notify({ type: 'added', entry });
    return entry;
  }

  remove(id) {
    const index = this.#entries.findIndex((entry) => entry.id === String(id).toLowerCase());
    if (index === -1) return false;
    const [removed] = this.#entries.splice(index, 1);
    this.#notify({ type: 'removed', entry: removed });
    return true;
  }

  /* Pure query: the stored list and the entries are left untouched. */
  filter({ query = '', tag = '' } = {}) {
    const wantedTag = String(tag ?? '').trim().toLowerCase();
    return this.#entries.filter((entry) => {
      const tagOk = wantedTag.length === 0 || entry.hasTag(wantedTag);
      return tagOk && entry.matches(query);
    });
  }

  /* 2026 -> newest first, then by kind so the list stays predictable. */
  sortByYearDesc(entries = this.#entries) {
    return [...entries].sort((a, b) => {
      if (b.year !== a.year) return b.year - a.year;
      const orderA = typeof a.kindOrder === 'function' ? a.kindOrder() : 99;
      const orderB = typeof b.kindOrder === 'function' ? b.kindOrder() : 99;
      return orderA - orderB;
    });
  }

  /* Distinct tags with their usage count, most used first. */
  tagIndex() {
    const counts = new Map();
    for (const entry of this.#entries) {
      for (const tag of entry.tags) {
        const key = tag.toLowerCase();
        const found = counts.get(key);
        counts.set(key, { tag: found ? found.tag : tag, count: (found ? found.count : 0) + 1 });
      }
    }
    return [...counts.values()].sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag));
  }

  subscribe(listener) {
    this.#listeners.add(listener);
    return () => this.#listeners.delete(listener);
  }

  #notify(event) {
    for (const listener of this.#listeners) listener(event, this);
  }
}

if (typeof module !== 'undefined' && module.exports) module.exports = { Portfolio };
if (typeof module !== 'undefined' && module.exports) globalThis.Portfolio = Portfolio;
