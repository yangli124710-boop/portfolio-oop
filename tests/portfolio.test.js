/* Node test file for the domain layer. The browser loads the same files with
   <script> tags; here they are required directly, which is only possible
   because the domain objects do not touch the DOM. */
const test = require('node:test');
const assert = require('node:assert/strict');

global.ValidationError = require('../src/domain/ValidationError.js').ValidationError;
const { Entry } = require('../src/domain/Entry.js');
const { RecordEntry } = require('../src/domain/RecordEntry.js');
const { Portfolio } = require('../src/domain/Portfolio.js');
const { Skill, SkillGroup } = require('../src/domain/SkillGroup.js');
const { SEED_RECORDS } = require('../src/data/seed.js');

const validRecord = (overrides = {}) => ({
  id: 'mini-game',
  kind: 'project',
  year: 2026,
  title: '자바스크립트 미니 게임',
  summary: '캔버스로 만든 간단한 반응 속도 게임입니다.',
  tags: ['JavaScript', '게임'],
  ...overrides,
});

const seedPortfolio = () => {
  const portfolio = new Portfolio();
  SEED_RECORDS.forEach((record) => portfolio.add(new RecordEntry(record)));
  return portfolio;
};

test('정상: 유효한 입력으로 RecordEntry가 만들어지고 값이 보존된다', () => {
  const entry = new RecordEntry(validRecord());
  assert.equal(entry.id, 'mini-game');
  assert.equal(entry.kindLabel(), '프로젝트');
  assert.equal(entry.year, 2026);
  assert.deepEqual(entry.tags, ['JavaScript', '게임']);
});

test('정상: tags 게터는 복사본이라 밖에서 바꿔도 객체 상태가 유지된다', () => {
  const entry = new RecordEntry(validRecord());
  const tags = entry.tags;
  tags.push('오염');
  assert.deepEqual(entry.tags, ['JavaScript', '게임']);
});

test('정상: Portfolio.add가 목록을 늘리고 구독자에게 알린다', () => {
  const portfolio = seedPortfolio();
  const events = [];
  portfolio.subscribe((event) => events.push(event.type));

  portfolio.add(new RecordEntry(validRecord()));

  assert.equal(portfolio.size, SEED_RECORDS.length + 1);
  assert.deepEqual(events, ['added']);
});

test('경계: 제목이 비면 title-required로 거부된다', () => {
  assert.throws(() => new RecordEntry(validRecord({ title: '   ' })), (error) => {
    assert.equal(error.name, 'ValidationError');
    assert.equal(error.field, 'title');
    assert.equal(error.rule, 'title-required');
    return true;
  });
});

test('경계: 연도가 범위를 벗어나면 year-range로 거부된다', () => {
  for (const year of [1999, new Date().getFullYear() + 1, 2026.5]) {
    assert.throws(() => new RecordEntry(validRecord({ year })), /연도는/);
  }
});

test('경계: 태그 6개는 tags-too-many, 같은 태그 반복은 tag-duplicated', () => {
  assert.throws(
    () => new RecordEntry(validRecord({ tags: ['a', 'b', 'c', 'd', 'e', 'f'] })),
    (error) => error.rule === 'tags-too-many',
  );
  assert.throws(
    () => new RecordEntry(validRecord({ tags: ['Git', 'git'] })),
    (error) => error.rule === 'tag-duplicated',
  );
});

test('경계: 지원하지 않는 종류는 kind-unknown으로 거부된다', () => {
  assert.throws(() => new RecordEntry(validRecord({ kind: 'podcast' })), (error) => {
    assert.equal(error.field, 'kind');
    return true;
  });
});

test('경계: id가 중복되면 Portfolio가 id-duplicated로 막는다', () => {
  const portfolio = seedPortfolio();
  assert.throws(
    () => portfolio.add(new RecordEntry(validRecord({ id: SEED_RECORDS[0].id }))),
    (error) => error.rule === 'id-duplicated',
  );
  assert.equal(portfolio.size, SEED_RECORDS.length);
});

test('경계: 조건에 맞는 기록이 없으면 빈 배열이 돌아온다', () => {
  const portfolio = seedPortfolio();
  assert.deepEqual(portfolio.filter({ query: '존재하지않는검색어' }), []);
  assert.deepEqual(portfolio.filter({ tag: '없는태그' }), []);
  assert.deepEqual(portfolio.filter({ query: 'Python', tag: 'HTML' }), []);
});

test('정상: 검색어와 태그를 함께 쓰면 두 조건을 모두 만족하는 기록만 남는다', () => {
  const portfolio = seedPortfolio();
  assert.equal(portfolio.filter({ query: 'python' }).length, 1);
  assert.equal(portfolio.filter({ tag: 'HTML' }).length, 1);
  assert.equal(portfolio.filter({ tag: '학습' }).length, 0);
  assert.equal(portfolio.filter({ tag: 'OOP', query: '노트' }).length, 1);
});

test('상태 유지: filter는 원본 목록을 바꾸지 않는다', () => {
  const portfolio = seedPortfolio();
  const before = portfolio.all().map((entry) => entry.id).join(',');
  const result = portfolio.filter({ query: 'Python' });
  result.length = 0;
  assert.equal(portfolio.size, SEED_RECORDS.length);
  assert.equal(portfolio.all().map((entry) => entry.id).join(','), before);
  assert.equal(portfolio.get('python-notes').title, 'Python 학습 노트');
});

test('정상: sortByYearDesc는 최신 연도부터, 같은 연도는 종류 순서로 정렬한다', () => {
  const portfolio = seedPortfolio();
  const sorted = portfolio.sortByYearDesc(portfolio.all());
  assert.deepEqual(sorted.map((entry) => entry.year), [2026, 2026, 2026, 2025]);
  assert.equal(sorted[0].kind, 'project');
  assert.equal(sorted[3].kind, 'video');
});

test('정상: tagIndex는 태그별 사용 횟수를 센다', () => {
  const portfolio = seedPortfolio();
  const index = portfolio.tagIndex();
  assert.equal(index.length, new Set(SEED_RECORDS.flatMap((r) => r.tags.map((t) => t.toLowerCase()))).size);
  const oop = index.find((item) => item.tag.toLowerCase() === 'oop');
  assert.equal(oop.count, 1);
});

test('확장: Entry를 상속한 새 종류도 같은 목록에서 동작한다', () => {
  class AwardEntry extends Entry {
    constructor({ prize, ...rest }) {
      super(rest);
      this.prize = prize;
    }
    kindLabel() { return '수상'; }
  }

  const portfolio = seedPortfolio();
  const award = new AwardEntry({
    id: 'coding-award',
    year: 2026,
    title: '교내 코딩 대회 입상',
    summary: '수업에서 배운 내용으로 참가해 입상했습니다.',
    tags: ['수상'],
    prize: '장려상',
  });

  portfolio.add(award);
  assert.equal(portfolio.size, SEED_RECORDS.length + 1);
  assert.equal(portfolio.filter({ tag: '수상' })[0].kindLabel(), '수상');
  const sorted = portfolio.sortByYearDesc();
  assert.equal(sorted.length, SEED_RECORDS.length + 1);
  assert.ok(sorted.some((entry) => entry.prize === '장려상'));
});

test('경계: SkillGroup은 중복 기술과 8개 초과를 막는다', () => {
  const group = new SkillGroup('프로그래밍', [new Skill('Python', '기초')]);
  assert.throws(() => group.addSkill(new Skill('python')), (error) => error.rule === 'skill-duplicated');
  ['a', 'b', 'c', 'd', 'e', 'f', 'g'].forEach((name) => group.addSkill(name));
  assert.throws(() => group.addSkill('h'), (error) => error.rule === 'group-too-many');
  assert.equal(group.skills.length, 8);
  assert.equal(group.removeSkill('python'), true);
  assert.equal(group.removeSkill('없는기술'), false);
});
