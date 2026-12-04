// 조사 고르기. 앞 글자의 받침에 맞춰 을/를, 이/가, 은/는, 와/과, (으)로, (이)라 중 하나를 붙인다.
// 블록 문장 틀에서 참가자가 입력한 이름 뒤에 쓴다. 예: withJosa('수영', '을/를') → '수영을'

export type Ut2Josa = '을/를' | '이/가' | '은/는' | '와/과' | '(으)로' | '(이)라'

/** 숫자를 읽을 때 마지막 소리. 받침 있음(true)·ㄹ 받침('rieul')·없음(false) */
const DIGIT_SOUND: Record<string, boolean | 'rieul'> = {
  '0': true, // 영
  '1': 'rieul', // 일
  '2': false, // 이
  '3': true, // 삼
  '4': false, // 사
  '5': false, // 오
  '6': true, // 육
  '7': 'rieul', // 칠
  '8': 'rieul', // 팔
  '9': false, // 구
}

/** 마지막 글자의 받침. true 받침 있음, 'rieul' ㄹ 받침, false 받침 없음(영문 등 모르면 false) */
function finalSound(word: string): boolean | 'rieul' {
  const text = word.trim()
  // 시각은 분이 00이면 '7시'로 읽어 받침이 없고, 아니면 '6시 30분'으로 읽어 받침(ㄴ)이 있다
  const time = /\d{1,2}:(\d{2})$/.exec(text)
  if (time) return time[1] !== '00'
  const last = text.at(-1) ?? ''
  if (last in DIGIT_SOUND) return DIGIT_SOUND[last]
  const code = last.charCodeAt(0) - 0xac00
  if (code < 0 || code > 11171) return false
  const jong = code % 28
  if (jong === 0) return false
  return jong === 8 ? 'rieul' : true
}

export function withJosa(word: string, josa: Ut2Josa): string {
  const sound = finalSound(word)
  const has = sound !== false
  switch (josa) {
    case '을/를':
      return word + (has ? '을' : '를')
    case '이/가':
      return word + (has ? '이' : '가')
    case '은/는':
      return word + (has ? '은' : '는')
    case '와/과':
      return word + (has ? '과' : '와')
    case '(으)로':
      return word + (sound === true ? '으로' : '로')
    case '(이)라':
      return word + (has ? '이라' : '라')
  }
}
