/* app.js - composition root.
   This is the only file that knows every part: it builds the domain objects
   from the seed data, creates the views, and connects them. The pieces
   themselves stay unaware of each other, which is what makes them testable
   without a browser (see tests/portfolio.test.js). */
(function () {
  'use strict';

  function buildPortfolio() {
    const portfolio = new Portfolio();
    for (const record of SEED_RECORDS) portfolio.add(new RecordEntry(record));
    return portfolio;
  }

  function buildSkillGroups() {
    return SEED_SKILL_GROUPS.map((group) => {
      const skills = group.skills.map(([name, note]) => new Skill(name, note));
      return new SkillGroup(group.title, skills);
    });
  }

  function emptyMessageFor(state) {
    if (state.query && state.tag) {
      return `검색어 "${state.query}"와 태그 "${state.tag}"에 맞는 기록이 없습니다.`;
    }
    if (state.query) return `"${state.query}"에 맞는 기록이 없습니다.`;
    if (state.tag) return `"${state.tag}" 태그가 붙은 기록이 아직 없습니다.`;
    return '아직 기록이 없습니다. 아래에서 첫 기록을 추가해 보세요.';
  }

  document.addEventListener('DOMContentLoaded', function () {
    const portfolio = buildPortfolio();
    const groups = buildSkillGroups();

    const listView = new RecordListView(document.getElementById('recordList'));
    const filter = new FilterController({
      portfolio,
      input: document.getElementById('searchInput'),
      chipRoot: document.getElementById('tagChips'),
      countEl: document.getElementById('resultCount'),
      onChange: (results, state) => {
        listView.render(portfolio.sortByYearDesc(results), emptyMessageFor(state));
      },
    });

    new NewRecordForm({
      form: document.getElementById('recordForm'),
      portfolio,
      messageEl: document.getElementById('formMessage'),
      onAdded: () => filter.emit(),
    }).start();

    new SkillsView(document.getElementById('skillRows')).render(groups);

    /* One subscription keeps every dependent view in sync after a change. */
    portfolio.subscribe(() => {
      filter.renderChips();
      filter.emit();
    });

    filter.start();

    const yearInput = document.getElementById('recordForm')?.elements.year;
    if (yearInput) yearInput.value = String(new Date().getFullYear());

    /* Exported for the manual checks in the README. */
    window.__portfolioApp = { portfolio, groups, filter };
  });
})();
