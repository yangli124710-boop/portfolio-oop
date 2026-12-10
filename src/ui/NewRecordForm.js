/* NewRecordForm - the small editor under the list.
   Its only job is translation: read the inputs, ask RecordEntry to build and
   validate an object, hand it to the Portfolio, and show the error message
   that came back. The rules stay in the domain object, so the form and the
   tests check exactly the same thing. */
class NewRecordForm {
  #form;
  #portfolio;
  #messageEl;
  #onAdded;

  constructor({ form, portfolio, messageEl, onAdded }) {
    this.#form = form;
    this.#portfolio = portfolio;
    this.#messageEl = messageEl;
    this.#onAdded = onAdded;
  }

  start() {
    this.#form.addEventListener('submit', (event) => {
      event.preventDefault();
      this.submit();
    });
    return this;
  }

  read() {
    const value = (name) => this.#form.elements[name]?.value ?? '';
    return {
      id: value('id'),
      kind: value('kind'),
      year: value('year'),
      title: value('title'),
      summary: value('summary'),
      tags: value('tags').split(',').map((tag) => tag.trim()).filter(Boolean),
    };
  }

  submit() {
    const data = this.read();
    try {
      const entry = new RecordEntry(data);
      this.#portfolio.add(entry);
      this.#form.reset();
      this.#form.elements.year.value = String(new Date().getFullYear());
      this.#say(`"${entry.title}" 기록을 추가했습니다.`, 'ok');
      if (this.#onAdded) this.#onAdded(entry);
      return entry;
    } catch (error) {
      if (error instanceof ValidationError) {
        this.#say(error.message, 'error');
        const field = this.#form.elements[error.field];
        if (field) field.focus();
        return null;
      }
      throw error;
    }
  }

  #say(text, kind) {
    if (!this.#messageEl) return;
    this.#messageEl.textContent = text;
    this.#messageEl.dataset.state = kind;
  }
}

if (typeof module !== 'undefined' && module.exports) module.exports = { NewRecordForm };
