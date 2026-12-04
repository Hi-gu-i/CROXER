import { getRoles } from '../../data/utStore'
import { getUt2Progress, getUt2Role, getUt2RoleTime } from '../../data/ut2Store'
import { UT2_ROLE_IDS } from '../../data/ut2Types'
import { useUt2Session } from '../../data/useUt2Session'
import type { ReportTone } from './chartTheme'

export interface ReportRole {
  id: string
  name: string
  /** 그 역할의 대표 활동. 문장 속 '편집', '회의' 자리에 들어간다 */
  activity: string
  tone: ReportTone
  /** 체험에서 고른 활동 시각(예: '12:00'). 1차 가상 역할은 null */
  time: string | null
}

export interface ReportContext {
  /** 참가자가 만든 역할(2차는 A·B 두 개). 없으면 1차 가상 역할 세 개 */
  roles: ReportRole[]
  /** 문장에 쓰는 활동 이름 세 자리. 역할이 두 개면 세 번째는 첫 역할의 활동 */
  acts: [string, string, string]
  /** A/B를 고르는 기준값. 참가자마다 다르고 다시 들어와도 같다 */
  seed: string
  /** 2차 체험에서 오늘 끝낸 액션 수. 체험 전이면 null(가상 데이터 사용) */
  today: { done: number; total: number } | null
}

const UT1_TONES: Record<string, ReportTone> = {
  'role-leader': 'yellow',
  'role-editor': 'violet',
  'role-runner': 'mint',
}

/** 1차 가상 역할의 짧은 활동 이름(리포트 시안과 같은 말) */
const UT1_ACTIVITIES: Record<string, string> = {
  'role-leader': '회의',
  'role-editor': '편집',
  'role-runner': '러닝',
}

const UT2_TONES: ReportTone[] = ['yellow', 'violet']

/**
 * 리포트가 쓰는 역할 이름·활동·A/B 기준값.
 * 2차 체험(`?ut=2`)에서 역할을 만들었으면 그 이름을 쓰고, 아니면 1차 가상 역할을 쓴다.
 * 패턴 숫자는 2주 기록이 필요해서 리포트 폴더의 가상 데이터를 쓰고, 이름만 바뀐다.
 */
export function useReportContext(): ReportContext {
  const session = useUt2Session()
  const created = UT2_ROLE_IDS.flatMap((id) => {
    const role = getUt2Role(id)
    return role ? [role] : []
  })

  if (created.length > 0) {
    const roles = created.map((role, index) => ({
      id: role.id,
      name: role.name,
      activity: role.activityName,
      tone: UT2_TONES[index] ?? 'mint',
      time: getUt2RoleTime(role.id) || null,
    }))
    const progress = getUt2Progress()
    return {
      roles,
      acts: actsOf(roles),
      seed: session.startedAt,
      today: progress.total > 0 ? { done: progress.doneCount, total: progress.total } : null,
    }
  }

  const roles = getRoles().map((role) => ({
    id: role.id,
    name: role.name,
    activity: UT1_ACTIVITIES[role.id] ?? role.name,
    tone: UT1_TONES[role.id] ?? 'mint',
    time: null,
  }))
  return { roles, acts: actsOf(roles), seed: 'ut1', today: null }
}

/** 역할 시각의 시(0~23). 시각이 없으면 null */
export const hourOf = (role: ReportRole | undefined) => (role?.time ? Number(role.time.slice(0, 2)) : null)

function actsOf(roles: ReportRole[]): [string, string, string] {
  const first = roles[0]?.activity ?? '회의'
  return [first, roles[1]?.activity ?? '편집', roles[2]?.activity ?? first]
}

/** 자리마다 참가자별로 고정된 A/B. 같은 기준값이면 늘 같은 쪽이 나온다 */
export function pickVariant(seed: string, slotId: string): 'A' | 'B' {
  return hashOf(`${seed}:${slotId}`) % 2 === 0 ? 'A' : 'B'
}

/** 리포트 탭. 참가자에게는 세 탭을 합쳐 REPORT_SLOT_TOTAL자리가 보인다 */
const REPORT_KINDS = ['day', 'week', 'role']
const REPORT_SLOT_TOTAL = 4

/**
 * 탭마다 참가자에게 보여줄 자리. 세 탭에 한 자리씩 주고, 남는 한 자리는 무작위로 고른 탭 하나에 더 줘서
 * 일간·주간·역할을 합쳐 늘 4자리가 보인다(예: 1·2·1, 2·1·1).
 * 참가자 기준값과 역할 활동 이름으로 고르므로 활동이 다르면 다른 자리가, 같은 참가자가 다시 들어오면 같은 자리가 나온다.
 * 순서는 원래 자리 순서를 지킨다.
 */
export function pickSlots<T extends { id: string }>(ctx: ReportContext, kind: string, slots: T[]): T[] {
  const key = `${ctx.seed}:${ctx.roles.map((role) => role.activity).join('|')}`
  const extraKind = REPORT_KINDS[hashOf(`${key}:extra`) % REPORT_KINDS.length]
  const perTab = Math.floor(REPORT_SLOT_TOTAL / REPORT_KINDS.length)
  const count = Math.min(slots.length, perTab + (kind === extraKind ? REPORT_SLOT_TOTAL - perTab * REPORT_KINDS.length : 0))
  const chosen = new Set(
    slots
      .map((slot) => ({ id: slot.id, rank: hashOf(`${key}:${slot.id}`) }))
      .sort((a, b) => a.rank - b.rank)
      .slice(0, count)
      .map((item) => item.id),
  )
  return slots.filter((slot) => chosen.has(slot.id))
}

/** 같은 글자열이면 늘 같은 0 이상 정수. FNV-1a 뒤에 비트를 섞는다 */
function hashOf(text: string) {
  let hash = 2166136261
  for (const ch of text) {
    hash ^= ch.charCodeAt(0)
    hash = Math.imul(hash, 16777619)
  }
  // 마지막 비트만 보면 글자 수에 따라 거의 같은 값이 나와서, 비트를 한 번 섞은 뒤 고른다
  hash ^= hash >>> 16
  hash = Math.imul(hash, 0x85ebca6b)
  hash ^= hash >>> 13
  hash = Math.imul(hash, 0xc2b2ae35)
  hash ^= hash >>> 16
  return hash >>> 0
}

function hasFinalConsonant(word: string) {
  const code = word.trim().slice(-1).charCodeAt(0)
  if (code >= 0xac00 && code <= 0xd7a3) return (code - 0xac00) % 28 !== 0
  // 숫자·영문으로 끝나면 읽는 소리로 대강 판단한다
  return /[013678lmnLMN]$/.test(word.trim())
}

/** 역할·활동 이름 뒤 조사. topic('편집자') → '편집자는' */
export const topic = (word: string) => `${word}${hasFinalConsonant(word) ? '은' : '는'}`
export const subject = (word: string) => `${word}${hasFinalConsonant(word) ? '이' : '가'}`
export const object = (word: string) => `${word}${hasFinalConsonant(word) ? '을' : '를'}`
