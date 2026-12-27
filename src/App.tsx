import { useEffect, useState } from 'react'
import './App.css'

type MathQuestion = {
  text: string
  answer: number
  choices: number[]
}

function createQuestion(): MathQuestion {
  const operations = ['+', '-', '×', '÷']
  const operation = operations[Math.floor(Math.random() * operations.length)]

  let a = 0
  let b = 0
  let answer = 0

  if (operation === '+') {
    a = Math.floor(Math.random() * 500) + 100
    b = Math.floor(Math.random() * 400) + 100
    answer = a + b
  } else if (operation === '-') {
    a = Math.floor(Math.random() * 500) + 300
    b = Math.floor(Math.random() * a)
    answer = a - b
  } else if (operation === '×') {
    a = Math.floor(Math.random() * 9) + 2
    b = Math.floor(Math.random() * 9) + 2
    answer = a * b
  } else {
    b = Math.floor(Math.random() * 9) + 2
    answer = Math.floor(Math.random() * 9) + 2
    a = b * answer
  }

  const choices = new Set<number>([answer])

  while (choices.size < 4) {
    const offset = Math.floor(Math.random() * 11) - 5
    const candidate = answer + (offset === 0 ? 7 : offset)
    if (candidate >= 0) choices.add(candidate)
  }

  return {
    text: `${a} ${operation} ${b} = ?`,
    answer,
    choices: Array.from(choices).sort(() => Math.random() - 0.5),
  }
}

function App() {
  const [question, setQuestion] = useState<MathQuestion>(() => createQuestion())
  const [enemyPosition, setEnemyPosition] = useState(0)
  const [enemyHp, setEnemyHp] = useState(3)
  const [castleHp, setCastleHp] = useState(100)
  const [defeated, setDefeated] = useState(0)
  const [coins, setCoins] = useState(0)
  const [feedback, setFeedback] = useState('정답을 맞히고 왕국을 지켜 줘!')
  const [feedbackType, setFeedbackType] = useState<'normal' | 'good' | 'bad'>('normal')
  const [attack, setAttack] = useState(false)
  const [gameStatus, setGameStatus] = useState<'playing' | 'won' | 'lost'>('playing')

  useEffect(() => {
    if (gameStatus !== 'playing') return

    const timer = window.setInterval(() => {
      setEnemyPosition((position) => {
        if (position >= 92) {
          setCastleHp((hp) => {
            const nextHp = Math.max(0, hp - 20)
            if (nextHp === 0) setGameStatus('lost')
            return nextHp
          })
          setFeedback('몬스터가 성에 도착했어! 성을 지켜 줘!')
          setFeedbackType('bad')
          setEnemyHp(3)
          return 0
        }

        return position + 2
      })
    }, 650)

    return () => window.clearInterval(timer)
  }, [gameStatus])

  function chooseAnswer(choice: number) {
    if (gameStatus !== 'playing') return

    if (choice !== question.answer) {
      setFeedback('아쉽다! 다시 한번 생각해 봐!')
      setFeedbackType('bad')
      return
    }

    setFeedback('정답이야! 마법 공격 발사!')
    setFeedbackType('good')
    setAttack(true)
    window.setTimeout(() => setAttack(false), 350)
    setCoins((value) => value + 10)
    setQuestion(createQuestion())

    if (enemyHp <= 1) {
      const totalDefeated = defeated + 1
      setDefeated(totalDefeated)
      setFeedback('몬스터 처치 성공! 코인 10개 획득!')
      setEnemyHp(3)
      setEnemyPosition(0)

      if (totalDefeated >= 5) {
        setGameStatus('won')
      }
    } else {
      setEnemyHp((hp) => hp - 1)
    }
  }

  function restartGame() {
    setQuestion(createQuestion())
    setEnemyPosition(0)
    setEnemyHp(3)
    setCastleHp(100)
    setDefeated(0)
    setCoins(0)
    setFeedback('정답을 맞히고 왕국을 지켜 줘!')
    setFeedbackType('normal')
    setGameStatus('playing')
  }

  const progress = Math.min(100, (defeated / 5) * 100)

  return (
    <main className="game-shell">
      <header className="game-header">
        <div className="brand">
          <span className="brand-icon">⚔</span>
          <div>
            <p className="eyebrow">MATH ADVENTURE</p>
            <h1>MATH MONSTER DEFENSE</h1>
          </div>
        </div>
        <div className="stage-label">STAGE 1 <span>·</span> 연산 숲</div>
      </header>

      <section className="status-bar">
        <div className="status-item">
          <span>🏰 성 체력</span>
          <strong>{castleHp} / 100</strong>
          <div className="health-track">
            <div className="health-fill castle-fill" style={{ width: `${castleHp}%` }} />
          </div>
        </div>
        <div className="status-item">
          <span>👾 처치한 몬스터</span>
          <strong>{defeated} / 5</strong>
          <div className="health-track">
            <div className="health-fill progress-fill" style={{ width: `${progress}%` }} />
          </div>
        </div>
        <div className="coin-display">🪙 {coins}</div>
      </section>

      <section className="battlefield">
        <div className="sky">
          <span className="cloud cloud-one">☁</span>
          <span className="cloud cloud-two">☁</span>
          <span className="sun">☀</span>
        </div>

        <div className="mountains">
          <span>▲</span><span>▲</span><span>▲</span><span>▲</span>
        </div>

        <div className="battle-ground">
          <div className="castle">
            <div className="castle-flag">🚩</div>
            <div className="castle-tower">🏰</div>
            <span>우리 왕국</span>
          </div>

          <div className="road" />

          <div className={`defense-tower ${attack ? 'tower-attack' : ''}`}>
  <img
    className="tower-symbol"
    src="/wizard-sprite.png"
    alt="마법사"
  />
            </div>

            <div
              className="monster"
            style={{ left: `${Math.min(enemyPosition + 8, 86)}%` }}
          >
            <img
  className="monster-sprite"
  src={['/slime-sprite.png', '/bat-sprite.png', '/imp-sprite.png'][defeated % 3]}
  alt={['슬라임', '박쥐 몬스터', '임프'][defeated % 3]}
/>
            <div className="monster-health">
              <div style={{ width: `${(enemyHp / 3) * 100}%` }} />
            </div>
            <span className="monster-name">
  {['슬라임', '박쥐', '임프'][defeated % 3]}
</span>
          </div>

          {attack && <div className="magic-bolt">✦</div>}
        </div>

        <div className="battle-message">
          <span className={`feedback ${feedbackType}`}>{feedback}</span>
        </div>
      </section>

      <section className="question-panel">
        <div className="question-heading">
          <span className="question-tag">MATH QUIZ</span>
          <span className="question-tip">정답을 누르면 마법이 발사돼!</span>
        </div>

        <div className="question-text">{question.text}</div>

        <div className="answer-grid">
          {question.choices.map((choice, index) => (
            <button
              className="answer-button"
              key={`${question.text}-${choice}`}
              onClick={() => chooseAnswer(choice)}
              disabled={gameStatus !== 'playing'}
            >
              <span className="choice-letter">{['A', 'B', 'C', 'D'][index]}</span>
              {choice}
            </button>
          ))}
        </div>
      </section>

      {gameStatus !== 'playing' && (
        <div className="result-overlay">
          <div className="result-card">
            <div className="result-icon">{gameStatus === 'won' ? '🏆' : '🛡️'}</div>
            <h2>{gameStatus === 'won' ? '스테이지 클리어!' : '왕국이 위험해!'}</h2>
            <p>
              {gameStatus === 'won'
                ? '대단해! 몬스터 5마리를 모두 물리쳤어!'
                : '조금만 더 연습해서 다시 도전해 보자!'}
            </p>
            <p className="result-coins">🪙 획득 코인: {coins}</p>
            <button className="restart-button" onClick={restartGame}>다시 도전하기</button>
          </div>
        </div>
      )}

      <footer className="game-footer">
        <span>수학으로 왕국을 지켜 줘!</span>
        <span>PIXEL QUEST · STAGE 01</span>
      </footer>
    </main>
  )
}

export default App