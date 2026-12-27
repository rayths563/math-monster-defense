import { useEffect, useState } from 'react'
import './App.css'

type MathQuestion = {
  text: string
  answer: number
  choices: number[]
}

type GameStatus = 'playing' | 'won' | 'lost'

function createQuestion(stage: number): MathQuestion {
  const operations = ['+', '-', '×', '÷']
  const operation = operations[Math.floor(Math.random() * operations.length)]
  let a = 0
  let b = 0
  let answer = 0

  if (operation === '+') {
    const range = 500 + (stage - 1) * 100
    a = Math.floor(Math.random() * range) + 100
    b = Math.floor(Math.random() * range) + 100
    answer = a + b
  } else if (operation === '-') {
    const range = 500 + (stage - 1) * 100
    a = Math.floor(Math.random() * range) + 300
    b = Math.floor(Math.random() * a)
    answer = a - b
  } else if (operation === '×') {
    const max = Math.min(9 + Math.floor((stage - 1) / 2), 15)
    a = Math.floor(Math.random() * (max - 1)) + 2
    b = Math.floor(Math.random() * (max - 1)) + 2
    answer = a * b
  } else {
    const max = Math.min(9 + Math.floor((stage - 1) / 2), 15)
    b = Math.floor(Math.random() * (max - 1)) + 2
    answer = Math.floor(Math.random() * (max - 1)) + 2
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
  const [stage, setStage] = useState(1)
  const [question, setQuestion] = useState<MathQuestion>(() => createQuestion(1))
  const [enemyPosition, setEnemyPosition] = useState(86)
  const [enemyHp, setEnemyHp] = useState(3)
  const [castleHp, setCastleHp] = useState(100)
  const [defeated, setDefeated] = useState(0)
  const [coins, setCoins] = useState(0)
  const [feedback, setFeedback] = useState('정답을 맞히고 왕국을 지켜 줘!')
  const [feedbackType, setFeedbackType] = useState<'normal' | 'good' | 'bad'>('normal')
  const [attack, setAttack] = useState(false)
  const [enemyAtCastle, setEnemyAtCastle] = useState(false)
  const [wallHp, setWallHp] = useState<number | null>(null)
  const [enemyAtWall, setEnemyAtWall] = useState(false)
  const [isPaused, setIsPaused] = useState(false)
  const [gameStatus, setGameStatus] = useState<GameStatus>('playing')

  const stageTarget = 5 + (stage - 1)
  const enemyMaxHp = 3 + Math.floor((stage - 1) / 2)
  const movementSpeed = Math.max(250, 650 - (stage - 1) * 60)
  const wallPosition = 58

  // 몬스터는 오른쪽에서 왼쪽의 성을 향해 이동한다.
  useEffect(() => {
    if (gameStatus !== 'playing' || isPaused || enemyAtCastle || enemyAtWall) return

    const timer = window.setInterval(() => {
      setEnemyPosition((position) => {
        const nextPosition = position - 2
        if (wallHp !== null && nextPosition <= wallPosition + 6) {
          setEnemyAtWall(true)
          setFeedback('몬스터가 방어벽에 막혔어! 벽을 공격하고 있어!')
          setFeedbackType('bad')
          return wallPosition + 6
        }
        if (nextPosition <= 10) {
          setEnemyAtCastle(true)
          setFeedback('몬스터가 성 앞에 도착했어! 계속 공격하고 있어!')
          setFeedbackType('bad')
          return 10
        }
        return nextPosition
      })
    }, movementSpeed)

    return () => window.clearInterval(timer)
  }, [gameStatus, isPaused, enemyAtCastle, enemyAtWall, wallHp, movementSpeed])

  // 방어벽에 막힌 몬스터는 벽을 공격한다.
  useEffect(() => {
    if (gameStatus !== 'playing' || isPaused || !enemyAtWall || wallHp === null) return

    const timer = window.setInterval(() => {
      setWallHp((hp) => {
        if (hp === null) return null
        const nextHp = Math.max(0, hp - 20)
        if (nextHp === 0) {
          setEnemyAtWall(false)
          setFeedback('방어벽이 무너졌어! 몬스터가 다시 이동해!')
          setFeedbackType('bad')
        } else {
          setFeedback(`몬스터가 방어벽을 공격 중! 벽 내구도 ${nextHp}/50`)
          setFeedbackType('bad')
        }
        return nextHp === 0 ? null : nextHp
      })
    }, 1000)

    return () => window.clearInterval(timer)
  }, [gameStatus, isPaused, enemyAtWall, wallHp])

  // 성 앞에 도착한 몬스터는 제자리에 머물며 기존보다 40% 속도로 성 체력을 깎는다.
  useEffect(() => {
    if (gameStatus !== 'playing' || isPaused || !enemyAtCastle) return

    const timer = window.setInterval(() => {
      setCastleHp((hp) => {
        const nextHp = Math.max(0, hp - 20)
        if (nextHp === 0) {
          setGameStatus('lost')
          setFeedback('성의 내구도가 모두 소진됐어!')
          setFeedbackType('bad')
        } else {
          setFeedback(`몬스터가 성을 공격했어! 성 체력 ${nextHp}/100`)
          setFeedbackType('bad')
        }
        return nextHp
      })
    }, 2500)

    return () => window.clearInterval(timer)
  }, [gameStatus, isPaused, enemyAtCastle])

  function chooseAnswer(choice: number) {
    if (gameStatus !== 'playing' || isPaused) return

    if (choice !== question.answer) {
      setFeedback('아쉽다! 다시 한번 생각해 봐!')
      setFeedbackType('bad')
      return
    }

    setFeedback('정답이야! 마법 공격 발사!')
    setFeedbackType('good')
    setAttack(true)
    window.setTimeout(() => setAttack(false), 700)
    setCoins((value) => value + 10)
    setQuestion(createQuestion(stage))

    if (enemyHp <= 1) {
      const nextDefeated = defeated + 1
      setDefeated(nextDefeated)
      setFeedback('몬스터 처치 성공! 코인 10개 획득!')
      setFeedbackType('good')
      setEnemyHp(enemyMaxHp)
      setEnemyPosition(86)
      setEnemyAtCastle(false)
      setEnemyAtWall(false)

      if (nextDefeated >= stageTarget) setGameStatus('won')
    } else {
      setEnemyHp((hp) => hp - 1)
    }
  }

  function buyWall() {
    if (gameStatus !== 'playing' || isPaused || coins < 100 || wallHp !== null) return
    setCoins((value) => value - 100)
    setWallHp(50)
    setFeedback('방어벽 설치 완료! 내구도 50')
    setFeedbackType('good')
  }

  function nextStage() {
    const next = stage + 1
    setStage(next)
    setQuestion(createQuestion(next))
    setEnemyPosition(86)
    setEnemyHp(3 + Math.floor((next - 1) / 2))
    setDefeated(0)
    setEnemyAtCastle(false)
    setEnemyAtWall(false)
    setIsPaused(false)
    setFeedback(`STAGE ${next} 시작! 더 강해진 몬스터를 막아 줘!`)
    setFeedbackType('normal')
    setGameStatus('playing')
  }

  function restartGame() {
    setStage(1)
    setQuestion(createQuestion(1))
    setEnemyPosition(86)
    setEnemyHp(3)
    setCastleHp(100)
    setDefeated(0)
    setCoins(0)
    setFeedback('정답을 맞히고 왕국을 지켜 줘!')
    setFeedbackType('normal')
    setAttack(false)
    setEnemyAtCastle(false)
    setEnemyAtWall(false)
    setWallHp(null)
    setIsPaused(false)
    setGameStatus('playing')
  }

  const progress = Math.min(100, (defeated / stageTarget) * 100)
  const monsterIndex = (defeated + stage - 1) % 3
  const monsterImages = ['/slime-sprite.png', '/bat-sprite.png', '/imp-sprite.png']
  const monsterNames = ['슬라임', '박쥐', '임프']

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
        <div className="header-actions">
          <div className="stage-label">STAGE {stage} <span>·</span> 연산 숲</div>
          <button
            className="pause-button"
            onClick={() => setIsPaused((paused) => !paused)}
            disabled={gameStatus !== 'playing'}
          >
            {isPaused ? '▶ 재개' : 'Ⅱ 일시정지'}
          </button>
        </div>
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
          <strong>{defeated} / {stageTarget}</strong>
          <div className="health-track">
            <div className="health-fill progress-fill" style={{ width: `${progress}%` }} />
          </div>
        </div>
        <div className="coin-display">🪙 {coins}</div>
        <button
          className="wall-buy-button"
          onClick={buyWall}
          disabled={gameStatus !== 'playing' || isPaused || coins < 100 || wallHp !== null}
        >
          🧱 방어벽 구매 (100)
        </button>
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
            <img className="tower-symbol" src="/wizard-sprite.png" alt="마법사" />
          </div>
          {wallHp !== null && (
            <div className="defense-wall" style={{ left: `${wallPosition}%` }}>
              <div className="wall-health-track">
                <div style={{ width: `${(wallHp / 50) * 100}%` }} />
              </div>
              <div className="wall-bricks">🧱</div>
              <span>벽 {wallHp}/50</span>
            </div>
          )}
          <div
            className={`monster ${enemyAtCastle ? 'monster-at-castle' : ''} ${enemyAtWall ? 'monster-at-wall' : ''}`}
            style={{ left: `${enemyPosition}%` }}
          >
            <img className="monster-sprite" src={monsterImages[monsterIndex]} alt={monsterNames[monsterIndex]} />
            <div className="monster-health">
              <div style={{ width: `${(enemyHp / enemyMaxHp) * 100}%` }} />
            </div>
            <span className="monster-name">{monsterNames[monsterIndex]}</span>
          </div>
          {attack && <div className="magic-bolt">✦</div>}
        </div>

        <div className="battle-message">
          <span className={`feedback ${feedbackType}`}>{feedback}</span>
        </div>

        {isPaused && (
          <div className="paused-overlay">
            <div>Ⅱ 일시정지</div>
            <span>재개 버튼을 누르면 다시 시작해!</span>
          </div>
        )}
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
              disabled={gameStatus !== 'playing' || isPaused}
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
            <h2>{gameStatus === 'won' ? `STAGE ${stage} 클리어!` : '왕국이 위험해!'}</h2>
            <p>
              {gameStatus === 'won'
                ? `대단해! 몬스터 ${stageTarget}마리를 모두 물리쳤어!`
                : '성의 내구도가 모두 소진됐어. 다시 도전해 보자!'}
            </p>
            <p className="result-coins">🪙 획득 코인: {coins}</p>
            {gameStatus === 'won' && (
              <button className="restart-button next-stage-button" onClick={nextStage}>
                다음 스테이지 ▶
              </button>
            )}
            <button className="restart-button" onClick={restartGame}>
              {gameStatus === 'won' ? '처음부터 다시 하기' : '다시 도전하기'}
            </button>
          </div>
        </div>
      )}

      <footer className="game-footer">
        <span>수학으로 왕국을 지켜 줘!</span>
        <span>PIXEL QUEST · STAGE {String(stage).padStart(2, '0')}</span>
      </footer>
    </main>
  )
}

export default App
