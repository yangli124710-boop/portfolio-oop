/* RecordListView - turns Entry objects into the record list on screen.
   It receives objects, never HTML strings, and builds nodes with the DOM API,
   so a title that contains "<" can never break the page.
   It owns no data: it just draws whatever list it is handed. */
class RecordListView {
  constructor(root, { emptyMessage } = {}) {
    this.root = root;
    this.emptyMessage = emptyMessage || (() => '표시할 기록이 없습니다.');
  }

  render(entries, message) {
    this.root.replaceChildren();

    if (entries.length === 0) {
      this.root.appendChild(this.#emptyNode(message || this.emptyMessage()));
      return;
    }

    for (const entry of entries) {
      this.root.appendChild(this.#card(entry));
    }
  }

  #card(entry) {
    const article = document.createElement('article');
    article.className = 'rec';
    article.dataset.id = entry.id;

    const year = document.createElement('div');
    year.className = 'rec-year';
    year.textContent = String(entry.year);

    const body = document.createElement('div');

    const kind = document.createElement('span');
    kind.className = 'rec-kind';
    kind.textContent = entry.kindLabel();

    const title = document.createElement('h3');
    title.textContent = entry.title;

    const summary = document.createElement('p');
    summary.textContent = entry.summary;

    body.append(kind, title, summary);

    const tags = document.createElement('div');
    tags.className = 'rec-tags';
    for (const tag of entry.tags) {
      const chip = document.createElement('span');
      chip.textContent = tag;
      tags.appendChild(chip);
    }

    article.append(year, body, tags);
    return article;
  }

  #emptyNode(message) {
    const box = document.createElement('div');
    box.className = 'empty';
    const text = document.createElement('p');
    text.className = 'empty-text';
    text.textContent = message;
    const hint = document.createElement('p');
    hint.className = 'empty-hint';
    hint.textContent = '검색어나 태그를 지우면 전체 기록이 다시 보입니다.';
    box.append(text, hint);
    return box;
  }
}

if (typeof module !== 'undefined' && module.exports) module.exports = { RecordListView };
