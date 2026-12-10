/* Skill / SkillGroup - the small objects behind the "기술" section.
   A Skill describes one item and its level note; a SkillGroup owns a list of
   skills and keeps that list legal (no duplicates, at most 8 items). */
class Skill {
  static NAME_MAX = 24;
  static NOTE_MAX = 40;

  constructor(name, note = '') {
    this.name = String(name ?? '').trim();
    this.note = String(note ?? '').trim();
    this.validate();
  }

  validate() {
    if (this.name.length === 0) {
      throw new ValidationError('skill', 'skill-required', '기술 이름을 입력하세요.');
    }
    if (this.name.length > Skill.NAME_MAX) {
      throw new ValidationError('skill', 'skill-too-long',
        `기술 이름은 ${Skill.NAME_MAX}자 이하여야 합니다.`);
    }
    if (this.note.length > Skill.NOTE_MAX) {
      throw new ValidationError('skill', 'note-too-long',
        `설명은 ${Skill.NOTE_MAX}자 이하여야 합니다.`);
    }
  }

  equals(other) {
    return other instanceof Skill && other.name.toLowerCase() === this.name.toLowerCase();
  }

  toJSON() { return { name: this.name, note: this.note }; }
}

class SkillGroup {
  static SKILLS_MAX = 8;

  #title;
  #skills;

  constructor(title, skills = []) {
    this.#title = String(title ?? '').trim();
    this.#skills = [];
    if (this.#title.length === 0) {
      throw new ValidationError('skillGroup', 'group-title-required', '분류 이름을 입력하세요.');
    }
    skills.forEach((skill) => this.addSkill(skill));
  }

  get title() { return this.#title; }
  get skills() { return [...this.#skills]; }

  addSkill(skill) {
    const candidate = skill instanceof Skill ? skill : new Skill(skill);
    if (this.#skills.some((own) => own.equals(candidate))) {
      throw new ValidationError('skill', 'skill-duplicated',
        `"${candidate.name}"가 이미 이 분류에 있습니다.`);
    }
    if (this.#skills.length >= SkillGroup.SKILLS_MAX) {
      throw new ValidationError('skill', 'group-too-many',
        `한 분류에는 ${SkillGroup.SKILLS_MAX}개까지 넣을 수 있습니다.`);
    }
    this.#skills.push(candidate);
    return candidate;
  }

  removeSkill(name) {
    const index = this.#skills.findIndex((own) => own.equals(new Skill(name)));
    if (index === -1) return false;
    this.#skills.splice(index, 1);
    return true;
  }

  toJSON() { return { title: this.#title, skills: this.#skills.map((s) => s.toJSON()) }; }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { Skill, SkillGroup };
}
if (typeof module !== 'undefined' && module.exports) globalThis.Skill = Skill;
if (typeof module !== 'undefined' && module.exports) globalThis.SkillGroup = SkillGroup;
