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
- 폰트: Pretendard(CDN). **밝은 "냥코 도감" 테마**(A안): 종이색 바탕 `--bg #FBF8F1`, 흰 카드, 검은 선 `--ink`, 노랑 `--ac #FFD43B`는 **채우기 전용**(글자에 쓰면 안 보임), 강조 글자는 `--ac2`(진한 황토), 움푹한 칸은 `--well`. 최종 값은 style.css **맨 끝의 A안 블록**이 정한다(앞쪽의 다크 테마 규칙은 예전 것이 남아 있고 뒤에서 덮어씀).
- 로컬 확인: `python3 -m http.server`로 띄워야 한다(fetch 때문에 파일 직접 열기는 안 됨).

## 파일 구조
| 파일 | 역할 |
|---|---|
| `index.html` | 홈(로고·검색·메뉴 5개). `?q=`가 있으면 검색 결과 카드 그리드 |
| `units.html` | 도감: 전체 유닛 표, 정렬, 레어도/타겟/효과·능력 필터(OR/AND, 본능 포함) |
| `unit.html?id=N&f=K` | 유닛 상세: 진화 탭, 레벨 슬라이더, 본능/초본능, 본능 구슬, 냥콤보, 대항 속성, 스펙 카드(체력·공격력 게이지, 초/프레임 전환), DPS 계산기·차트, 능력, 진화 재료 |
| `tier.html#시리즈키` | 티어표 보기(방문자용, 읽기 전용): 시리즈별 배너 + SSS~D 줄, 유닛·시리즈 이름 검색. **같은 티어 안은 유닛 번호순, 레전드 레어는 맨 뒤**(`trSort`, 보기에서만 정렬하고 tiers.json 순서는 그대로). 맨 위 **모아 보기** 3개(`#all` 정규+콜라보, `#regular` 정규, `#collab` 콜라보)는 저장하지 않고 개별 시리즈에서 자동으로 모음(`trAgg`, 같은 유닛이 여러 시리즈면 높은 티어 하나). 콜라보 구분(`trIsCol`): 시리즈에 `collab:true/false`가 있으면 그걸, 없으면 `COLLAB_KEYS` 목록 또는 이름에 '콜라보'가 있으면 콜라보. 축제(인기·바스터즈·울트라·하이퍼)는 정규로 침. 검색 중엔 모아 보기 숨김 |
| `tier-edit.html` | 티어표 편집(사이트 주인 전용, 메뉴에 링크 없음): 끌어서 옮기기(휴대폰은 꾹 누른 뒤), 눌러서 선택 후 버튼으로 옮기기, 유닛 추가, 시리즈 추가·이름·순서·삭제·배너 교체. **GitHub에 저장** 버튼이 GitHub API로 `data/tiers.json`(과 배너)을 직접 커밋. 토큰은 사용자 브라우저 localStorage(`nyk_tok`)에만 저장, 편집 중 내용은 `nyk_draft`에 임시 보관 |
| `growth.html`, `deck.html` | 육성 가이드, 범용덱 보기(방문자용). `gdPage()`가 `data/guides.json`의 해당 페이지를 그림. 덱의 🔄 카드는 누르면 대체 캐릭터로 바뀜 |
| `ranking.html` | 기타순위표. 탭 2개: **추천 순위**(guides.json의 `picks`, 기본) / **수치 순위**(`?c=키`로 바로 열림: 체력/공격력/DPS/사거리/이동속도/히트백/재생산/공격 주기/코스트, 등급 필터, TOP 30/100/전체) |
| `guide-edit.html?p=growth\|deck\|picks` | 가이드 편집(사이트 주인 전용, 메뉴에 링크 없음). 섹션·묶음·덱 칸 추가/수정/순서/삭제, 끌어서 옮기기, 선택 후 앞뒤 이동·빼기·**진화 단계 바꾸기**, 유닛 추가(모든 등급, 진화 단계별 검색), 묶음에 속성 아이콘·냥콤보 지정. **＋ 냥콤보로 묶음**(냥콤보 이름·효과·유닛 이름으로 검색 → 여러 개 골라 **한 묶음**으로 생성, 고른 냥콤보와 멤버가 겹치는 냥콤보를 '함께'로 추천, `ecbpick`), ✏️에서 냥콤보 지정 시 빠진 멤버 자동 추가(체크박스, `ecbx`). 멤버는 냥콤보에 필요한 진화 단계로 넣음(최종 진화면 숫자만). 여러 냥콤보에 같은 유닛이 있으면 더 높은 진화 하나로 합치고(`ecbu`), 묶음에 낮은 진화로 들어가 있으면 올려 줌. 티어 편집과 같은 토큰으로 `data/guides.json` 저장, 임시 보관 `nyk_gdraft` |
| `common.js` | 공통 함수: `$ esc n`, `load()`(units.json), `stats()`(레벨별 체력·공격력·DPS, 보물 2.5배 포함), `derive()`(본능·콤보 반영), `mkctx/ehit/dps`(대항·크리·파동·열파·폭파 기대 DPS), `header()`, `attachSuggest()`(검색 자동완성), 아이콘 매핑 `ICON ICONID TXT SPID`. 뒤쪽에 공용 도구: `uimg(u,t,k)`(아이콘, 없는 그림은 다른 진화로 대체), 티어 `getTiers`, 가이드 `getG gdPage gdRender gdCard gid gfk`, GitHub 저장 `GH`(토큰·put·raw·설정 안내문), 끌어서 옮기기 `ZD(root,{onDrop,onTap})`. `load()`는 한 페이지에서 units.json을 한 번만 받음 |
| `style.css` | 전체 스타일(한 파일) |
| `data/units.json` | 유닛 888종 배열 |
| `data/combos.json` | 냥콤보 목록 `{id,n(이름),e(효과 종류),v(값),m(멤버),x(적용 유닛 제한)}` |
| `data/tiers.json` | 티어표 데이터 `{updated, tiers:["SSS",...,"D"], series:[{key,name,banner,tiers:{SSS:[유닛id...],...},pool:[미배치 id]}]}`. 편집기와 같은 형식(시리즈 한 줄에 하나)으로 유지 |
| `data/guides.json` | `{updated, pages:{growth|deck|picks:{title,desc,sections:[{type:'rank'|'group'|'deck', title, desc, groups:[{ids:[항목...], label?, trait?, combos?:[냥콤보 id]}]}]}}}`. **항목은 숫자(최종 진화) 또는 `[번호, 진화단계]`**. rank는 groups[0]만 씀, deck은 group 하나가 한 칸(첫 항목이 기본, 나머지가 대체캐). 섹션 한 줄에 하나 형식 유지 |
| `data/orbs.json` | 본능 구슬 속성·내용 정의 |
| `img/u/{id}/{form-1}.png` | 유닛 아이콘(888종 2,189형태 전부 있음). 고대의 알 유닛 1·2진은 알 그림(battlecatsinfo/img의 `s/{egg_id}/{형태}.png`, egg_id는 cat.tsv)을 복사해 둔 것. 티어표는 `uimg()`로 최종 진화 그림이 없으면 이전 진화 그림을 씀 |
| `img/banner/{시리즈키}.jpeg` | 티어표 시리즈 배너(860px 폭) |
| `img/i/{아이콘번호}.png`, `img/ability/`, `img/orb/` | 능력·속성·구슬 아이콘 |

### units.json 한 유닛의 형태
`{id, initialForm, forms:{"1":{...},"2":...}, talents:[...], orbs:{slotCount}}`
- form 주요 필드: `name description rarity maxBaseLevel maxPlusLevel rawHitpoints rawAttacks[] levelCurve[] attackCycleFrames lastHitFrame rawAttackInterval cooldownFrames recognitionRange actualRanges[{hit,minimum,maximum}] knockbacks speed cost fps evolution{xp,materials} traits[] abilities[{key,label_ko,chance,duration_frames,...}]`
- 마지막 진화 키는 `lastK(u)`. 시간 단위는 프레임(30프레임 = 1초).
- talent: `{abilityId, kind:'normal'|'ultra', label, maxLevel, levels[{values}]}`

## 규칙과 주의점
- **CSS 클래스 이름 충돌 주의.** `.bar`는 헤더용과 게이지용이 겹쳐서 헤더가 찌그러진 적이 있다(게이지는 `.kv .bar`로 한정해서 해결). 새 페이지 전용 스타일은 접두어를 붙인다(예: 순위표는 `rk-`).
- 캐릭터 그림을 Claude가 직접 그리지 않는다. 외부 이미지는 사용자가 허락한 출처만 쓴다: **battlecatsinfo**(데이터 https://github.com/battlecatsinfo/battlecatsinfo.github.io , 이미지 https://github.com/battlecatsinfo/img) 사용 허락받음(2026-12-06). 기존 `img/u`도 같은 출처(폴더 구조 동일).
- 일부 유닛 이름이 일본어 원문 그대로다(예: #608, #880). 대부분 한국판에 없는 일본 한정 유닛이라 한국어 이름 자체가 없음. 이름을 고칠 땐 battlecatsinfo `tcat.tsv`의 `kr` 열과 대조(2026-12-06에 한국어 이름이 있는 9개는 교체 완료)
- 기존 사이트(FronTheFrost/Bestnyanko)의 37개 시리즈 티어, 육성·범용덱·기타순위표 내용을 옮겨 왔다. "류이치 & 류지"(열혈고교 콜라보)는 **#874로 units.json에 있었는데** 이름이 일본어(りゅういち)라 못 찾아서 빠졌음 → 2026-12-06 이름을 한국어로 고침. 육성 냥콤보 "잘 왔다냥!" 묶음에는 사용자가 #874를 넣음(2026-12-06).
- **common.js는 전역 이름을 많이 쓴다**(`sec`, `pad3`, `nz`, `TR`, `FR` 등). 페이지 스크립트에서 같은 이름으로 `const/function`을 만들면 페이지 전체가 멈춘다(티어표의 `sec` 충돌 사례). 새 이름을 쓰기 전에 common.js에서 검색.
- `tier-edit.html`은 `GH`/`ZD`가 생기기 전에 만들어서 같은 기능을 자체 코드로 갖고 있다. 고칠 일이 생기면 `GH`/`ZD`로 옮기는 게 좋다.
- **티어·가이드 내용은 사용자가 편집기로 관리한다.** Claude가 `data/tiers.json`이나 `data/guides.json`을 고쳐야 하면 먼저 최신 버전을 받아(fetch) 사용자의 편집을 덮어쓰지 않게 한다. 티어 배치(어떤 유닛이 무슨 등급인지)는 Claude가 마음대로 정하지 않는다.
- **디자인 방향**: 사용자가 유닛 상세가 nyanko.wiki와 너무 닮았다고 했고, "남색+주황" 조합 자체가 DB 사이트 느낌이라고 했다. 그래서 A안(냥코 게임처럼 흰 바탕·검은 선·노랑)으로 바꿨다. **남색/주황 다크 테마, 주황 왼쪽 테두리 카드, 초/프레임 전환 같은 DB식 장치를 다시 넣지 않는다.** 숫자보다 "무엇을 잘하는지"를 먼저 보여준다(유닛 이름 아래 대응 속성·핵심 능력 요약 `#hk`).
- 수치 기준: 도감·순위표는 "최종 진화, 기본 최대 레벨, 플러스 0" 기준.

## 데이터 직접 추출 계획 (2026-12-06 결정)
사용자 말: **지금 사이트의 데이터·이미지는 전부 다른 사이트에서 가져온 것**이고, 앞으로는 사용자가 한국판 게임 파일을 직접 뽑아서 쓴다. 새 데이터가 준비될 때까지 기존 데이터는 지우지 않는다.
- 사용자가 PC에서 추출(Battle Cats Complete 또는 TBCML, 에뮬레이터는 선택) → 원본 파일을 Claude에게 전달 → Claude가 변환 스크립트로 `units.json` 등과 `img/u/`를 다시 만든다.
- 필요한 원본(이름은 버전마다 조금 다를 수 있음):
  - 이미지: `uni{번호3자리}_{f|c|s|u}00.png` (f=1진, c=2진, s=3진, u=4진) → `img/u/{번호}/{0|1|2|3}.png`
  - 이름·설명: `Unit_Explanation{번호+1}_ko.csv`
  - 스탯: `unit{번호+1 세 자리}.csv` (진화 단계별 한 줄)
  - 등급·최대 레벨·진화 재료: `unitbuy.csv`, `unitevolve.csv` / 레벨 성장: `unitlevel.csv`
  - 본능: `SkillAcquisition.csv`, `SkillLevel.csv`, `SkillDescriptions` 한국어 파일
  - 냥콤보: `NyancomboData.csv`와 한국어 이름·효과 파일 / 본능 구슬: equipment 관련 파일
  - 나중에: 능력·속성 아이콘(묶음 그림 + 자르기 정보), 가챠 배너
- 순서: ① 아이콘 + 이름·설명 → ② 스탯 → ③ 본능·냥콤보·구슬

## 진행 상황
- 2026-11-15~17: 도감, 유닛 상세, 본능 구슬, 냥콤보, units.json 갱신
- 2026-12-06: unit.html이 실수로 CSS 내용으로 덮어써졌다가 복구(리디자인 버전). 헤더 `.bar` 충돌 수정. `ranking.html`(기타순위표) 추가. 이 문서 작성. 사용자가 Claude GitHub 앱 설치 → Claude가 직접 커밋·푸시 가능.
- 2026-12-06: 티어표 `tier.html` + 편집기 `tier-edit.html` 추가. Bestnyanko의 37개 시리즈 티어·배너·유닛 아이콘(239종) 이전.
- 2026-12-06: `growth.html`, `deck.html`, ranking.html 추천 순위 탭 + 편집기 `guide-edit.html` 추가. Bestnyanko의 육성·범용덱·기타순위표 내용을 진화 단계까지 맞춰 이전.
- 2026-12-06: 유닛 상세 디자인 변경(CSS만): 알약형 진화 탭 → 이름 영역 → 설정 목록 → 가는 선 스펙 표 순서, 휴대폰에서는 이름 영역 세로 배치. 전체 배경의 주황빛·사선 무늬 제거.
- 2026-12-06: 사이트 전체를 A안 "냥코 도감" 테마로 변경. 유닛 상세에서 초/프레임 전환 삭제(초만), "UNIT 196-4" → "No.196 · 4진", 이름 아래 핵심 요약 추가.

- 2026-12-06: 데이터 출처 검토. 사용자는 한국판 15.7.1 + 일본판 16.0.3 기준 DB를 원함. battlecatsinfo 데이터는 일본판 16.0(2026-11-09 갱신) 기준이고 한국어 이름(tcat.tsv `kr` 열)도 있음 → 사용자가 이걸 써도 된다고 함(직접 추출은 보류). battlecatsinfo/img에서 빠진 유닛 아이콘 1,216장 추가(기존 파일은 덮어쓰지 않음).
- 2026-12-06: 잘못된 아이콘 9장 교체. 글자 배지(51×51, "에·고·빨" 등)가 들어가 있던 6장(#376 3진 고양이 위성, #452 3진, #523 3진, #636 3진, #718 2진 냥코콘, #819 2진 고양이 목수)과 1진 자리에 2진 그림이 들어가 있던 마도카 콜라보 3장(#290~292 1진)을 battlecatsinfo/img 원본으로 교체. 이제 `img/u` 아이콘은 전부 104×79. 검사 방법: 크기가 104×79가 아닌 파일, 같은 유닛의 두 진화가 똑같은 파일인지 확인. #435·#484 2진은 원본과 그림 버전이 다르지만 같은 캐릭터라 그대로 둠
- 2026-12-06: 일본어로 들어가 있던 유닛 이름 9개를 한국어로 교체(battlecatsinfo `tcat.tsv` kr 열): #866~868 팩맨 콜라보, #874 류이치 / 류이치 & 류지. 나머지 일본어 이름은 원본에도 한국어 이름이 없음
- 2026-12-06: #472 3진(デカネロン)을 "마초 네로"로 바꿨다가 되돌림. 원본 kr/tw/en 모두 3진 이름이 2진 이름 복사본이라 한국판엔 아직 3진이 없는 것으로 보임. **이름 교체 시 앞 진화와 이름이 같으면 번역이 없는 것**으로 보고 넘길 것(#159 4진도 kr 이름 없음)
- 2026-12-06: 가이드 편집기에 냥콤보 자동 채우기 추가(＋ 냥콤보로 묶음 버튼, ✏️ 냥콤보 지정 시 멤버 자동 추가). CSS 접두어 `ge-cb`
- 2026-12-06: 냥콤보 묶음 만들기에서 여러 냥콤보를 한 묶음으로(류이치·사쿠라처럼 한 유닛이 여러 냥콤보를 쓰는 경우)
- 2026-12-06: 사용자가 GitHub 토큰 설정 완료, 편집기 저장 성공. 육성 냥콤보 묶음 2개("고양이 도련님 & 도련님 도련님", "잘 왔다냥! & 살려 보내지 않겠다냥!")가 제목만 2개이고 냥콤보 연결은 1개라 효과가 하나만 보이던 것 → 두 번째 냥콤보(73, 109) 연결
- 2026-12-06: 티어표 보기에 번호순 정렬(레전드 맨 뒤)과 모아 보기 3개(전체·정규·콜라보) 추가. 새 콜라보 시리즈는 이름에 '콜라보'를 넣거나 `COLLAB_KEYS`에 키 추가
- 2026-12-06: 아이콘이 없던 고대의 알 유닛 26종의 1·2진 52장에 알 그림을 채움 → 모든 형태에 아이콘 있음

## 새 버전 반영 방법 (battlecatsinfo 기준)
battlecatsinfo가 갱신되면(`data/config.json`의 `japan`/`taiwan` 버전, 보통 게임 업데이트 몇 주 뒤) 새 대화에서 "battlecatsinfo 최신으로 반영해줘"라고 하면 된다.
- 쉽게 되는 것: 기존 유닛의 이름(`tcat.tsv` kr)·수치(`catstat.tsv`)·최대 레벨(`cat.tsv`) 대조 후 교체, 아이콘 추가(`img` 저장소 `u/`, 알은 `s/`).
- 아직 안 되는 것: **새 유닛 추가.** 사이트 units.json 형식(abilities의 key/label_ko, talents 구조 등)이 battlecatsinfo와 달라서 변환기가 필요(남은 작업 참고).
- 원본 위치: 데이터 저장소 `data/`(cat.tsv 유닛 정보, catstat.tsv 형태별 수치, tcat.tsv 이름 jp/tw/en/kr, combos.tsv 냥콤보, pools.json 가챠·배너 링크). 수치 계산식은 그 저장소의 `template/js/unit.mjs` 참고.

## 남은 작업
- [ ] battlecatsinfo → 사이트 units.json 형식 변환기 만들기(새 유닛 추가용)
- [ ] 티어표 시리즈 배너는 사용자가 나중에 직접 넣음
- [ ] **units.json 임시값 유닛 11종**(#497~500 주걱턱 시리즈, #740~745, #788): 모든 진화가 체력 100·공격 8·코스트 50 같은 기본 고양이 값으로 들어가 있음. battlecatsinfo `catstat.tsv`에는 실제 수치가 있으니 그걸로 교체
- [ ] 공격 주기(`attackCycleFrames`)가 battlecatsinfo `attack_frequency`와 다른 형태 19개(#13, #26, #35 등). 어느 쪽이 맞는지 확인 필요
- 참고(2026-12-06 대조 결과): 위 두 가지 말고는 체력·공격력·코스트·사거리·속도·넉백·최대 레벨이 일본판 16.0 원본과 전부 일치. 냥콤보 267개, 본능 보유 193종도 원본과 개수 같음. `rawCooldown`은 원본의 절반 단위(×2 하면 같음)라 정상
- [ ] 도감·순위표도 `uimg()`를 쓰면 이전 진화 그림으로 대체 표시 가능
- [ ] `data/temp.txt`(빈 파일), `README.md` 정리
