import { useState, type ComponentPropsWithoutRef, type FormEvent } from 'react'
import { getUt2Cards, getUt2ReasonChoices, getUt2RecipientChoices, getUt2Role, getUt2RoleDraft, saveUt2Actions, saveUt2Conditions, saveUt2Position, saveUt2Role, suggestUt2ActivityName } from '../../data/ut2Store'
import { UT2_ACTIONS, UT2_CHECKLIST_TIMINGS, UT2_CHOOSE_PRIORITIES, UT2_ROLE_IDS, UT2_ROLE_KINDS, UT2_TEXT_LIMITS, UT2_TIME_SLOTS, type Ut2ActionCondition, type Ut2ActionKind, type Ut2CardId, type Ut2OnboardingStep, type Ut2RoleDraft, type Ut2RoleId } from '../../data/ut2Types'
import { getUt2ValidationMessage, validateUt2Actions, validateUt2Conditions, validateUt2RoleDraft, type Ut2ValidationIssue } from '../../data/ut2Validation'
import { Button, Card } from '../../components'
import { IconDown } from '../../icons'
import { ActionIcon, Choice, RoleBadge, Steps } from '../ut2-action/Ut2Design'
import styles from '../ut2-action/ut2.module.css'
import { Ut2FixedFooter } from '../ut2-action/Ut2ScreenShell'

const steps: Ut2OnboardingStep[] = ['roleA', 'roleB', 'actions', 'conditions']
const actionLabel = (action: Ut2ActionKind) => UT2_ACTIONS.find(item => item.id === action)?.label
const actionDescriptions: Record<Ut2ActionKind, string> = {
  reschedule: '시간을 옮기거나 그대로 둬요',
  choose: '장소 후보 세 곳을 비교해요',
  notify: '전송 없이 메시지 초안을 봐요',
  checklist: '준비물을 확인하고 체크해요',
}
type Conditions = Partial<Record<Ut2CardId, Ut2ActionCondition>>

function Issues({ issues }: { issues: Ut2ValidationIssue[] }) {
  const messages = [...new Set(issues.map(getUt2ValidationMessage))]
  return messages.length > 0 && <div className={styles.error} role="status">{messages.map(message => <p key={message}>{message}</p>)}</div>
}

function SelectControl(props: ComponentPropsWithoutRef<'select'>) {
  return <span className={styles.selectControl}>
    <select {...props} />
    <IconDown className={styles.selectChevron} size={16} aria-hidden="true" />
  </span>
}

function RoleForm({ id, next }: { id: Ut2RoleId; next: Ut2OnboardingStep }) {
  const original = getUt2RoleDraft(id)
  const [draft, setDraft] = useState<Ut2RoleDraft>(() => original ?? {
    id, name: '', activityName: '', kind: 'exercise', timeSlot: 'morning', companionName: null,
  })
  const [custom, setCustom] = useState(Boolean(original && original.activityName !== suggestUt2ActivityName(original.name, original.kind)))
  const [touched, setTouched] = useState(false)
  const [errors, setErrors] = useState<Ut2ValidationIssue[]>([])
  const issues = validateUt2RoleDraft(draft, getUt2RoleDraft(id === 'role-a' ? 'role-b' : 'role-a'))
  function setRoleContext(change: Partial<Pick<Ut2RoleDraft, 'name' | 'kind'>>) {
    setDraft(current => {
      const updated = { ...current, ...change }
      return custom ? updated : { ...updated, activityName: suggestUt2ActivityName(updated.name, updated.kind) }
    })
  }
  function advance() {
    const result = saveUt2Role(draft)
    setErrors(result)
    if (!result.length) saveUt2Position({ screen: 'onboarding', step: next })
  }
  return <>
    <h1>{id === 'role-a' ? '첫 번째 역할을 만들어요' : '두 번째 역할을 만들어요'}</h1>
    <p>오늘 내가 오가는 두 역할을 적어요. 함께하는 사람은 별명을 쓸 수 있어요.</p>
    <form className={styles.fields} onSubmit={(event: FormEvent) => { event.preventDefault(); if (!issues.length) advance() }} onKeyDown={event => {
      if (event.key === 'Enter' && event.target instanceof HTMLInputElement && !event.nativeEvent.isComposing) {
        event.preventDefault()
        if (!issues.length) advance()
      }
    }}>
      <Card as="div" size="lg">
      <label className={styles.field}>역할 이름 <small>{UT2_TEXT_LIMITS.roleName}자 이내</small>
        <input value={draft.name} placeholder="예: 수영" onBlur={() => setTouched(true)} onChange={e => setRoleContext({ name: e.target.value })} />
      </label>
      <label className={styles.field}>역할 종류
        <SelectControl value={draft.kind} onChange={e => setRoleContext({ kind: e.target.value as Ut2RoleDraft['kind'] })}>
          {UT2_ROLE_KINDS.map(kind => <option value={kind.id} key={kind.id}>{kind.label}</option>)}
        </SelectControl>
      </label>
      <label className={styles.field}>활동 이름 <small>{UT2_TEXT_LIMITS.activityName}자 이내 · 수정 가능</small>
        <input value={draft.activityName} onBlur={() => setTouched(true)} onChange={e => { setCustom(true); setDraft({ ...draft, activityName: e.target.value }) }} />
      </label>
      <label className={styles.field}>활동 시각
        <SelectControl value={draft.timeSlot} onChange={e => setDraft({ ...draft, timeSlot: e.target.value as Ut2RoleDraft['timeSlot'] })}>
          {UT2_TIME_SLOTS.map(slot => <option value={slot.id} key={slot.id}>{slot.label} · {slot.time}</option>)}
        </SelectControl>
      </label>
      <label className={styles.field}>함께하는 사람 <small>선택 · {UT2_TEXT_LIMITS.companionName}자 이내</small>
        <input value={draft.companionName ?? ''} onChange={e => setDraft({ ...draft, companionName: e.target.value })} />
      </label>
      </Card>
      <Issues issues={errors.length ? errors : touched ? issues : issues.filter(issue => issue.code === 'tooLong' || issue.code === 'duplicateName')} />
      <Ut2FixedFooter><Button fullWidth onClick={advance} disabled={issues.length > 0}>다음</Button></Ut2FixedFooter>
    </form>
  </>
}

function ActionsForm() {
  const [selected, setSelected] = useState<Record<Ut2RoleId, Ut2ActionKind[]>>(() => ({
    'role-a': getUt2Role('role-a')?.actions ?? [],
    'role-b': getUt2Role('role-b')?.actions ?? [],
  }))
  const [errors, setErrors] = useState<Ut2ValidationIssue[]>([])
  const canSave = UT2_ROLE_IDS.every(id => validateUt2Actions(selected[id]).length === 0)
  function toggle(id: Ut2RoleId, action: Ut2ActionKind) {
    setSelected(current => {
      const list = current[id]
      return { ...current, [id]: list.includes(action) ? list.filter(value => value !== action) : list.length < 2 ? [...list, action] : list }
    })
  }
  function next() {
    const issues = UT2_ROLE_IDS.flatMap(id => saveUt2Actions(id, selected[id]))
    setErrors(issues)
    if (!issues.length) saveUt2Position({ screen: 'onboarding', step: 'conditions' })
  }
  return <>
    <h1>역할마다 액션을 두 개 골라요</h1>
    <ul className={styles.actionGuide} aria-label="액션 안내">
      {UT2_ACTIONS.map(action => <li key={action.id}>
        <ActionIcon action={action.id} size={20} aria-hidden="true" />
        <strong>{action.label}</strong>
        <span>{actionDescriptions[action.id]}</span>
      </li>)}
    </ul>
    {UT2_ROLE_IDS.map(id => <Card as="div" key={id} size="lg"><fieldset className={styles.group}>
      <legend><RoleBadge id={id}>{getUt2RoleDraft(id)?.name} · {selected[id].length}/2</RoleBadge></legend>
      <div className={styles.actionChoices}>
        {UT2_ACTIONS.map(action => <Choice key={action.id} pressed={selected[id].includes(action.id)} disabled={selected[id].length === 2 && !selected[id].includes(action.id)} onClick={() => toggle(id, action.id)}>
          <ActionIcon action={action.id} size={20} aria-hidden="true" />
          {action.label}
        </Choice>)}
      </div>
    </fieldset></Card>)}
    <Issues issues={errors} />
    <Ut2FixedFooter><Button fullWidth disabled={!canSave} onClick={next}>다음</Button></Ut2FixedFooter>
  </>
}

function options(id: Ut2RoleId, action: Ut2ActionKind): { label: string; value: Ut2ActionCondition }[] {
  switch (action) {
    case 'reschedule': return getUt2ReasonChoices(id).map(reason => ({ label: reason, value: { action, reason } }))
    case 'choose': return UT2_CHOOSE_PRIORITIES.map(item => ({ label: item.label, value: { action, priority: item.id } }))
    case 'notify': return getUt2RecipientChoices(id).map(choice => ({ label: choice.recipient, value: { action, ...choice } }))
    case 'checklist': return UT2_CHECKLIST_TIMINGS.map(item => ({ label: item.label, value: { action, timing: item.id } }))
  }
}

function ConditionsForm() {
  const [conditions, setConditions] = useState<Conditions>(() => Object.fromEntries(getUt2Cards().map(card => [card.id, card.condition])))
  const [errors, setErrors] = useState<Ut2ValidationIssue[]>([])
  const actions = Object.fromEntries(UT2_ROLE_IDS.map(id => [id, getUt2Role(id)?.actions ?? []]))
  function next() {
    const issues = saveUt2Conditions(conditions)
    setErrors(issues)
    if (!issues.length) saveUt2Position({ screen: 'schedule' })
  }
  return <>
    <h1>액션을 할 때 필요한 조건을 골라요</h1>
    <p>선택한 조건을 바탕으로 다음 화면이 달라져요.</p>
    {UT2_ROLE_IDS.map(id => {
      const role = getUt2Role(id)
      return <Card as="div" key={id} size="lg"><fieldset className={styles.group}>
        <legend><RoleBadge id={id}>{role?.name}</RoleBadge></legend>
        {role?.actions.map(action => {
          const cardId: Ut2CardId = `${id}:${action}`
          const choices = options(id, action)
          const selected = choices.findIndex(choice => JSON.stringify(choice.value) === JSON.stringify(conditions[cardId]))
          return <label className={styles.field} key={cardId}>
            {actionLabel(action)} · {{ reschedule: '바꾸는 이유', choose: '중요한 조건', notify: '받는 사람', checklist: '챙기는 시점' }[action]}
            <SelectControl value={selected < 0 ? '' : selected} onChange={e => {
              const choice = choices[Number(e.target.value)]
              if (choice) setConditions(current => ({ ...current, [cardId]: choice.value }))
            }}>
              <option value="" disabled>선택해 주세요</option>
              {choices.map((choice, index) => <option key={index} value={index}>{choice.label}</option>)}
            </SelectControl>
          </label>
        })}
      </fieldset></Card>
    })}
    <Issues issues={errors} />
    <Ut2FixedFooter><Button fullWidth disabled={validateUt2Conditions(actions, conditions).length > 0} onClick={next}>오늘의 일정 보기</Button></Ut2FixedFooter>
  </>
}

export function Ut2Onboarding({ step }: { step: Ut2OnboardingStep }) {
  const index = steps.indexOf(step)
  return <>
    <Steps label="시작 설정" value={index + 1} total={steps.length} />
    {step === 'roleA' || step === 'roleB'
      ? <RoleForm key={step} id={step === 'roleA' ? 'role-a' : 'role-b'} next={step === 'roleA' ? 'roleB' : 'actions'} />
      : step === 'actions' ? <ActionsForm /> : <ConditionsForm />}
  </>
}
