// CROXER 2차 UT 생성형 UI 체험 저장·조회 함수
// 모든 2차 화면은 이 파일의 함수로만 2차 데이터를 읽고 쓴다(docs/dev-guide.md '2차 UT 체험 데이터').
// - 세션은 브라우저 저장소의 2차 전용 키 하나에만 저장한다. 1차 세션(utStore.ts)과 섞지 않는다.
// - MAZE로 참가자가 각자 기기에서 진행하므로 다른 기기 연결과 진행자 초기화는 두지 않는다.
// - 입력 검증 규칙은 ut2Validation.ts 한 곳에 있다. 저장 함수가 최종으로 검증한다.
// - 값마다 저장 함수를 부르는 곳이 정해져 있다(개발 가이드 '저장 함수를 부르는 곳').

import { UT2_KIND_DEFAULTS, UT2_ROLE_DICTIONARY, type Ut2KindDefaults } from './ut2RoleDictionary'
import {
  UT2_ROLE_IDS,
  type Ut2ChoosePriority,
  type Ut2PlaceOptionId,
  type Ut2RescheduleOptionId,
  type Ut2ActionCondition,
  type Ut2ActionKind,
  type Ut2BlockInput,
  type Ut2BlockProgress,
  type Ut2BlockResult,
  type Ut2CardId,
  type Ut2CarryOver,
  type Ut2Position,
  type Ut2RoleDictionaryEntry,
  type Ut2RoleDraft,
  type Ut2RoleId,
  type Ut2RoleKind,
  type Ut2RoleProfile,
  type Ut2ScheduleCard,
  type Ut2Session,
} from './ut2Types'
import {
  getUt2CardIds,
  normalizeUt2RoleDraft,
  validateUt2Actions,
  validateUt2Conditions,
  validateUt2RoleDraft,
  type Ut2ValidationIssue,
} from './ut2Validation'
import { startUt2Analytics } from './ut2Analytics'

export const UT2_STORAGE_KEY = 'croxer-ut2-session'
/** 저장 형식이 바뀌면 올린다. 다른 값으로 저장된 세션은 버리고 처음부터 시작한다 */
const UT2_SESSION_VERSION = 'ut2-v3'

// ── 세션 읽기·쓰기 ───────────────────────────────────
function createInitialSession(): Ut2Session {
  const now = new Date().toISOString()
  return {
    version: UT2_SESSION_VERSION,
    startedAt: now,
    updatedAt: now,
    roles: {},
    roleActions: {},
    conditions: {},
    cardOrder: [],
    isOrderConfirmed: false,
    cardStatus: {},
    blockProgress: {},
    results: {},
    position: { screen: 'onboarding', step: 'roleA' },
  }
}

/**
 * 개발용 미리보기 페이지(블록 갤러리 등)는 index.html의 <html data-ut2-storage="memory">로 표시한다.
 * 이런 페이지는 브라우저 저장소를 읽거나 쓰지 않고 다른 탭의 변경도 받지 않아, 같은 주소에서 테스트 중인 앱 세션을 건드리지 않는다
 */
const isMemoryOnly = typeof document !== 'undefined' && document.documentElement.dataset.ut2Storage === 'memory'

function storageArea(): Storage | null {
  if (isMemoryOnly) return null
  try {
    return typeof window === 'undefined' ? null : window.localStorage
  } catch {
    return null
  }
}

function parseStoredSession(raw: string | null | undefined): Ut2Session | null {
  if (!raw) return null
  try {
    const parsed = JSON.parse(raw) as Ut2Session
    return parsed.version === UT2_SESSION_VERSION ? parsed : null
  } catch {
    return null
  }
}

function writeStoredSession(next: Ut2Session) {
  try {
    storageArea()?.setItem(UT2_STORAGE_KEY, JSON.stringify(next))
  } catch {
    // 저장소를 쓸 수 없는 환경에서는 메모리 상태만 유지한다
  }
}

let session: Ut2Session = parseStoredSession(storageArea()?.getItem(UT2_STORAGE_KEY)) ?? createInitialSession()
const listeners = new Set<() => void>()

function notify() {
  listeners.forEach((listener) => listener())
}

function commit(update: (current: Ut2Session) => Ut2Session) {
  session = { ...update(session), updatedAt: new Date().toISOString() }
  writeStoredSession(session)
  notify()
}

// 같은 브라우저의 다른 탭에서 바꾼 세션을 반영한다. 받은 값은 이미 저장소에 있으므로 다시 쓰지 않는다
if (typeof window !== 'undefined' && !isMemoryOnly) {
  window.addEventListener('storage', (event) => {
    if (event.key !== UT2_STORAGE_KEY) return
    session = parseStoredSession(event.newValue) ?? createInitialSession()
    notify()
  })
}

/** 세션이 바뀔 때마다 listener를 부른다. 반환값을 부르면 구독을 끝낸다. 화면에서는 보통 useUt2Session()을 쓴다 */
export function subscribeUt2Session(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

// ── 익명 참가자 번호 ─────────────────────────────────
// 설문 결과(Firebase)와 Clarity 녹화를 같은 사람으로 이어 보기 위한 무작위 번호. 이름 같은 개인정보와 상관없다.
// 세션이 새로 시작되면(startedAt이 바뀌면) 새 번호를 만든다. 같은 기기를 여러 참가자가 이어 써도 섞이지 않게 하려는 것
const PARTICIPANT_KEY = 'croxer-ut2-participant'
let memoryParticipant: { id: string; startedAt: string } | null = null

function createParticipantId(): string {
  const alphabet = 'abcdefghijklmnopqrstuvwxyz0123456789'
  const bytes = new Uint8Array(10)
  crypto.getRandomValues(bytes)
  return Array.from(bytes, (byte) => alphabet[byte % alphabet.length]).join('')
}

/** 지금 세션의 익명 참가자 번호(영문 소문자·숫자 10자). 예: k3f9q0zt2m */
export function getUt2ParticipantId(): string {
  const storage = storageArea()
  let stored = memoryParticipant
  try {
    const raw = storage?.getItem(PARTICIPANT_KEY)
    if (raw) stored = JSON.parse(raw) as { id: string; startedAt: string }
  } catch {
    // 읽지 못하면 새로 만든다
  }
  if (stored && stored.startedAt === session.startedAt && /^[a-z0-9]{10}$/.test(stored.id)) return stored.id
  const next = { id: createParticipantId(), startedAt: session.startedAt }
  memoryParticipant = next
  try {
    storage?.setItem(PARTICIPANT_KEY, JSON.stringify(next))
  } catch {
    // 저장소를 쓸 수 없으면 이 탭에서만 같은 번호를 쓴다
  }
  return next.id
}

// 2차 참가자 화면에서 Clarity 기록을 켠다(설정이 없거나 1차·검토·미리보기 화면이면 아무 일도 하지 않는다)
startUt2Analytics({ getPosition: () => session.position, subscribe: subscribeUt2Session, getParticipantId: getUt2ParticipantId })

/** 현재 세션 값. 화면에서는 이 값의 필드를 직접 읽지 말고 아래 조회 함수를 쓴다 */
export function getUt2Session(): Ut2Session {
  return session
}

// ── 내부 도움 함수 ───────────────────────────────────
function splitCardId(cardId: Ut2CardId): { roleId: Ut2RoleId; action: Ut2ActionKind } {
  const [roleId, action] = cardId.split(':') as [Ut2RoleId, Ut2ActionKind]
  return { roleId, action }
}

function otherRoleId(roleId: Ut2RoleId): Ut2RoleId {
  return roleId === 'role-a' ? 'role-b' : 'role-a'
}

/** 사전 찾기용. 공백을 모두 지우고 대소문자를 무시한다(예: '수영 강습'과 '수영강습'은 같다) */
function dictionaryKey(text: string): string {
  return text.replace(/\s+/g, '').toLowerCase()
}

function findDictionaryEntry(roleName: string): Ut2RoleDictionaryEntry | null {
  const key = dictionaryKey(roleName)
  if (key === '') return null
  return UT2_ROLE_DICTIONARY.find((entry) => [entry.name, ...entry.aliases].some((name) => dictionaryKey(name) === key)) ?? null
}

function currentCardIds(current: Ut2Session = session): Ut2CardId[] {
  return getUt2CardIds(current.roleActions)
}

function isSameCardSet(a: readonly Ut2CardId[], b: readonly Ut2CardId[]) {
  return a.length === b.length && new Set(a).size === a.length && a.every((id) => b.includes(id))
}

/** 다음에 할 카드. 정한 순서에서 아직 끝나지 않은 첫 카드 */
function findNextCardId(current: Ut2Session = session): Ut2CardId | null {
  return current.cardOrder.find((id) => current.cardStatus[id] !== 'done') ?? null
}

/** 카드 네 장을 만들 준비(역할·액션·조건)가 끝났는지 */
function areCardsReady(current: Ut2Session = session) {
  const ids = currentCardIds(current)
  return (
    ids.length === 4 &&
    UT2_ROLE_IDS.every((roleId) => current.roles[roleId]) &&
    validateUt2Conditions(current.roleActions, current.conditions).length === 0 &&
    isSameCardSet(current.cardOrder, ids)
  )
}

// ── 역할 사전 단어 ───────────────────────────────────
/** 역할 하나에 쓰는 사전 단어. 사전에 없는 역할이면 종류 기본값을 쓴다 */
export interface Ut2RoleWords extends Ut2KindDefaults {
  /** 사전에서 찾았으면 true, 종류 기본값이면 false */
  isFromDictionary: boolean
}

/** 역할 이름·종류로 사전 단어를 찾는다. 세션을 읽지 않아 블록과 갤러리에서도 쓴다 */
export function getUt2WordsForRole(role: Pick<Ut2RoleDraft, 'name' | 'kind'>): Ut2RoleWords {
  return wordsFor(role.name, role.kind)
}

function wordsFor(roleName: string, kind: Ut2RoleKind): Ut2RoleWords {
  const entry = findDictionaryEntry(roleName)
  const source: Ut2KindDefaults = entry ?? UT2_KIND_DEFAULTS[kind]
  return {
    placeWord: source.placeWord,
    placeExample: source.placeExample,
    counterpart: source.counterpart,
    reasons: [...source.reasons],
    items: [...source.items],
    firstVisitItems: [...source.firstVisitItems],
    isFromDictionary: entry !== null,
  }
}

/** 저장된 역할의 사전 단어(장소 단어·장소 예시·상대 호칭·이유 후보·챙길 항목). 역할을 저장하기 전이면 null */
export function getUt2RoleWords(roleId: Ut2RoleId): Ut2RoleWords | null {
  const role = session.roles[roleId]
  return role ? wordsFor(role.name, role.kind) : null
}

/** 온보딩 활동 이름 자동 제안. 사전에 있으면 대표 활동 이름, 없으면 역할 이름을 그대로 쓴다 */
export function suggestUt2ActivityName(roleName: string, _kind: Ut2RoleKind): string {
  return findDictionaryEntry(roleName)?.activityName ?? roleName.trim()
}

/** 바꾸기 조건의 이유 후보 세 개. 역할을 저장하기 전이면 빈 배열 */
export function getUt2ReasonChoices(roleId: Ut2RoleId): string[] {
  return getUt2RoleWords(roleId)?.reasons ?? []
}

export type Ut2RecipientChoice = Omit<Extract<Ut2ActionCondition, { action: 'notify' }>, 'action'>

/** 알리기 조건의 받는 사람 후보. 함께하는 사람이 있으면 먼저, 그다음 사전의 상대 호칭. 역할을 저장하기 전이면 빈 배열 */
export function getUt2RecipientChoices(roleId: Ut2RoleId): Ut2RecipientChoice[] {
  const role = session.roles[roleId]
  if (!role) return []
  const choices: Ut2RecipientChoice[] = []
  if (role.companionName) choices.push({ recipient: role.companionName, recipientKind: 'companion' })
  choices.push({ recipient: wordsFor(role.name, role.kind).counterpart, recipientKind: 'counterpart' })
  return choices
}

// ── 온보딩 ─────────────────────────────────────────
/** 온보딩 1·2화면에서 저장한 역할(액션 전). 아직 없으면 null */
export function getUt2RoleDraft(roleId: Ut2RoleId): Ut2RoleDraft | null {
  return session.roles[roleId] ?? null
}

/** 액션까지 고른 완성된 역할. 액션을 아직 저장하지 않았으면 null */
export function getUt2Role(roleId: Ut2RoleId): Ut2RoleProfile | null {
  const draft = session.roles[roleId]
  const actions = session.roleActions[roleId]
  return draft && actions ? { ...draft, actions: [actions[0], actions[1]] } : null
}

/**
 * 온보딩 1·2화면 저장. 검증에 걸리면 저장하지 않고 오류 목록을 돌려준다(빈 배열이면 저장됨).
 * 저장 전에 앞뒤 공백을 지우고, 빈 함께하는 사람은 null로 바꾼다.
 * 뒤로 가서 이름·종류·함께하는 사람을 바꾸면 그 단어로 고른 바꾸기 이유·알리기 받는 사람 조건은 지운다.
 */
export function saveUt2Role(draft: Ut2RoleDraft): Ut2ValidationIssue[] {
  if (session.isOrderConfirmed) return []
  const issues = validateUt2RoleDraft(draft, session.roles[otherRoleId(draft.id)] ?? null)
  if (issues.length > 0) return issues
  const next = normalizeUt2RoleDraft(draft)
  commit((current) => {
    const previous = current.roles[next.id]
    const wordsChanged =
      previous !== undefined &&
      (previous.name !== next.name || previous.kind !== next.kind || previous.companionName !== next.companionName)
    const conditions = { ...current.conditions }
    if (wordsChanged) {
      delete conditions[`${next.id}:reschedule`]
      delete conditions[`${next.id}:notify`]
    }
    return { ...current, roles: { ...current.roles, [next.id]: next }, conditions }
  })
  return []
}

/**
 * 온보딩 3화면 저장. 한 역할의 액션 두 개. 검증에 걸리면 저장하지 않고 오류 목록을 돌려준다.
 * 역할을 먼저 저장해야 한다(없으면 역할 이름 required). 액션이 바뀌면 빠진 카드의 조건은 지운다.
 */
export function saveUt2Actions(roleId: Ut2RoleId, actions: readonly Ut2ActionKind[]): Ut2ValidationIssue[] {
  if (session.isOrderConfirmed) return []
  if (!session.roles[roleId]) return [{ field: 'name', code: 'required' }]
  const issues = validateUt2Actions(actions)
  if (issues.length > 0) return issues
  commit((current) => {
    const roleActions = { ...current.roleActions, [roleId]: [actions[0], actions[1]] as [Ut2ActionKind, Ut2ActionKind] }
    const keep = new Set(getUt2CardIds(roleActions))
    const conditions = Object.fromEntries(
      Object.entries(current.conditions).filter(([cardId]) => keep.has(cardId as Ut2CardId)),
    ) as Ut2Session['conditions']
    return { ...current, roleActions, conditions }
  })
  return []
}

/**
 * 온보딩 4화면 저장. 카드 목록은 화면이 넘긴 값이 아니라 세션에 저장된 역할별 액션에서 만든다.
 * 검증에 걸리면 저장하지 않고 오류 목록을 돌려준다. 저장되면 카드 순서를 역할 A 두 장, 역할 B 두 장으로 정한다.
 */
export function saveUt2Conditions(conditions: Partial<Record<Ut2CardId, Ut2ActionCondition>>): Ut2ValidationIssue[] {
  if (session.isOrderConfirmed) return []
  const issues = validateUt2Conditions(session.roleActions, conditions)
  if (issues.length > 0) return issues
  commit((current) => {
    const ids = currentCardIds(current)
    const picked = Object.fromEntries(ids.map((id) => [id, conditions[id]])) as Ut2Session['conditions']
    return {
      ...current,
      conditions: picked,
      cardOrder: isSameCardSet(current.cardOrder, ids) ? current.cardOrder : ids,
      cardStatus: Object.fromEntries(ids.map((id) => [id, 'waiting'])) as Ut2Session['cardStatus'],
    }
  })
  return []
}

// ── 오늘의 일정 ──────────────────────────────────
/** 정한 순서대로 카드 네 장. 온보딩을 마치기 전이면 빈 배열 */
export function getUt2Cards(): Ut2ScheduleCard[] {
  if (!areCardsReady()) return []
  return session.cardOrder.map((id, index) => {
    const { roleId, action } = splitCardId(id)
    return {
      id,
      roleId,
      action,
      condition: session.conditions[id] as Ut2ActionCondition,
      status: session.cardStatus[id] ?? 'waiting',
      position: index + 1,
    }
  })
}

/** 오늘의 일정에서 바꾼 순서 저장. 지금 카드 네 장을 빠짐없이 한 번씩 넘겨야 하고, 확정한 뒤에는 바꿀 수 없다 */
export function saveUt2CardOrder(order: readonly Ut2CardId[]): boolean {
  if (session.isOrderConfirmed || !areCardsReady() || !isSameCardSet(order, currentCardIds())) return false
  commit((current) => ({ ...current, cardOrder: [...order] }))
  return true
}

/** 순서 확정. 첫 카드를 진행 중으로 바꾸고 액션 화면으로 위치를 옮긴 뒤 그 카드 ID를 돌려준다. 준비가 안 됐으면 null */
export function confirmUt2Order(): Ut2CardId | null {
  if (session.isOrderConfirmed) return findNextCardId()
  if (!areCardsReady()) return null
  const first = session.cardOrder[0]
  commit((current) => ({
    ...current,
    isOrderConfirmed: true,
    cardStatus: { ...current.cardStatus, [first]: 'in_progress' },
    position: { screen: 'action', cardId: first },
  }))
  return first
}

// ── 액션 화면·핵심 블록 ──────────────────────────────
/**
 * 고정 틀이 핵심 블록에 넘길 값. 같은 역할에서 앞서 끝난 카드의 넘길 값(carryOvers)과
 * 홈에 갔다 왔을 때 복원할 단계·중간 선택(resume)을 함께 담는다. 카드가 없으면 null
 */
export function getUt2BlockInput(cardId: Ut2CardId): Ut2BlockInput | null {
  const card = getUt2Cards().find((item) => item.id === cardId)
  const role = card ? getUt2Role(card.roleId) : null
  if (!card || !role) return null
  const carryOvers = session.cardOrder
    .filter((id) => id !== cardId && splitCardId(id).roleId === card.roleId)
    .map((id) => session.results[id]?.carryOver ?? null)
    .filter((value): value is Ut2CarryOver => value !== null)
  return { card, role, carryOvers, resume: session.blockProgress[cardId] ?? null }
}

/** 블록 안 단계나 중간 선택이 바뀔 때마다 블록이 부른다. 끝난 카드이거나 액션이 맞지 않으면 저장하지 않는다 */
export function saveUt2BlockProgress(cardId: Ut2CardId, progress: Ut2BlockProgress): boolean {
  if (!session.isOrderConfirmed || !session.cardOrder.includes(cardId)) return false
  if (session.cardStatus[cardId] === 'done' || progress.draft.action !== splitCardId(cardId).action) return false
  commit((current) => ({ ...current, blockProgress: { ...current.blockProgress, [cardId]: progress } }))
  return true
}

/** completeUt2Card에 넘기는 값. 끝난 시각은 저장 함수가 찍는다 */
export type Ut2BlockResultInput = Omit<Ut2BlockResult, 'completedAt'>

/**
 * 블록이 끝날 때 한 번 부른다. 카드를 끝냄으로 바꾸고 결과를 저장한 뒤,
 * 다음 카드가 있으면 전환 화면, 없으면 끝남으로 위치를 옮기고 다음 카드 ID(없으면 null)를 돌려준다.
 * 이미 끝난 카드를 다시 넘기면(두 번 누름) 결과를 바꾸지 않고 다음 카드 ID만 돌려준다.
 * 넘길 값(carryOver)은 바꾸기·고르기 카드에서 그 액션의 값만 저장한다.
 */
export function completeUt2Card(result: Ut2BlockResultInput): Ut2CardId | null {
  const { cardId } = result
  if (!session.isOrderConfirmed || !session.cardOrder.includes(cardId)) {
    console.warn(`[CROXER] 일정에 없는 카드라 끝낼 수 없어요: ${cardId}`)
    return null
  }
  if (session.cardStatus[cardId] === 'done') return findNextCardId()
  const { action } = splitCardId(cardId)
  let carryOver = result.carryOver
  if (carryOver && carryOver.action !== action) {
    console.warn(`[CROXER] ${cardId}의 넘길 값은 ${action} 결과여야 해요. 넘길 값은 저장하지 않았어요.`)
    carryOver = null
  }
  commit((current) => {
    const cardStatus = { ...current.cardStatus, [cardId]: 'done' as const }
    const blockProgress = { ...current.blockProgress }
    delete blockProgress[cardId]
    const next = { ...current, cardStatus, blockProgress }
    const nextCardId = findNextCardId(next)
    return {
      ...next,
      results: { ...current.results, [cardId]: { ...result, carryOver, completedAt: new Date().toISOString() } },
      position: nextCardId ? { screen: 'transition', finishedCardId: cardId } : { screen: 'finished' },
    }
  })
  return findNextCardId()
}

// ── 전환 화면·홈 ────────────────────────────────────
/** 참가자가 멈춘 곳. 홈의 '이어서 하기'는 이 위치로 돌아간다. 홈에 들어가는 것만으로는 바뀌지 않는다 */
export function getUt2Position(): Ut2Position {
  return session.position
}

/**
 * 화면을 옮길 때 고정 틀·전환 화면·온보딩·일정 화면이 부른다. 흐름에 맞지 않는 위치면 저장하지 않고 false.
 * - action: 순서 확정 뒤, 다음에 할 카드로만 갈 수 있다. 그 카드를 진행 중으로 바꾼다
 * - transition: 끝난 카드의 전환 화면만
 * - finished: 네 장을 모두 끝낸 뒤에만
 * - onboarding·schedule: 순서 확정 전에만
 */
export function saveUt2Position(position: Ut2Position): boolean {
  const confirmed = session.isOrderConfirmed
  switch (position.screen) {
    case 'onboarding':
    case 'schedule':
      if (confirmed) return false
      break
    case 'action':
      if (!confirmed || position.cardId !== findNextCardId()) return false
      break
    case 'transition':
      if (session.cardStatus[position.finishedCardId] !== 'done') return false
      break
    case 'finished':
      if (!confirmed || findNextCardId() !== null) return false
      break
  }
  commit((current) => ({
    ...current,
    position,
    cardStatus:
      position.screen === 'action' ? { ...current.cardStatus, [position.cardId]: 'in_progress' } : current.cardStatus,
  }))
  return true
}

/** 끝난 카드의 결과. 아직 끝나지 않았으면 null */
export function getUt2Result(cardId: Ut2CardId): Ut2BlockResult | null {
  return session.results[cardId] ?? null
}

export interface Ut2Progress {
  /** 끝난 카드 수 */
  doneCount: number
  /** 전체 카드 수. 온보딩을 마치기 전이면 0 */
  total: number
  /** 다음에 할 카드. 다 끝났거나 순서를 정하기 전이면 null */
  nextCardId: Ut2CardId | null
}

/** 홈·전환 화면의 진행 표시 */
export function getUt2Progress(): Ut2Progress {
  const cards = getUt2Cards()
  return {
    doneCount: cards.filter((card) => card.status === 'done').length,
    total: cards.length,
    nextCardId: cards.length > 0 ? findNextCardId() : null,
  }
}

/** 역할의 활동 시각 문구. 예: 07:00 */
export function getUt2RoleTime(roleId: Ut2RoleId): string | null {
  const role = session.roles[roleId]
  return role ? getUt2TimeOfRole(role) : null
}

// ── 블록 선택지 (바꾸기·고르기) ─────────────────────────
// 세션을 읽지 않고 역할 값만으로 계산한다. 블록과 갤러리가 같은 값을 쓴다.

/** 역할의 활동 시각. 저장된 'HH:MM'을 그대로 돌려준다. 예: 06:30 */
export function getUt2TimeOfRole(role: Pick<Ut2RoleDraft, 'time'>): string {
  return role.time
}

/** 'HH:MM'에 시간을 더한다. 자정을 넘으면 null(오늘 안에 없는 시각) */
function addHoursToday(time: string, hours: number): string | null {
  const [hour, minute] = time.split(':').map(Number)
  const total = hour * 60 + minute + hours * 60
  if (!Number.isFinite(total) || total >= 24 * 60) return null
  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`
}

export interface Ut2RescheduleChoice {
  id: Ut2RescheduleOptionId
  /** 선택지 카드 문구. 예: 내일 같은 시각 07:00 */
  label: string
  /** 바뀐 뒤 값. 전후 비교·결과 한 줄·알리기에 쓴다. 예: 내일 07:00 */
  toLabel: string
}

/** 그날 하루 장소를 못 쓰는 이유. 이때는 "오늘 늦게"가 말이 안 된다. 예: 정기 휴관, 스튜디오 휴무, 탐방로 통제 */
const CLOSED_DAY_WORDS = /휴관|휴무|휴장|휴강|휴업|통제|폐쇄|공사/

export function isUt2ClosedDayReason(reason: string): boolean {
  return CLOSED_DAY_WORDS.test(reason)
}

/** 오늘 늦게는 원래 시각에서 이만큼 뒤 */
const LATER_HOURS = 3

/**
 * 바꾸기 2단계 대안 세 개. 오늘 늦게는 원래 시각에서 3시간 뒤.
 * 이유가 휴관·휴무·통제처럼 그날 하루 못 가는 것이거나, 3시간 뒤가 자정을 넘으면(원래 시각 21:00 이후)
 * 오늘 늦게를 빼고 내일·모레·토요일 순서로 준다. 예: 20:30 → 오늘 늦게 23:30, 21:00 → 내일·모레·토요일
 */
export function getUt2RescheduleChoices(role: Pick<Ut2RoleDraft, 'time'>, reason = ''): Ut2RescheduleChoice[] {
  const time = getUt2TimeOfRole(role)
  const tomorrow: Ut2RescheduleChoice = { id: 'tomorrow', label: `내일 같은 시각 ${time}`, toLabel: `내일 ${time}` }
  const saturday: Ut2RescheduleChoice = { id: 'saturday', label: '이번 토요일 10:00', toLabel: '이번 토요일 10:00' }
  const later = addHoursToday(time, LATER_HOURS)
  if (isUt2ClosedDayReason(reason) || later === null) {
    return [tomorrow, { id: 'dayAfter', label: `모레 같은 시각 ${time}`, toLabel: `모레 ${time}` }, saturday]
  }
  return [{ id: 'later', label: `오늘 늦게 ${later}`, toLabel: `오늘 ${later}` }, tomorrow, saturday]
}

export interface Ut2PlaceChoice {
  id: Ut2PlaceOptionId
  /** 장소 단어 + A·B·C. 예: 합주실 A */
  name: string
  /** 비교 수치(표시용 문구). 예시 값이며 실제 장소 정보가 아니다 */
  distance: string
  roomy: string
  cost: string
  /** 참가자가 고른 우선순위에 맞는 후보 */
  isRecommended: boolean
}

/** 후보마다 한 가지가 뛰어나다. A 가까움, B 비용, C 여유. 고른 우선순위에 맞는 후보를 추천한다 */
const PLACE_PROFILES: readonly { id: Ut2PlaceOptionId; letter: string; distance: string; roomy: string; cost: string; bestAt: Ut2ChoosePriority }[] = [
  { id: 'a', letter: 'A', distance: '350m', roomy: '보통', cost: '1.2만원', bestAt: 'near' },
  { id: 'b', letter: 'B', distance: '800m', roomy: '빠듯', cost: '8천원', bestAt: 'cheap' },
  { id: 'c', letter: 'C', distance: '1.2km', roomy: '넉넉', cost: '1만원', bestAt: 'roomy' },
]

/** 고르기 후보 세 개 */
export function getUt2PlaceChoices(role: Pick<Ut2RoleDraft, 'name' | 'kind'>, priority: Ut2ChoosePriority): Ut2PlaceChoice[] {
  const { placeWord } = getUt2WordsForRole(role)
  return PLACE_PROFILES.map((profile) => ({
    id: profile.id,
    name: `${placeWord} ${profile.letter}`,
    distance: profile.distance,
    roomy: profile.roomy,
    cost: profile.cost,
    isRecommended: profile.bestAt === priority,
  }))
}
