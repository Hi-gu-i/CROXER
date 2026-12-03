// 액션 블록 컴포넌트 시트와 눈으로 비교하는 갤러리. 프레임 이름은 시트 이름 그대로 쓴다.
// 시트: 액션 블록 컴포넌트 시트(Claude Design). 프레임마다 아래 회색 글씨는 시트 메모와 같은 '틀 하단 버튼' 값이다.

import { useState, type ReactNode } from 'react'
import type { Ut2RoleId } from '../../../data/ut2Types'
import {
  Ut2BlockLayout,
  Ut2Chip,
  Ut2ChipGroup,
  Ut2CheckList,
  Ut2CheckRow,
  Ut2ListCaption,
  Ut2OptionCard,
  Ut2OptionList,
  Ut2ResultLine,
} from '../shared/BlockParts'
import styles from './ut2-block-gallery.module.css'

function Frame({ file, name, memo, children }: { file: string; name: string; memo?: string; children: ReactNode }) {
  return (
    <figure className={styles.frame}>
      <figcaption className={styles.name}>
        <span className={styles.file}>{file}</span> {name}
      </figcaption>
      <div className={styles.canvas}>
        {children}
        {memo && <p className={styles.memo}>{memo}</p>}
      </div>
    </figure>
  )
}

const noop = () => {}

/** 공통 / 뼈대 동작 예시: 고르면 하단 버튼이 활성으로 바뀌는지 본다 */
function LiveSkeleton() {
  const [selected, setSelected] = useState<string | null>(null)
  const [step, setStep] = useState(0)
  const options = ['오늘 늦게', '내일 같은 시각 07:00', '이번 토요일 10:00']
  return (
    <>
      <Ut2BlockLayout stepCount={3} step={step} title="언제로 옮길까요?">
        <Ut2OptionList label="옮길 시간">
          {options.map((option) => (
            <Ut2OptionCard key={option} label={option} roleId="role-a" isSelected={selected === option} onSelect={() => setSelected(option)} />
          ))}
        </Ut2OptionList>
      </Ut2BlockLayout>
      <div className={styles.fakeFooter}>
        <button type="button" disabled={selected === null} onClick={() => setStep((value) => (value + 1) % 3)}>
          다음
        </button>
        <span>틀 하단 버튼 자리(갤러리에서만 보임)</span>
      </div>
    </>
  )
}

function CheckDemo({ roleId }: { roleId: Ut2RoleId }) {
  const [checked, setChecked] = useState<number[]>([0, 2])
  const items = ['악기', '이어폰', '악보', '튜너']
  const toggle = (index: number) =>
    setChecked((current) => (current.includes(index) ? current.filter((value) => value !== index) : [...current, index]))
  return (
    <>
      <Ut2ListCaption>
        챙긴 것 {checked.length}/{items.length}
      </Ut2ListCaption>
      <Ut2CheckList label="준비물">
        {items.map((item, index) => (
          <Ut2CheckRow key={item} label={item} roleId={roleId} isChecked={checked.includes(index)} onToggle={() => toggle(index)} />
        ))}
      </Ut2CheckList>
    </>
  )
}

export function Ut2BlockGallery() {
  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <h1>2차 액션 블록 갤러리</h1>
        <p>시트 프레임 이름 그대로 늘어놓았습니다. 블록 너비 343px, 배경 투명. 회색 글씨는 시트 메모(틀 하단 버튼)입니다.</p>
      </header>

      <h2 className={styles.section}>공통 뼈대와 부품</h2>
      <div className={styles.row}>
        <Frame file="Main" name="공통 / 뼈대 / 4개 영역">
          <Ut2BlockLayout stepCount={3} step={1} title="언제로 옮길까요?">
            <Ut2OptionList label="옮길 시간">
              <Ut2OptionCard label="오늘 늦게" roleId="role-a" isSelected={false} onSelect={noop} />
              <Ut2OptionCard label="내일 같은 시각 07:00" roleId="role-a" isSelected onSelect={noop} />
              <Ut2OptionCard label="이번 토요일 10:00" roleId="role-a" isSelected={false} onSelect={noop} />
            </Ut2OptionList>
          </Ut2BlockLayout>
          <div className={styles.gap} />
          <Ut2ResultLine roleId="role-a" roleName="수영" summary="07:00 → 내일 07:00" />
        </Frame>

        <Frame file="Common02" name="공통 / 선택지 영역 / 3종" memo="카드·칩·체크 행은 네 블록이 같은 모양을 써요. 선택 색은 브랜드 파랑">
          <Ut2OptionList label="선택지 카드">
            <Ut2OptionCard label="선택지 카드" roleId="role-a" isSelected={false} onSelect={noop} />
            <Ut2OptionCard label="선택지 카드 · 선택" roleId="role-a" isSelected onSelect={noop} />
          </Ut2OptionList>
          <div className={styles.gap} />
          <Ut2ChipGroup label="말투">
            <Ut2Chip label="정중하게" isSelected onSelect={noop} />
            <Ut2Chip label="짧게" isSelected={false} onSelect={noop} />
          </Ut2ChipGroup>
          <div className={styles.gap} />
          <Ut2CheckList label="체크 행">
            <Ut2CheckRow label="체크 행" roleId="role-b" isChecked={false} onToggle={noop} />
            <Ut2CheckRow label="체크 행 · 선택" roleId="role-b" isChecked onToggle={noop} />
            <Ut2CheckRow label="체크 행 · 추가 항목" roleId="role-b" isChecked={false} isExtra onToggle={noop} />
          </Ut2CheckList>
        </Frame>

        <Frame file="Common03" name="공통 / 선택지 카드 / 눌림" memo="눌림: 연한 파랑 배경, 파랑 테두리, 98% 축소 (손가락을 올린 동안)">
          <Ut2OptionList label="눌림">
            <Ut2OptionCard label="내일 같은 시각 07:00" roleId="role-a" isSelected={false} isPressed onSelect={noop} />
          </Ut2OptionList>
        </Frame>

        <Frame file="Common04" name="공통 / 칩 / 눌림" memo="눌림: 연한 파랑 배경, 파랑 글자, 파랑 테두리 (손가락을 올린 동안)">
          <Ut2ChipGroup label="말투">
            <Ut2Chip label="정중하게" isSelected={false} onSelect={noop} />
            <Ut2Chip label="짧게" isSelected={false} isPressed onSelect={noop} />
          </Ut2ChipGroup>
        </Frame>
      </div>

      <h2 className={styles.section}>역할 색 · 긴 값</h2>
      <div className={styles.row}>
        <Frame file="—" name="역할 색 A(노랑) · B(보라)" memo="역할 색은 고른 카드·행 모서리 점과 결과 줄 앞 점에만.">
          <Ut2OptionList label="역할 A">
            <Ut2OptionCard label="역할 A · 선택" roleId="role-a" isSelected onSelect={noop} />
          </Ut2OptionList>
          <div className={styles.gap} />
          <Ut2OptionList label="역할 B">
            <Ut2OptionCard label="역할 B · 선택" roleId="role-b" isSelected onSelect={noop} />
          </Ut2OptionList>
          <div className={styles.gap} />
          <Ut2ResultLine roleId="role-b" roleName="밴드" summary="합주실 B" />
        </Frame>

        <Frame file="Change07" name="긴 값 · 질문 제목" memo="긴 값: 질문 제목은 2줄에서 말줄임.">
          <Ut2BlockLayout stepCount={3} step={0} title="정기 휴관이라 토요일 아침 한강 러닝 모임 준비 일정을 옮길까요? 길면 두 줄에서 줄여요">
            <Ut2OptionList label="옮길지">
              <Ut2OptionCard label="옮기기" roleId="role-a" isSelected={false} onSelect={noop} />
              <Ut2OptionCard label="그대로 두기" roleId="role-a" isSelected={false} onSelect={noop} />
            </Ut2OptionList>
          </Ut2BlockLayout>
        </Frame>

        <Frame file="Change09" name="긴 값 · 결과 한 줄" memo="긴 값: 역할 이름과 결과는 한 줄에서 말줄임.">
          <Ut2ResultLine roleId="role-a" roleName="주말아침동네러닝" summary="토요일 아침 한강 러닝 모임 준비 · 07:00 → 내일 07:00" />
          <div className={styles.gap} />
          <Ut2OptionList label="긴 선택지">
            <Ut2OptionCard label="구민체육센터 수영장 A 아주 긴 장소 이름" roleId="role-a" isSelected onSelect={noop} />
          </Ut2OptionList>
        </Frame>
      </div>

      <h2 className={styles.section}>동작 확인</h2>
      <div className={styles.row}>
        <Frame file="—" name="뼈대 / 고르면 하단 버튼 활성">
          <LiveSkeleton />
        </Frame>
        <Frame file="—" name="체크 행 / 눌러서 켜고 끄기">
          <CheckDemo roleId="role-b" />
        </Frame>
      </div>
    </main>
  )
}
