/* SkillsView - draws the SkillGroup objects.
   A group owns its skills, so the view only asks each group for its list and
   prints it; the number of groups or skills is not hard-coded anywhere. */
class SkillsView {
  constructor(root) {
    this.root = root;
  }

  render(groups) {
    this.root.replaceChildren();
    for (const group of groups) {
      const row = document.createElement('div');
      row.className = 'skill-row';

      const dt = document.createElement('dt');
      dt.textContent = group.title;

      const dd = document.createElement('dd');
      const skills = group.skills;
      if (skills.length === 0) {
        const none = document.createElement('span');
        none.className = 'skill-none';
        none.textContent = '아직 등록된 기술이 없습니다.';
        dd.appendChild(none);
      }
      for (const skill of skills) {
        const item = document.createElement('span');
        item.textContent = skill.name;
        if (skill.note) {
          const note = document.createElement('i');
          note.textContent = skill.note;
          item.appendChild(note);
        }
        dd.appendChild(item);
      }

      row.append(dt, dd);
      this.root.appendChild(row);
    }
  }
}

if (typeof module !== 'undefined' && module.exports) module.exports = { SkillsView };
