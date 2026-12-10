/* Entry - the base content object of the portfolio.
   It owns its own data (private fields), the rules that keep that data valid,
   and the small queries the UI needs (matches / hasTag / toJSON).
   Subclasses (RecordEntry, and any later type such as AwardEntry) reuse the
   validation and only add what is specific to them. */
class Entry {
  static TITLE_MAX = 60;
  static SUMMARY_MAX = 240;
  static TAG_MAX = 20;
  static TAGS_MAX = 5;
  static YEAR_MIN = 2000;

  #id;
  #title;
  #summary;
  #year;
  #tags;

  constructor({ id, title, summary, year, tags = [] }) {
    this.#id = typeof id === 'string' ? id.trim().toLowerCase() : id;
    this.#title = typeof title === 'string' ? title.trim() : title;
    this.#summary = typeof summary === 'string' ? summary.trim() : summary;
    this.#year = Number(year);
    this.#tags = Array.isArray(tags)
      ? tags.map((tag) => String(tag).trim()).filter((tag) => tag.length > 0)
      : tags;

    this.validate();
  }

  /* ---- read-only view of the state ---- */
  get id() { return this.#id; }
  get title() { return this.#title; }
  get summary() { return this.#summary; }
  get year() { return this.#year; }
  get tags() { return [...this.#tags]; }

  /* ---- the rules of this object ---- */
  validate() {
    if (!this.#id || !/^[a-z0-9][a-z0-9-]{1,39}$/.test(this.#id)) {
      throw new ValidationError('id', 'id-format',
        'id는 영문 소문자/숫자/하이픈으로 2~40자여야 합니다.');
    }
    if (typeof this.#title !== 'string' || this.#title.length === 0) {
      throw new ValidationError('title', 'title-required', '제목을 입력하세요.');
    }
    if (this.#title.length > Entry.TITLE_MAX) {
      throw new ValidationError('title', 'title-too-long',
        `제목은 ${Entry.TITLE_MAX}자 이하여야 합니다.`);
    }
    if (typeof this.#summary !== 'string' || this.#summary.length === 0) {
      throw new ValidationError('summary', 'summary-required', '설명을 입력하세요.');
    }
    if (this.#summary.length > Entry.SUMMARY_MAX) {
      throw new ValidationError('summary', 'summary-too-long',
        `설명은 ${Entry.SUMMARY_MAX}자 이하여야 합니다.`);
    }
    const maxYear = new Date().getFullYear();
    if (!Number.isInteger(this.#year) || this.#year < Entry.YEAR_MIN || this.#year > maxYear) {
      throw new ValidationError('year', 'year-range',
        `연도는 ${Entry.YEAR_MIN}~${maxYear} 사이의 정수여야 합니다.`);
    }
    if (!Array.isArray(this.#tags)) {
      throw new ValidationError('tags', 'tags-type', '태그는 목록이어야 합니다.');
    }
    if (this.#tags.length > Entry.TAGS_MAX) {
      throw new ValidationError('tags', 'tags-too-many',
        `태그는 ${Entry.TAGS_MAX}개까지 가능합니다.`);
    }
    const seen = new Set();
    for (const tag of this.#tags) {
      if (tag.length > Entry.TAG_MAX) {
        throw new ValidationError('tags', 'tag-too-long',
          `태그는 ${Entry.TAG_MAX}자 이하여야 합니다.`);
      }
      const key = tag.toLowerCase();
      if (seen.has(key)) {
        throw new ValidationError('tags', 'tag-duplicated',
          `태그 "${tag}"가 중복되었습니다.`);
      }
      seen.add(key);
    }
  }

  /* ---- behaviour used by the list / filter ---- */
  hasTag(tag) {
    const key = String(tag).trim().toLowerCase();
    return this.#tags.some((own) => own.toLowerCase() === key);
  }

  matches(query) {
    const needle = String(query ?? '').trim().toLowerCase();
    if (needle.length === 0) return true;
    const haystack = [this.#title, this.#summary, ...this.#tags].join(' ').toLowerCase();
    return haystack.includes(needle);
  }

  /* What a card shows as its one-line kind label. */
  kindLabel() { return '기록'; }

  toJSON() {
    return {
      id: this.#id,
      title: this.#title,
      summary: this.#summary,
      year: this.#year,
      tags: this.tags,
      kind: this.kindLabel(),
    };
  }
}

if (typeof module !== 'undefined' && module.exports) module.exports = { Entry };
if (typeof module !== 'undefined' && module.exports) globalThis.Entry = Entry;
