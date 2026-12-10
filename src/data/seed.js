/* seed.js - the content of the first portfolio, now expressed as data.
   Nothing here deals with HTML: the page is produced from these objects at
   run time, so adding a record is a one-line change instead of copy-pasting
   a block of markup. */
const SEED_RECORDS = [
  {
    id: 'portfolio-site',
    kind: 'project',
    year: 2026,
    title: '개인 포트폴리오 사이트',
    summary: '디자인 없이 HTML과 CSS만으로 구조를 잡고 GitHub Pages로 배포했습니다. 반응형 처리와 타이포그래피 기준을 직접 정했습니다.',
    tags: ['HTML', 'CSS', 'GitHub Pages'],
  },
  {
    id: 'oop-assignments',
    kind: 'study',
    year: 2026,
    title: '객체지향 프로그래밍 과제 정리',
    summary: '수업에서 다룬 클래스, 상속, 캡슐화를 예제 코드로 다시 구현하고 차이점을 노트로 정리했습니다. 설계를 먼저 적고 코드를 쓰는 순서로 연습했습니다.',
    tags: ['OOP', '클래스 설계', '노트'],
  },
  {
    id: 'python-notes',
    kind: 'study',
    year: 2026,
    title: 'Python 학습 노트',
    summary: '리스트와 딕셔너리, 정렬 알고리즘을 직접 구현하며 동작 원리를 그림으로 남겼습니다. 개념을 눈으로 확인하는 방식을 선호합니다.',
    tags: ['Python', '자료구조', '알고리즘'],
  },
  {
    id: 'short-video',
    kind: 'video',
    year: 2025,
    title: '짧은 영상 편집',
    summary: '1080p 60프레임 기준으로 컷 편집과 자막을 넣어 짧은 영상을 만들었습니다. 출력 설정을 반복해서 맞쳐 보며 화질과 용량의 균형을 익혔습니다.',
    tags: ['영상 편집', '자막'],
  },
];

const SEED_SKILL_GROUPS = [
  { title: '프로그래밍', skills: [['Python', '기초·학습 중'], ['HTML / CSS', '사용'], ['JavaScript', '기초']] },
  { title: '도구', skills: [['Git / GitHub', ''], ['VS Code', ''], ['영상 편집 도구', '']] },
  { title: '언어', skills: [['한국어', ''], ['중국어', '']] },
  { title: '관심 분야', skills: [['웹 개발', ''], ['데이터 · 머신러닝', ''], ['게임 분석', '']] },
];

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { SEED_RECORDS, SEED_SKILL_GROUPS };
}
