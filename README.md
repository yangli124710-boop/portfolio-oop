# portfolio-oop — 객체지향으로 다시 만든 개인 포트폴리오

한국외국어대학교 글로벌캠퍼스 · 객체지향프로그래밍 2차 과제 · YANGLI (202500114)

- 소스(제출용 저장소): https://github.com/yangli124710-boop/portfolio-oop
- 1차 제출물(개선 전): https://github.com/yangli124710-boop/portfolio
- 개선 전 소스: 위 1차 저장소의 `index.html` (마크업에 내용이 직접 적힌 원본)

> 외부 모듈·번들러 없이 클래식 `<script>`만 사용하므로, **저장소를 받아 `index.html`을 브라우저로 열기만 해도 바로 실행**됩니다. (`python3 -m http.server`로 열면 더 확실합니다.) 이 저장소에는 GitHub Pages 배포 워크플로(`.github/workflows/pages.yml`)가 포함되어 있고, 저장소 Settings → Pages → Source 를 **GitHub Actions**으로 한 번 지정하면 https://yangli124710-boop.github.io/portfolio-oop/ 에서도 열립니다.

---

## 1. 무엇을 왜 개선했는가

1차 포트폴리오는 HTML 파일 하나(약 16KB)에 소개·기록·기술·연락이 모두 **마크업으로 직접 적혀 있는** 페이지였습니다. 기록 하나를 추가하려면 카드 블록을 복사해 붙여넣고 연도를 손으로 고쳐야 했고, 태그 목록은 화면에 있는 글자를 다시 읽어서 사람이 관리해야 했습니다. 검색이나 필터 기능은 아예 없었습니다.

이번에는 **"기록"과 "기술" 영역의 콘텐추 관리·표시·탐색**을 골라 객체로 다시 설계했습니다.

| | 이전 (1차) | 이후 (2차) |
|---|---|---|
| 기록 데이터 | HTML 마크업 안에 하드코딩 | `RecordEntry` 객체 배열 (`src/data/seed.js`) |
| 기록 추가 | 마크업 복사·붙여넣기 | 폼 입력 → 객체 생성 → 목록 자동 갱신 |
| 태그 | 사람이 손으로 나열 | 객체의 `tags`에서 태그 색인을 계산해 버튼 자동 생성 |
| 탐색 | 없음 | 검색어 + 태그 필터 (두 조건 동시 적용, 결과 개수 표시) |
| 규칙 검사 | 없음(오타·중복 연도 그대로 노출) | 도메인 객체가 검증하고, 위반 시 화면에 이유 표시 |
| 화면 코드 | HTML | 객체를 받아 DOM 노드를 만드는 View 4개 |

## 2. 실행 방법

```bash
# 1) 그대로 열기: index.html을 브라우저로 열어도 동작합니다(외부 모듈 없음).
# 2) 로컬 서버로 열기(권장)
python3 -m http.server 8899      # 이후 http://localhost:8899/index.html

# 3) 도메인 규칙 테스트(브라우저 없이 실행)
node --test tests/portfolio.test.js      # 15 tests, all pass
```

새 기록을 추가하고 싶으면 `src/data/seed.js`에 항목을 하나 더 넣거나, 화면 아래 "기록 추가" 폼을 사용하면 됩니다. 폼으로 추가한 기록은 새로고침하면 사라집니다(과제 범위를 넘는 저장 기능은 넣지 않았습니다).

## 3. 주요 객체의 책임과 협력

```
        seed.js (데이터)
              │  new
              ▼
        RecordEntry ──상속──▶ Entry            Skill ─┐
              │  add                                 │ new
              ▼                                      ▼
          Portfolio ──filter()──▶ [RecordEntry…]   SkillGroup
           │        ▲                                   │
   change  │        │ subscribe                         │ render
           ▼        │                                   ▼
     FilterController ──results──▶ RecordListView    SkillsView
           ▲  query/tag
           │
     검색 입력·태그 버튼            NewRecordForm ──new──▶ RecordEntry ──add──▶ Portfolio
```

| 객체 | 담당(책임) | 협력 대상 |
|---|---|---|
| `Entry` | 한 기록의 상태(제목·설명·연도·태그)와 그 상태를 지키는 규칙, 검색어 일치 여부 판단 | `ValidationError`를 던져 위반을 알린다 |
| `RecordEntry` | 기록의 종류(프로젝트/학습/영상)와 종류별 표시 이름 | `Entry`의 검증을 물려받고 종류 규칙만 추가 |
| `Portfolio` | 어떤 기록이 존재하는지, id 중복 금지, 필터·정렬·태그 색인, 변경 알림 | `Entry`를 보관하고, 구독자에게 변경을 알린다 |
| `FilterController` | 지금 보고 있는 조건(검색어·태그)을 혼자 관리 | `Portfolio`에 질의, `RecordListView`에 결과 전달 |
| `RecordListView` | 객체 → DOM 노드 (HTML 문자열을 만들지 않음) | 넘겨받은 목록만 그린다 |
| `NewRecordForm` | 입력값 읽기, 객체 생성 요청, 오류 메시지 표시 | `RecordEntry`, `Portfolio` |
| `Skill` / `SkillGroup` | 기술 한 항목 / 기술 목록과 중복·개수 규칙 | `SkillsView` |

핵심은 **한 가지 책임은 한 객체에만** 있다는 점입니다. 목록이 몇 개인지는 `Portfolio`만 알고, 화면은 그 결과를 받아 그리기만 하며, 조건이 바뀌면 `Portfolio`가 구독자에게 알려 뷰가 스스로 다시 그립니다. 그래서 뷰는 서로를 몰라도 됩니다.

## 4. 적용한 객체지향 개념

- **캡슐화**: `Entry`의 필드는 모두 `#private`이고 게터로만 읽습니다. `entry.tags.push('x')`처럼 밖에서 상태를 바꿀 수 없습니다(게터가 복사본을 돌려줌).
- **상속**: `Entry` → `RecordEntry`. 검증·검색·직렬화는 부모에 한 번만 쓰고, 자식은 `kind` 규칙과 `kindLabel()`만 추가합니다.
- **다형성**: 목록 뷰는 `entry.kindLabel()`만 호출합니다. 테스트의 `AwardEntry`처럼 새 하위 타입을 추가해도 뷰 코드는 그대로입니다.
- **합성과 위임**: `Portfolio`는 기록을 상속하지 않고 보관하며, 필터링을 각 `Entry`의 `matches()`/`hasTag()`에 위임합니다.
- **값 객체**: `Skill`은 이름이 같으면 같은 것으로 보고 `equals()`로 비교합니다(중복 검사에 사용).
- **불변식 유지**: id 중복, 태그 5개 초과, 태그 중복, 연도 범위, 종류 오타를 객체가 스스로 막습니다.
- **옵저버**: `Portfolio.subscribe()`로 목록 변경을 화면에 알립니다. 추가 후 태그 버튼과 결과 개수가 자동으로 갱신됩니다.
- **순수 질의**: `filter()`는 저장된 목록을 건드리지 않고 새 배열을 돌려줍니다.

## 5. 실제로 확인한 동작

### 5.1 자동 테스트 (`node --test`, 15개 모두 통과)

| 구분 | 입력 | 기대 | 실제 |
|---|---|---|---|
| 정상 | 유효한 기록 1건 생성 | 필드 보존, 종류 라벨 "프로젝트" | 통과 |
| 정상 | `Portfolio.add()` | 개수 +1, 구독자에게 `added` 1회 | 통과 |
| 경계 | 제목이 공백뿐 | `title-required` 오류 | 통과 |
| 경계 | 연도 1999 / 내년 / 2026.5 | `year-range` 오류 | 통과 |
| 경계 | 태그 6개 / `Git`,`git` 중복 | `tags-too-many` / `tag-duplicated` | 통과 |
| 경계 | 종류 `podcast` | `kind-unknown` 오류 | 통과 |
| 경계 | 이미 있는 id로 추가 | `id-duplicated`, 개수 변화 없음 | 통과 |
| 경계 | 없는 검색어·없는 태그 | 빈 배열 | 통과 |
| 정상 | 검색어 `python`, 태그 `OOP`+`노트` | 각각 1건 | 통과 |
| 상태 유지 | `filter()` 결과를 조작 | 원본 목록·개체 불변 | 통과 |
| 정상 | `sortByYearDesc()` | 2026, 2026, 2026, 2025 / 같은 해는 프로젝트→학습→영상 | 통과 |
| 확장 | `Entry`를 상속한 `AwardEntry` 추가 | 같은 목록·필터·정렬에서 동작 | 통과 |
| 경계 | 같은 기술 2회, 9번째 기술 | `skill-duplicated` / `group-too-many` | 통과 |

### 5.2 브라우저에서 손으로 확인한 절차

사이트 상단 "기록" 영역에서 확인했습니다. 화면 캡처는 eclass 제출물에 함께 올린 캡처 파일에 있습니다.

1. **정상**: 처음 화면 — 객체 4건이 카드로 그려지고 "4개 중 4개 표시", 태그 버튼 11개.
2. **정상(탐색)**: 검색창에 `python` → 1건만 남고 "4개 중 1개 표시".
3. **경계**: `없는검색어` 입력 → 목록 대신 `"없는검색어"에 맞는 기록이 없습니다.` 안내.
4. **경계(검증)**: 빈 폼 제출 → `id는 영문 소문자/숫자/하이픈으로 2~40자여야 합니다.` 표시, 목록은 그대로.
5. **정상(추가)**: 새 기록 입력 후 제출 → 카드가 목록에 추가되고 "5개 중 5개 표시", `JavaScript · 게임 · 캔버스` 태그 버튼이 자동 생성.
6. **경계(중복)**: 같은 id로 다시 제출 → `id "mini-game"가 이미 있습니다.` 표시, 개수 5 유지(상태 유지).

## 6. 중요한 설계 결정

**(1) 검증을 폼이 아니라 도메인 객체에 두었다.**
폼에서 검사하면 화면이 늘어날 때 규칙이 복사되고, 테스트하려면 브라우저가 필요합니다. `Entry`/`RecordEntry`가 스스로 검증하고 `ValidationError(field, rule)`를 던지면 폼은 그 메시지를 표시하기만 하면 되고, 같은 규칙을 Node 테스트로 확인할 수 있습니다. 비용은 브라우저 없이도 도메인을 실행할 수 있게 파일마다 CJS 내보내기를 한 줄씩 붙인 정도입니다.

**(2) 필터를 "상태"와 "질의"로 분리했다.**
`FilterController`는 조건만, `Portfolio.filter()`는 질의만 담당합니다. 덕분에 조건을 지우거나 바꿔도 원본 목록이 변하지 않고(테스트로 확인), 정렬을 바꾸거나 저장 기능을 붙일 때도 뷰를 고칠 필요가 없습니다.

## 7. 다른 방법과 비교

| 방법 | 이점 | 비용·한계 |
|---|---|---|
| 1차처럼 정적 HTML | 가장 단순, JS 없이 동작 | 항목 추가가 곷 마크업 수정, 탐색·검증 불가 |
| React 같은 프레임워크 | 컴포넌트 재사용, 생태계 | 빌드 도구·번들러가 필요하고, 이 과제의 핵심인 "객체의 책임 분리"가 프레임워크 뒤로 숨는다 |
| Python/Java로 HTML 생성 | 데이터 검증과 출력 분리가 명확 | 페이지가 정적 결과물이라 방문자가 화면에서 검색·추가하는 상호작용은 별도 JS가 필요 |
| **이번 구현(바닐라 JS 클래스)** | 의존성 0, 파일을 열면 바로 실행, 책임 분리가 코드에 그대로 드러남 | 화면 갱신을 직접 다뤄야 하고, 기록이 새로고침되면 사라짐(저장 없음), 규모가 커지면 상태 동기화 코드가 늘어남 |

## 8. 파일 구성

```
index.html            화면 구조 (기록·기술 영역은 비어 있고 JS가 채운다)
styles.css            1차 디자인의 CSS + 검색/태그/폼 스타일
src/domain/           Entry, RecordEntry, SkillGroup(Skill), Portfolio, ValidationError
src/data/seed.js      포트폴리오 콘텐추(객체로 만들 원본 데이터)
src/ui/               RecordListView, SkillsView, FilterController, NewRecordForm
src/app.js            조립(composition root): 데이터 → 객체 → 뷰 연결
tests/portfolio.test.js  도메인 테스트 15개 (node --test)
.github/workflows/pages.yml  GitHub Pages 배포(활성화 후 자동 배포)
```

외부 코드·템플릿은 사용하지 않았습니다(폰트만 Google Fonts CDN). 1차 페이지의 디자인과 문구는 본인이 작성한 것을 그대로 사용했습니다.
