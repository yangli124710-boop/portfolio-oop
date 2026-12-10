/* RecordEntry - a portfolio record that belongs to a known kind.
   It inherits the state, the validation rules and the search behaviour of
   Entry, and adds one new rule: the kind must be one of the supported kinds.
   The label of each kind is kept here, not in the view, so a new kind can be
   added without touching the rendering code. */
class RecordEntry extends Entry {
  static KINDS = {
    project: { label: '프로젝트', order: 0 },
    study: { label: '학습', order: 1 },
    video: { label: '영상', order: 2 },
  };

  #kind;

  constructor({ kind, ...rest }) {
    super(rest);
    this.#kind = String(kind ?? '').trim();
    this.validateKind();
  }

  get kind() { return this.#kind; }

  validateKind() {
    if (!Object.prototype.hasOwnProperty.call(RecordEntry.KINDS, this.#kind)) {
      throw new ValidationError('kind', 'kind-unknown',
        `종류는 ${Object.keys(RecordEntry.KINDS).join(' / ')} 중 하나여야 합니다.`);
    }
  }

  kindLabel() { return RecordEntry.KINDS[this.#kind].label; }

  /* Used as the second sort key so records of the same year stay grouped. */
  kindOrder() { return RecordEntry.KINDS[this.#kind].order; }
}

if (typeof module !== 'undefined' && module.exports) module.exports = { RecordEntry };
if (typeof module !== 'undefined' && module.exports) globalThis.RecordEntry = RecordEntry;
