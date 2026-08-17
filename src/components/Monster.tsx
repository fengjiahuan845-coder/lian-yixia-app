export type MonsterMood = 'ready' | 'rest' | 'fire' | 'tired' | 'celebrate' | 'pr'

const labels: Record<MonsterMood, string> = {
  ready: '准备训练的小怪兽', rest: '休息中的小怪兽', fire: '连续训练的小怪兽',
  tired: '完成高强度训练的小怪兽', celebrate: '庆祝的小怪兽', pr: '创造纪录的小怪兽'
}

export function Monster({ mood = 'ready', size = 132 }: { mood?: MonsterMood; size?: number }) {
  const eyeY = mood === 'rest' ? 74 : 70
  return (
    <svg className={`monster monster-${mood}`} width={size} height={size} viewBox="0 0 160 160" role="img" aria-label={labels[mood]}>
      <path d="M45 44c-8-25 7-38 19-27 6 5 7 14 7 23M115 44c8-25-7-38-19-27-6 5-7 14-7 23" fill="#e7a49f" stroke="#6b5048" strokeWidth="4" strokeLinecap="round"/>
      <path d="M33 76c0-35 20-54 47-54s47 19 47 54v25c0 25-19 39-47 39s-47-14-47-39z" fill="#e7a49f" stroke="#6b5048" strokeWidth="4"/>
      {mood === 'rest' ? <><path d="M56 73q8 7 16 0M88 73q8 7 16 0" fill="none" stroke="#6b5048" strokeWidth="4" strokeLinecap="round"/><text x="119" y="39" fontSize="16" fill="#7895a6">z</text><text x="134" y="25" fontSize="12" fill="#7895a6">z</text></> : <><circle cx="62" cy={eyeY} r="4.5" fill="#6b5048"/><circle cx="98" cy={eyeY} r="4.5" fill="#6b5048"/></>}
      {mood === 'tired' ? <path d="M70 97q10-8 20 0" fill="none" stroke="#6b5048" strokeWidth="4" strokeLinecap="round"/> : <path d="M70 91q10 10 20 0" fill="none" stroke="#6b5048" strokeWidth="4" strokeLinecap="round"/>}
      <circle cx="50" cy="88" r="7" fill="#f5bdb2" opacity=".85"/><circle cx="110" cy="88" r="7" fill="#f5bdb2" opacity=".85"/>
      {mood === 'ready' && <><path d="M47 116h66" stroke="#f2d77f" strokeWidth="11" strokeLinecap="round"/><path d="M38 107v18M122 107v18" stroke="#6b5048" strokeWidth="6" strokeLinecap="round"/></>}
      {(mood === 'celebrate' || mood === 'pr') && <><path d="M67 18h26l-4 20H71z" fill="#f2d77f" stroke="#6b5048" strokeWidth="3"/><path d="M72 38v7h16v-7" fill="none" stroke="#6b5048" strokeWidth="3"/>{mood === 'pr' && <text x="80" y="34" textAnchor="middle" fontSize="10" fontWeight="800" fill="#6b5048">PR</text>}</>}
      {mood === 'fire' && <path d="M129 44c-8-12 4-19 2-31 16 11 18 26 8 36z" fill="#ef8f68"/>}
      {(mood === 'celebrate' || mood === 'pr') && <><path d="M34 99L17 82M126 99l17-17" stroke="#6b5048" strokeWidth="5" strokeLinecap="round"/><path d="M20 63l3 8M137 62l-3 8M141 93l9 2" stroke="#f0bd59" strokeWidth="4" strokeLinecap="round"/></>}
    </svg>
  )
}
