import { Button } from '../../../components'
import { useState, type ComponentType, type ReactNode } from 'react'
import type { Ut2BlockInput, Ut2CarryOver } from '../../../data/ut2Types'
import { getUt2Result, getUt2WordsForRole } from '../../../data/ut2Store'
import { NotifyDraftCard } from '../../ut2-blocks/notify/NotifyDraftCard'
import { ChecklistItems } from '../../ut2-blocks/checklist/ChecklistItems'
import { Ut2Notify } from '../../ut2-blocks/notify/Ut2Notify'
import { Ut2Checklist } from '../../ut2-blocks/checklist/Ut2Checklist'
import { ChooseBlock } from '../../ut2-blocks/choose/ChooseBlock'
import { RescheduleBlock } from '../../ut2-blocks/reschedule/RescheduleBlock'
import { bandRole, longRole, makeInput, swimRole } from '../../ut2-blocks/gallery/blockSamples'
import originals from '../../ut2-blocks/gallery/ut2-block-gallery.module.css'
import { Ut2BlockLayout, Ut2Chip, Ut2ChipGroup, Ut2ListCaption, Ut2ResultLine } from '../../ut2-blocks/shared/BlockParts'
import type { Ut2BlockFooter, Ut2BlockProps } from '../../ut2-blocks/shared/blockContract'
import styles from './minseon-gallery.module.css'

const noChange = () => {}
const notify = { action: 'notify', recipient: '강사님', recipientKind: 'counterpart' } as const
const checklist = { action: 'checklist', timing: 'firstVisit' } as const
const timeChange: Ut2CarryOver = { action: 'reschedule', fromTime: '07:00', toLabel: '이번 토요일 10:00' }
const stageChange: Ut2CarryOver = { action: 'choose', placeName: '합주실 B' }
const longName = '한강 러닝 모임 운영 담당자님'
const swimNotify = makeInput(swimRole, notify, null)
const firstVisit = makeInput(bandRole, checklist, null)
const bandWords = getUt2WordsForRole(bandRole)
const base = bandWords.items.slice(0, 4)
const extras = bandWords.firstVisitItems.slice(0, 2)
const total = base.length + extras.length

function Frame({ id, label, children, footer, live }: {
  id: string; label: string; children: ReactNode; footer?: string; live?: boolean
}) {
  return <figure className={originals.frame + ' ' + styles.frame} aria-label={id + ' ' + label}>
    <figcaption className={originals.name + ' ' + styles.caption}>
      <span className={originals.file}>{id}</span> {label}
    </figcaption>
    <div className={originals.canvas + ' ' + styles.canvas}>
      <div inert={!live || undefined}>{children}</div>
      {footer && <p className={originals.memo}>틀 하단 버튼: {footer}</p>}
    </div>
  </figure>
}

function LiveReview({ Block, input }: { Block: ComponentType<Ut2BlockProps>; input: Ut2BlockInput }) {
  const [footer, setFooter] = useState<Ut2BlockFooter | null>(null)
  const [done, setDone] = useState(false)
  return <>
    <Block input={input} onFooterChange={setFooter} />
    {footer && <div className={styles.liveControls}>
      <p className={originals.memo} aria-live="polite">틀 하단 버튼: {footer.label} · {done ? '완료' : footer.isEnabled ? '활성' : '비활성'}</p>
      <Button variant="primary" fullWidth disabled={done || !footer.isEnabled} onClick={() => {
        footer.onPress()
        if (getUt2Result(input.card.id)) setDone(true)
      }}>{footer.label}</Button>
    </div>}
    {done && <p className={originals.memo} role="status">예시 액션 완료. 실제 앱에는 저장하지 않았어요.</p>}
  </>
}

function unitHeading(id: string, title: string, detail: string) {
  return <header className={styles.sectionHead}><h2 id={id}>{title}</h2><p>{detail}</p></header>
}

type Group = 'all' | 'notify' | 'checklist' | 'reference'
const tabs: ReadonlyArray<{ id: Group; label: string }> = [
  {id:'all', label:'전체'}, {id:'notify', label:'알리기'}, {id:'checklist', label:'챙기기'}, {id:'reference', label:'지유 부품 기준'},
]

export function MinseonActionGallery() {
  const [filter, setFilter] = useState<Group>('all')
  return <main className={styles.page}>
    <header className={originals.header + ' ' + styles.header}>
      <h1>알리기·챙기기 컴포넌트 갤러리</h1>
      <p>지유의 바꾸기·고르기와 같은 343px 블록 기준으로 비교해요. 하단 버튼은 화면 틀이 맡고, 각 블록은 버튼 상태만 전달해요.</p>
      <div className={styles.legend}>
        <div><strong>공통 부품</strong><span>질문 제목, 말투 칩, 체크 행, 결과 한 줄</span></div>
        <div><strong>민선 전용 부품</strong><span>메시지 초안 카드, 준비물 목록 묶음</span></div>
      </div>
      <nav className={styles.filters} aria-label="갤러리 필터">
        {tabs.map(({id,label}) => <button key={id} type="button" aria-pressed={filter===id} onClick={() => setFilter(id)}>{label}</button>)}
      </nav>
      <p>‘직접 눌러 보기’만 동작해요. 나머지는 비교용 상태예요. 실제 메시지는 보내지 않아요.</p>
    </header>

    {/* 필터 전환 시 플레이 상태는 유지한다. */}
    <section hidden={filter !== 'all' && filter !== 'reference'} aria-labelledby="g-reference">
      {unitHeading('g-reference','비교 기준 · 지유의 바꾸기·고르기','GitHub의 실제 블록을 그대로 렌더링했어요. 375px 프레임 안에 좌우 16px 여백을 둬요.')}
      <div className={styles.grid}>
        <Frame id="Change01" label="바꾸기 · 선택 전" footer="다음 · 비활성">
          <RescheduleBlock input={makeInput(swimRole,{action:'reschedule',reason:'정기 휴관'},null)} onFooterChange={noChange} />
        </Frame>
        <Frame id="Pick01" label="고르기 · 후보 비교" footer="다음 · 비활성">
          <ChooseBlock input={makeInput(bandRole,{action:'choose',priority:'near'},null)} onFooterChange={noChange} />
        </Frame>
        <Frame id="공통 부품" label="선택됨·추가·결과 표시">
          <Ut2BlockLayout title="같은 상태는 같은 부품으로 표시해요" step={0} stepCount={1}>
            <Ut2ListCaption>말투 칩</Ut2ListCaption>
            <Ut2ChipGroup label="비교용 말투">
              <Ut2Chip label="정중하게" isSelected onSelect={noChange} /><Ut2Chip label="짧게" isSelected={false} onSelect={noChange} />
            </Ut2ChipGroup>
            <div className={originals.gap}></div>
            <ChecklistItems base={['악보']} extras={['예약 확인 문자']} checked={new Set([0])} onToggle={noChange} roleId="role-b" />
            <div className={originals.gap}></div>
            <Ut2ResultLine roleName="밴드" roleId="role-b" summary="준비물 2/2개 챙김" />
          </Ut2BlockLayout>
        </Frame>
      </div>
    </section>

    <section hidden={filter !== 'all' && filter !== 'notify'} aria-labelledby="g-notify">
      {unitHeading('g-notify','알리기 · 메시지 초안 카드','받는 사람·시간·장소와 작성된 문구를 한 카드에 보여줘요. 말투 칩과 결과 줄은 기존 부품이에요.')}
      <div className={styles.grid}>
        <Frame id="알리기 01" label="직접 눌러 보기 · 기본 초안" live>
          <LiveReview Block={Ut2Notify} input={swimNotify} />
        </Frame>
        <Frame id="알리기 02" label="바뀐 시간 · 짧게" footer="보내기 · 활성">
          <Ut2Notify input={makeInput(swimRole,notify,{step:0,draft:{action:'notify',tone:'short'}},[timeChange])} onFooterChange={noChange} />
        </Frame>
        <Frame id="알리기 03" label="고른 장소 · 정중하게" footer="보내기 · 활성">
          <Ut2Notify input={makeInput(bandRole,{action:'notify',recipient:'지수',recipientKind:'companion'},null,[stageChange])} onFooterChange={noChange} />
        </Frame>
        <Frame id="알리기 04" label="알리기 완료 결과" footer="다음 · 활성">
          <Ut2Notify input={makeInput(swimRole,notify,{step:1,draft:{action:'notify',tone:'polite'}})} onFooterChange={noChange} />
        </Frame>
        <Frame id="알리기 05" label="초안 카드만 · 긴 값">
          <NotifyDraftCard recipient={longName} time="이번 토요일 오전 10:00"
            place="한강공원 야외 러닝 모임 집결 장소"
            message={`${longName}, ${longRole.activityName} 일정이 이번 토요일 오전 10시로 바뀌었어요.`}
            hasChangedTime hasChosenPlace />
        </Frame>
        <Frame id="알리기 06" label="받는 사람 미지정" live>
          <LiveReview Block={Ut2Notify} input={makeInput(swimRole,{...notify,recipient:''},null)} />
        </Frame>
      </div>
    </section>

    <section hidden={filter !== 'all' && filter !== 'checklist'} aria-labelledby="g-checklist">
      {unitHeading('g-checklist','챙기기 · 준비물 목록 묶음','공통 체크 행을 기본 준비물과 첫 방문에만 필요한 준비물로 나누고, 몇 개 챙겼는지 보여줘요. 체크하지 않은 항목이 있어도 다음으로 갈 수 있어요.')}
      <div className={styles.grid}>
        <Frame id="챙기기 01" label="직접 눌러 보기 · 첫 방문" live>
          <LiveReview Block={Ut2Checklist} input={firstVisit} />
        </Frame>
        <Frame id="챙기기 02" label="출발 전 · 기본 준비물" footer="다음 · 활성">
          <Ut2Checklist input={makeInput(bandRole,{action:'checklist',timing:'beforeLeaving'},{step:0,draft:{action:'checklist',checkedIndexes:[0,1]}})} onFooterChange={noChange} />
        </Frame>
        <Frame id="챙기기 03" label="첫 방문 · 일부 선택" footer="다음 · 활성">
          <Ut2Checklist input={makeInput(bandRole,checklist,{step:0,draft:{action:'checklist',checkedIndexes:[0,base.length]}})} onFooterChange={noChange} />
        </Frame>
        <Frame id="챙기기 04" label="첫 방문 · 모두 선택" footer="다음 · 활성">
          <Ut2Checklist input={makeInput(bandRole,checklist,{step:0,draft:{action:'checklist',checkedIndexes:Array.from({length:total},(_,i)=>i)}})} onFooterChange={noChange} />
        </Frame>
        <Frame id="챙기기 05" label="일부만 챙긴 결과" footer="다음 · 활성">
          <Ut2Checklist input={makeInput(bandRole,checklist,{step:1,draft:{action:'checklist',checkedIndexes:[0,base.length]}})} onFooterChange={noChange} />
        </Frame>
      </div>
    </section>
  </main>
}
