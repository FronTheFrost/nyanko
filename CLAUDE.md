# 냥코연구소 — 작업 인수인계 문서

냥코대전쟁(한국판) 유닛 데이터베이스 겸 공략 사이트.
- 사이트: https://fronthefrost.github.io/nyanko/
- 저장소: FronTheFrost/nyanko (GitHub Pages, `main` 브랜치 루트에서 바로 배포)
- 사용자는 코딩 초보. 설명은 한국어로 쉽게, 한 번에 하나씩. 파일을 직접 고칠 수 있으면 사용자에게 복사·붙여넣기를 시키지 않는다.

## 새 대화를 시작하면
1. 이 문서를 먼저 읽는다. 저장소 전체를 훑지 않는다. `data/units.json`은 4MB라 통째로 읽지 말고 필요한 부분만 python으로 뽑아 본다.
2. 작업은 대화 하나에 기능 하나.
3. 끝나면 아래 "진행 상황"과 "남은 작업"을 업데이트해서 같이 커밋한다.

## 기술 구성
- 빌드 도구·프레임워크 없음. 순수 HTML + 바닐라 JS + CSS 한 파일. 각 페이지는 `common.js`와 `style.css`를 불러오고, 페이지 전용 스크립트는 그 HTML 안에 인라인으로 둔다.
- 코드 스타일: 압축된 한 줄 위주 스타일(짧은 변수명, 템플릿 문자열로 HTML 생성). 기존 스타일을 따른다.
- 폰트: Pretendard(CDN). 다크 테마. 색 변수는 `style.css` 맨 위 `:root`(`--bg --card --line --tx --mu --ac`).
- 로컬 확인: `python3 -m http.server`로 띄워야 한다(fetch 때문에 파일 직접 열기는 안 됨).

## 파일 구조
| 파일 | 역할 |
|---|---|
| `index.html` | 홈(로고·검색·메뉴 5개). `?q=`가 있으면 검색 결과 카드 그리드 |
| `units.html` | 도감: 전체 유닛 표, 정렬, 레어도/타겟/효과·능력 필터(OR/AND, 본능 포함) |
| `unit.html?id=N&f=K` | 유닛 상세: 진화 탭, 레벨 슬라이더, 본능/초본능, 본능 구슬, 냥콤보, 대항 속성, 스펙 카드(체력·공격력 게이지, 초/프레임 전환), DPS 계산기·차트, 능력, 진화 재료 |
| `ranking.html?c=키` | 기타순위표: 체력/공격력/DPS/사거리/이동속도/히트백/재생산/공격 주기/코스트 순위, 등급 필터, TOP 30/100/전체 |
| `common.js` | 공통 함수: `$ esc n`, `load()`(units.json), `stats()`(레벨별 체력·공격력·DPS, 보물 2.5배 포함), `derive()`(본능·콤보 반영), `mkctx/ehit/dps`(대항·크리·파동·열파·폭파 기대 DPS), `header()`, `attachSuggest()`(검색 자동완성), 아이콘 매핑 `ICON ICONID TXT SPID` |
| `style.css` | 전체 스타일(한 파일) |
| `data/units.json` | 유닛 888종 배열 |
| `data/combos.json` | 냥콤보 목록 `{id,n(이름),e(효과 종류),v(값),m(멤버),x(적용 유닛 제한)}` |
| `data/orbs.json` | 본능 구슬 속성·내용 정의 |
| `img/u/{id}/{form-1}.png` | 유닛 아이콘(현재 242종만 있음, 없으면 번호 상자로 표시) |
| `img/i/{아이콘번호}.png`, `img/ability/`, `img/orb/` | 능력·속성·구슬 아이콘 |

### units.json 한 유닛의 형태
`{id, initialForm, forms:{"1":{...},"2":...}, talents:[...], orbs:{slotCount}}`
- form 주요 필드: `name description rarity maxBaseLevel maxPlusLevel rawHitpoints rawAttacks[] levelCurve[] attackCycleFrames lastHitFrame rawAttackInterval cooldownFrames recognitionRange actualRanges[{hit,minimum,maximum}] knockbacks speed cost fps evolution{xp,materials} traits[] abilities[{key,label_ko,chance,duration_frames,...}]`
- 마지막 진화 키는 `lastK(u)`. 시간 단위는 프레임(30프레임 = 1초).
- talent: `{abilityId, kind:'normal'|'ultra', label, maxLevel, levels[{values}]}`

## 규칙과 주의점
- **CSS 클래스 이름 충돌 주의.** `.bar`는 헤더용과 게이지용이 겹쳐서 헤더가 찌그러진 적이 있다(게이지는 `.kv .bar`로 한정해서 해결). 새 페이지 전용 스타일은 접두어를 붙인다(예: 순위표는 `rk-`).
- 캐릭터 이미지는 사용자가 직접 준비해 올린다. Claude가 캐릭터 그림을 만들거나 외부에서 가져오지 않는다.
- 일부 유닛 이름이 일본어 원문 그대로다(예: #608, #880). 데이터 쪽 문제.
- 수치 기준: 도감·순위표는 "최종 진화, 기본 최대 레벨, 플러스 0" 기준.

## 진행 상황
- 2026-11-15~17: 도감, 유닛 상세, 본능 구슬, 냥콤보, units.json 갱신
- 2026-12-06: unit.html이 실수로 CSS 내용으로 덮어써졌다가 복구(리디자인 버전). 헤더 `.bar` 충돌 수정. `ranking.html`(기타순위표) 추가. 이 문서 작성.

## 남은 작업
- [ ] `tier.html` 티어표 — 등급 기준과 내용은 사용자가 정해야 함(먼저 물어보기)
- [ ] `growth.html` 육성 가이드 — 우선순위 내용은 사용자에게 확인
- [ ] `deck.html` 범용덱 — 사용자에게 덱 구성 받기
- [ ] 유닛 아이콘 646종 부족
- [ ] `data/temp.txt`(빈 파일), `README.md` 정리
