# battlecatsinfo 데이터 → 냥코연구소 units.json 형식 변환기 (2026-12-14, 16.1 반영 때 작성)
# 환경변수 BCI = battlecatsinfo 저장소의 data/ 폴더 경로
# core(uid, 형태0부터) → 형태 수치·속성·능력 / talents_from(uid) → 본능 (먼저 learn_talent_text(기존 units) 호출)
# 기존 2,189형태로 검증: 체력·공격·코스트·사거리·속도·넉백·속성·능력·본능 일치 (공격 주기 19형태, 능력 '표시 순서'는 원래 데이터와 조금 다름)
import json,csv,math,os
from collections import defaultdict
B=os.environ.get('BCI','../battlecatsinfo.github.io/data/').rstrip('/')+'/'
rd=lambda f: list(csv.DictReader(open(B+f,encoding='utf-8'),delimiter='\t',quoting=csv.QUOTE_NONE))
ST=rd('catstat.tsv'); CAT=rd('cat.tsv'); TCAT=rd('tcat.tsv')
SCH=json.load(open(B+'units_scheme.json',encoding='utf-8'))
FB=defaultdict(list)
for r in ST: FB[int(r['id'])].append(r)
n=lambda s:int(s) if s not in(None,'') else 0
RAR=['기본','EX','레어','슈퍼 레어','울트라 슈퍼 레어','레전드 레어']
TRK=['red','floating','black','metal','angel','alien','zombie','relic','traitless','eva','witch','aku']
fr=lambda d:f'{d}f ({d/30:.2f}초)'
c3=lambda x:f'{x:,}'
def xmul(b):  # 150 → 2.5×, 100 → 2×
    v=(100+b)/100; return (f'{v:g}')+'×'
SHORT={21:'공격력 다운',22:'움직임을 멈춘다',23:'움직임을 느리게 한다',30:'날려버린다',31:'워프',33:'저주',47:'생산 지연',-1:'모든'}
def ab(i,p):
    c=p[0] if p else None
    A=lambda k,l,ref,**kw:{'key':k,'label_ko':l,**kw,'_ref':ref}
    if i==1: return A('strengthen','공격력 업',f'체력 {p[0]}% 이하 · 공격력 +{p[1]}% ({xmul(p[1])})',threshold_percent=p[0],boost_percent=p[1])
    if i==2: return A('survive','살아남는다',f'확률 {c}%',chance=c)
    if i==3: return A('base_destroyer','성 파괴가 특기','적 성에 주는 피해 4×')
    if i==4: return A('critical','크리티컬',f'확률 {c}% · 주는 피해 2× · 메탈 능력 무시',chance=c)
    if i==5: return A('zombie_killer','좀비 킬러','좀비의 부활을 막음')
    if i==6: return A('soulstrike','영혼 공격','가사 상태의 좀비를 공격')
    if i==7: return A('barrier_breaker','베리어 브레이커',f'{c}% 확률',chance=c)
    if i==8: return A('shield_piercer','쉴드 브레이커',f'{c}% 확률',chance=c)
    if i==9: return A('savage_blow','혼신의 일격',f'확률 {c}% · 주는 피해 {xmul(p[1])}',chance=c,boost_percent=p[1])
    if i==10: return A('double_bounty','격파 시 머니 UP','적 처치 시 획득 머니 2×')
    if i==11: return A('metal','메탈','크리티컬 이외의 피해를 1로 제한')
    if i==12: return A('mini_wave','소파동',f'{c}% · Lv.{p[1]} · 직접 타격의 20% 피해',chance=c,level=p[1])
    if i==13: return A('wave','파동 공격',f'{c}% · Lv.{p[1]}',chance=c,level=p[1])
    if i in(14,15):
        a,b,lv=p[1],p[2],p[3]; rg=c3(a) if a==b else f'{c3(a)}~{c3(b)}'
        return A('mini_surge' if i==14 else 'surge','소열파' if i==14 else '열파 공격',f'{c}% · Lv.{lv} · 생성 {rg}'+(' · 직접 타격의 20% 피해' if i==14 else ''),chance=c,level=lv,anchor=float(a),span=float(b-a))
    if i==16: return A('wave_blocker','파동 스토퍼','맞은 지점에서 적 파동을 삭제')
    if i==17: return A('colossus_slayer','초생명체 특효','주는 피해 1.6× · 받는 피해 0.7×')
    if i==18: return A('behemoth_slayer','초수 특효',f'주는 피해 2.5× · 받는 피해 0.6× · 초수 공격 무효(확률 {p[0]}% · {fr(p[1])})',dodge_chance=p[0],dodge_duration_frames=p[1])
    if i==19: return A('witch_killer','마녀 킬러','주는 피해 5× · 받는 피해 0.1×')
    if i==20: return A('eva_killer','사도 킬러','주는 피해 5× · 받는 피해 0.2×')
    if i==21: return A('weaken','공격력 다운',f'{c}% · {fr(p[2])} · 공격력을 {p[1]}%로 감소',chance=c,duration_frames=p[2],attack_to_percent=p[1])
    if i==22: return A('freeze','움직임을 멈춘다',f'{c}% · {fr(p[1])}',chance=c,duration_frames=p[1])
    if i==23: return A('slow','움직임을 느리게 한다',f'{c}% · {fr(p[1])}',chance=c,duration_frames=p[1])
    if i==24: return A('attack_only','공격 타겟 한정','대항 속성의 적만 공격')
    if i==25: return A('strong','엄청 강하다','주는 피해 1.5~1.8× · 받는 피해 0.5~0.4×')
    if i==26: return A('resistant','맷집이 좋다','받는 피해 1/4~1/5')
    if i==27: return A('insanely_tough','초 맷집이 좋다','받는 피해 1/6~1/7')
    if i==28: return A('massive_damage','초 데미지','주는 피해 3~4×')
    if i==29: return A('insane_damage','극 데미지','주는 피해 5~6×')
    if i==30: return A('knockback','날려버린다',f'{c}% 확률',chance=c)
    if i==32: return A('dodge','공격 무효',f'{c}% · {fr(p[1])}',chance=c,duration_frames=p[1])
    if i==33: return A('curse','저주',f'{c}% · {fr(p[1])}',chance=c,duration_frames=p[1])
    if i==37: return A('limited_attacks','1회 공격','1회 공격 후 사라짐',attack_limit=1)
    if i==40: return A('counter_surge','열파 카운터','맞은 열파와 같은 종류·레벨·범위로 반격')
    if i==42: return A('sage_slayer','초현자 특효','주는 피해 1.2× · 받는 피해 0.5× · 초현자 방해 내성 무시 · 방해 효과 70% 경감',damage_multiplier=1.2,received_damage_multiplier=0.5,crowd_control_resistance_reduction_percent=70)
    if i==43: return A('conjure','소환',f'출격 아이콘을 눌러 정령 유닛 {c} 소환',spirit_unit_id=c)
    if i==44: return A('metal_killer','메탈 킬러',f'타격 시 메탈 적 현재 체력의 {c}% 감소',current_hp_reduction_percent=c)
    if i==45:
        a,b=p[1],p[2]; rg=c3(a) if a==b else f'{c3(a)}~{c3(b)}'
        return A('explosion','폭파 공격',f'{c}% · 생성 {rg} · 피해대 100/70/40%',chance=c,anchor=float(a),span=float(b-a),damage_bands_percent=[100,70,40],band_widths=[150,100,100])
    if i==48: return A('production_speed','생산 시간 단축','생산 시간을 단축시키는 능력이 2번 생산할 때마다 부여됩니다 (중복 불가)',production_percent=c)
    if i==50:
        tgt=SHORT.get(p[1],str(p[1])); ex=[]
        if p[2]: ex.append(f'확률 +{p[2]}%')
        if p[3]: ex.append(f'시간 +{fr(p[3])}')
        return A('debuff_up','방해 효과 강화',f'체력 {p[0]}% 이하 · {tgt} 효과 강화'+(f' ({" · ".join(ex)})' if ex else ''),threshold_percent=p[0],target_ability=p[1],target_label=tgt,chance_bonus=p[2],duration_bonus_frames=p[3])
    raise KeyError(f'unhandled ability {i} {p}')
IMU={0:('wave_immune','파동 데미지 무효','파동 피해 및 효과 무효'),1:('freeze_immune','움직임을 멈춘다 무효','정지 효과 무효'),2:('slow_immune','움직임을 느리게 한다 무효','느리게 효과 무효'),3:('knockback_immune','날려버린다 무효','날려버리기 효과 무효'),4:('surge_immune','열파 데미지 무효','열파 및 소열파 피해 무효'),5:('weaken_immune','공격력 다운 무효','공격력 다운 효과 무효'),6:('warp_immune','워프 무효','워프 효과 무효'),7:('curse_immune','고대의 저주 무효','저주 효과 무효'),8:('toxic_immune','독 공격 데미지 무효','독 공격의 비율 피해 무효'),9:('boss_wave_immune','보스 충격파 무효','보스 출현 충격파의 밀치기 무효'),10:('explosion_immune','폭파 데미지 무효','폭파 피해 무효'),11:('drain_immune','생산 지연 무효','적 캐릭터로부터 「생산 지연」 효과를 받지 않습니다')}
def pab(s):
    out=[]
    for x in s.split('|') if s else []:
        if '@' in x: k,v=x.split('@'); out.append((int(k),[int(t) for t in v.split('!')]))
        else: k,v=x.split('&'); out.append((int(k),[int(v)] if v else []))
    return out
ORDER={k:i for i,k in enumerate(json.load(open(os.path.join(os.path.dirname(__file__),'ab_order.json'))))}  # 능력 표시 순서
def abilities(b):
    abl=[ab(i,p) for i,p in pab(b['ability'])]
    im=n(b['immunity'])
    for bi in range(12):
        if im>>bi&1: e=IMU[bi]; abl.append({'key':e[0],'label_ko':e[1],'_ref':e[2]})
    at=n(b['attack_type'])
    abl.append({'key':'area','label_ko':'범위 공격','_ref':'범위 안의 모든 적을 공격'} if at&2 else {'key':'single','label_ko':'개체 공격','_ref':'범위 안의 하나의 적만 공격'})
    if at&4: abl.append({'key':'long_distance','label_ko':'원거리 공격','_ref':''})
    if at&8: abl.append({'key':'omni_strike','label_ko':'전방위 공격','_ref':''})
    atk=[n(b['attack_power_1']),n(b['attack_power_2']),n(b['attack_power_3'])]
    hc=sum(1 for x in atk if x)
    if hc>1:
        en=n(b['ability_enabled']); hits=[h+1 for h in range(3) if en&(1<<(2-h))]
        abl.append({'key':'multi_hit','label_ko':'연속 공격','hit_count':hc,'ability_hits':hits,'_ref':f'{hc}연속 공격 · 특수효과 발동 '+'·'.join(map(str,hits))+'타'})
    if ORDER: abl.sort(key=lambda a:ORDER.get(a['key'],999))
    return abl
def ranges(b):
    rg=n(b['range']); at=n(b['attack_type'])
    if at&(4|8) and b['long_distance_1']:
        s=[int(x) for x in b['long_distance_1'].split('|')]; w=[int(x) for x in b['long_distance_2'].split('|')]
        R=[(min(s[h],s[h]+w[h]),max(s[h],s[h]+w[h])) for h in range(len(s))]
        return [{'hit':h+1,'text':f'{a}~{b}','minimum':a,'maximum':b} for h,(a,b) in enumerate(R)]
    hc=max(1,sum(1 for k in('attack_power_1','attack_power_2','attack_power_3') if n(b[k])))
    return [{'hit':h+1,'text':f'-320~{rg}','minimum':-320,'maximum':rg} for h in range(hc)]
def traits(b): return [TRK[i] for i in (0,1,2,3,4,5,6,7,11,8,9,10) if n(b['trait'])>>i&1]
def core(uid,fi):
    b=FB[uid][fi]; c=CAT[uid]
    pre=[n(b['preswing_1']),n(b['preswing_2']),n(b['preswing_3'])]
    atk=[n(b['attack_power_1']),n(b['attack_power_2']),n(b['attack_power_3'])]
    cost,cd,tba=n(b['price']),n(b['cd']),n(b['time_between_attacks'])
    return dict(rarity=RAR[n(c['rarity'])],maxBaseLevel=n(c['max_base_level']),maxPlusLevel=n(c['max_plus_level']),levelCurve=SCH['levelcurves'][n(c['level_curve'])],
        rawHitpoints=n(b['health_point']),rawAttacks=atk,attackCycleFrames=n(b['attack_frequency']),attackAnimationFrames=max(pre)+n(b['backswing']),
        lastHitFrame=max(pre),rawAttackInterval=tba//2,foreswingFrames=[x for x in pre if x],rawCooldown=cd//2,rawCost=cost,
        cooldownFrames=max(60,cd-264),recognitionRange=n(b['range']),actualRanges=ranges(b),
        knockbacks=n(b['knockbacks']),speed=n(b['speed']),cost=(cost*3+1)//2,traits=traits(b),abilities=abilities(b))

# ---- 본능 ----
_TL={}  # (abilityId,nameId)->label, textId->description : 기존 units.json에서 배움
def learn_talent_text(U):
    for u in U:
        for t in u.get('talents',[]):
            _TL[('l',t['abilityId'],t['nameId'])]=t['label']; _TL[('d',t['textId'])]=t.get('description'); _TL.setdefault(('da',t['abilityId']),t.get('description'))
            cum=[l['cumulativeNp'] for l in t['levels']]; _TL.setdefault(('c',t['levelCostId']),[b-a for a,b in zip(cum,cum[1:])])
def talents_from(uid):
    raw=CAT[uid]['talents']
    if not raw: return []
    v=[int(x) for x in raw.split('|')]; tid=v[0]; out=[]
    costs=SCH['talents']['costs']
    for g,i in enumerate(range(1,len(v),14)):
        a=v[i:i+14]; aid,ml=a[0],a[1]; mins=a[2:10:2]; maxs=a[3:10:2]; text,lc,nid,lim=a[10],a[11],a[12],a[13]
        mlv=max(1,ml)
        def val(L):
            if L==0:
                if mlv==1: return [0,0,0,0]
                return [math.floor(mn-(mx-mn)/(mlv-1)) for mn,mx in zip(mins,maxs)]
            if mlv==1: return list(mins)
            return [mn+(mx-mn)*(L-1)//(mlv-1) for mn,mx in zip(mins,maxs)]
        cs=_TL.get(('c',lc)) or costs[lc]; cum=[0]
        for L in range(mlv): cum.append(cum[-1]+(cs[L] if L<len(cs) else 0))
        lab=_TL.get(('l',aid,nid)); des=_TL.get(('d',text)) or _TL.get(('da',aid))
        out.append({'group':g,'typeId':tid,'abilityId':aid,'kind':'ultra' if lim else 'normal','label':lab,'description':des,'maxLevel':mlv,
            'minimums':list(mins),'maximums':list(maxs),'textId':text,'nameId':nid,'levelCostId':lc,
            'levels':[{'level':L,'values':val(L),'cumulativeNp':cum[L]} for L in range(mlv+1)]})
    return out
