import React, { useEffect, useState, useRef } from 'react'
import './QOTD.css'
import tlsLogo from '../assets/tlsimg.svg'
// CodeMirror imports
import CodeMirror from '@uiw/react-codemirror'
import { javascript } from '@codemirror/lang-javascript' 
// Mock question data
const MOCK_QUESTION = {
  id: 'q1',
  title: 'Two Sum (Daily Practice)',
  difficulty: 'Easy', // Easy | Medium | Hard
  statement:
    'Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target. You may assume each input would have exactly one solution, and you may not use the same element twice. You can return the answer in any order.',
  hint: 'Use a hash map (object) to store visited numbers and look up complements in O(n) time.',
  tests: [
    { input: { nums: [2, 7, 11, 15], target: 9 }, expected: JSON.stringify([0, 1]) },
    { input: { nums: [3, 2, 4], target: 6 }, expected: JSON.stringify([1, 2]) },
    { input: { nums: [3, 3], target: 6 }, expected: JSON.stringify([0, 1]) },
  ],
}

const DEFAULT_CODE = `// Write a function named 'solve' that returns the answer
// Example signature: function solve(nums, target) { /* ... */ }

function solve(nums, target) {
  // your code here
  // return an array of two indices
  return []
}
`

// Additional language templates (editable by the user)
const DEFAULT_CODE_PY = `# Write a function named 'solve' that returns the answer
# Example signature: def solve(nums, target):
#   return [index1, index2]

def solve(nums, target):
    # your code here
    return []
`

const DEFAULT_CODE_JAVA = `// Write a class with a method named 'solve' that returns the answer
// Example signature: public static int[] solve(int[] nums, int target)

import java.util.*;

public class Solution {
    public static int[] solve(int[] nums, int target) {
        // your code here
        return new int[]{};
    }
}
`

const DEFAULT_CODE_CPP = `// Write a function named 'solve' that returns the answer
// Example signature: vector<int> solve(vector<int>& nums, int target)

#include <vector>
using namespace std;

vector<int> solve(vector<int>& nums, int target) {
    // your code here
    return {};
}
`

const DEFAULTS = {
  javascript: DEFAULT_CODE,
  python: DEFAULT_CODE_PY,
  java: DEFAULT_CODE_JAVA,
  cpp: DEFAULT_CODE_CPP,
}

const BLUE = {
  light: '#e8f0ff',
  primary: '#2563eb',
  dark: '#0b3b8a',
}

export default function QOTD() {
  const [code, setCode] = useState(() => {
    return localStorage.getItem('qotd_code') || DEFAULT_CODE
  })
  const [language, setLanguage] = useState(() => {
    try { return localStorage.getItem('qotd_language') || 'javascript' } catch (e) { return 'javascript' }
  })
  const prevLanguageRef = useRef(language)

  // when language changes, if the user is still using the previous language's default template, swap to the new template
  useEffect(() => {
    const prev = prevLanguageRef.current
    const prevDefault = DEFAULTS[prev] || ''
    const newDefault = DEFAULTS[language] || ''
    if (!code || code.trim() === prevDefault.trim()) {
      setCode(newDefault)
    }
    try { localStorage.setItem('qotd_language', language) } catch (e) {}
    prevLanguageRef.current = language
  }, [language])

  // Custom accessible dropdown for languages
  function LanguageDropdown() {
    const [open, setOpen] = useState(false)
    const rootRef = useRef(null)

    useEffect(() => {
      function onDoc(e) { if (rootRef.current && !rootRef.current.contains(e.target)) setOpen(false) }
      function onKey(e) { if (e.key === 'Escape') setOpen(false) }
      document.addEventListener('mousedown', onDoc)
      document.addEventListener('keydown', onKey)
      return () => {
        document.removeEventListener('mousedown', onDoc)
        document.removeEventListener('keydown', onKey)
      }
    }, [])

    const options = [
      { value: 'javascript', label: 'JavaScript' },
      { value: 'python', label: 'Python' },
      { value: 'java', label: 'Java' },
      { value: 'cpp', label: 'C++' },
    ]

    return (
      <div className="language-dropdown" ref={rootRef}>
        <button
          type="button"
          className="language-btn"
          onClick={() => setOpen((o) => !o)}
          aria-haspopup="listbox"
          aria-expanded={open}
          title="Select language"
        >
          {options.find((o) => o.value === language)?.label || 'Language'} <span className="caret">▾</span>
        </button>

        {open && (
          <ul className="language-menu" role="listbox" tabIndex={-1}>
            {options.map((opt) => (
              <li
                key={opt.value}
                role="option"
                aria-selected={language === opt.value}
                className={`language-item ${language === opt.value ? 'active' : ''}`}
                onClick={() => { setLanguage(opt.value); setOpen(false); }}
              >
                {opt.label}
              </li>
            ))}
          </ul>
        )}
      </div>
    )
  }

  const [output, setOutput] = useState([])
  const [hintOpen, setHintOpen] = useState(false)
  const [email, setEmail] = useState('')
  const [stats, setStats] = useState(() => loadStats())
  const [leaderboard, setLeaderboard] = useState(() => loadLeaderboard())
  const [running, setRunning] = useState(false)
  const [lastRunTime, setLastRunTime] = useState(null)
  const consoleRef = useRef(null)
  const [hintUsed, setHintUsed] = useState(false)

  // DSA / coding-themed riddles to motivate practice
  const RIDDLES = [
    { id: 'r1', question: "I grow from a root and branch left and right; ordered keys I keep so searches are light. What data structure am I?", answer: 'Binary Search Tree (BST)' },
    { id: 'r2', question: "First in, first out — I help BFS explore each level; dequeue me and continue the revel. What am I?", answer: 'Queue' },
    { id: 'r3', question: "I dive deep, backtrack and recurse; used to explore nodes — depth is my course. What am I?", answer: 'Depth‑First Search (DFS)' },
    { id: 'r4', question: "I halve the search space on sorted data; logarithmic steps are my trade. Who am I?", answer: 'Binary Search' },
    { id: 'r5', question: "I map keys to values for near O(1) finds; collisions I handle with chains or probes of different kinds. What am I?", answer: 'Hash table / HashMap' },
    { id: 'r6', question: "Keep the recent near the front and evict the least; caches use my policy to keep performance at least. What policy am I?", answer: 'LRU (Least Recently Used) cache' },
  ]
  const [riddleIndex, setRiddleIndex] = useState(0)
  const [showRiddleAnswer, setShowRiddleAnswer] = useState(false)
  const [solvedRiddles, setSolvedRiddles] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('qotd_solved_riddles') || '[]')
    } catch (e) { return [] }
  })

  useEffect(() => {
    try { localStorage.setItem('qotd_solved_riddles', JSON.stringify(solvedRiddles)) } catch (e) {}
  }, [solvedRiddles])

  function nextRiddle() {
    setShowRiddleAnswer(false)
    setRiddleIndex((i) => (i + 1) % RIDDLES.length)
  }

  function toggleRiddleAnswer() {
    setShowRiddleAnswer((s) => !s)
  }

  function solveRiddle() {
    const r = RIDDLES[riddleIndex]
    if (solvedRiddles.includes(r.id)) {
      appendOutput('Riddle already solved')
      return
    }
    setSolvedRiddles((s) => [...s, r.id])
    // award small reward for solving riddle
    setStats((st) => ({ ...st, points: (st.points || 0) + 5 }))
    updateLeaderboardPoints(5, 0, false)
    appendOutput(`Riddle solved: +5 pts — ${r.question}`)
  }
  // Update leaderboard by points; duration & solved used to update avgTime and solves
  function updateLeaderboardPoints(deltaPoints, duration = 0, solved = false) {
    setLeaderboard((prev) => {
      const copy = prev.map((p) => ({ ...p }))
      let you = copy.find((p) => p.name === 'You')
      if (you) {
        you.points = (you.points || you.score || 0) + deltaPoints
        if (solved) {
          you.solves = (you.solves || 0) + 1
          you.avgTime = you.avgTime
            ? Math.round((you.avgTime * (you.solves - 1) + duration) / you.solves)
            : duration
        }
      } else {
        you = {
          name: 'You',
          points: Math.max(0, deltaPoints),
          solves: solved ? 1 : 0,
          avgTime: solved ? duration : 0,
        }
        copy.push(you)
      }
      copy.sort((a, b) => (b.points || b.score || 0) - (a.points || a.score || 0) || (a.avgTime || 0) - (b.avgTime || 0))
      return copy.slice(0, 5)
    })
  }

  // Auto-fix helper: conservative manual fixes only (no external eslint dependency)
  function autoFixCode(src) {
    // Trim trailing whitespace and collapse accidental duplicate semicolons (safe changes)
    let fixed = src.replace(/[ \t]+$/gm, '') // trim trailing whitespace
    let changes = 0
    const lines = fixed.split('\n').map((ln) => {
      // don't change for(...) headers to avoid breaking code
      if (/^\s*for\s*\(/.test(ln)) return ln
      const newLn = ln.replace(/;;+/g, ';')
      if (newLn !== ln) changes++
      return newLn
    })
    fixed = lines.join('\n')
    if (fixed === src) return { fixed: src, changes: 0, method: 'manual' }
    return { fixed, changes, method: 'manual' }
  }

  // Apply autofix and update state, return result
  function applyAutoFixAndSetCode() {
    const result = autoFixCode(code)
    if (result.changes) {
      setCode(result.fixed)
    }
    return result
  }
  // Theme toggle (light/dark), persisted in localStorage
  const [isDark, setIsDark] = useState(() => {
    try {
      const saved = localStorage.getItem('qotd_theme')
      if (saved) return saved === 'dark'
    } catch (e) {}
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches
  })

  useEffect(() => {
    try {
      localStorage.setItem('qotd_theme', isDark ? 'dark' : 'light')
    } catch (e) {}

    // Toggle a class on the <body> so the page background fills the viewport
    try {
      if (isDark) document.body.classList.add('qotd-dark')
      else document.body.classList.remove('qotd-dark')
    } catch (e) {}

    return () => {
      try { document.body.classList.remove('qotd-dark') } catch (e) {}
    }
  }, [isDark])



  // Toggle hint: deduct points once per question when the hint is first revealed
  function toggleHint() {
    setHintOpen((prev) => {
      const willOpen = !prev
      if (willOpen && !hintUsed) {
        setHintUsed(true)
        setStats((s) => ({ ...s, points: Math.max(0, (s.points || 0) - 5) }))
        appendOutput('Hint used: -5 points')
        updateLeaderboardPoints(-5, 0, false)
      }
      return willOpen
    })
  }

  useEffect(() => {
    localStorage.setItem('qotd_code', code)
  }, [code])

  useEffect(() => {
    // keep local copies in sync
    localStorage.setItem('qotd_stats', JSON.stringify(stats))
  }, [stats])

  useEffect(() => {
    localStorage.setItem('qotd_leaderboard', JSON.stringify(leaderboard))
  }, [leaderboard])

  function loadStats() {
    try {
      const raw = localStorage.getItem('qotd_stats')
      if (raw) return JSON.parse(raw)
    } catch (e) {
      // ignore
    }
    return { attempts: 0, successes: 0, totalTime: 0, streak: 0, lastSuccessDate: null, points: 0 }
  }

  function loadLeaderboard() {
    try {
      const raw = localStorage.getItem('qotd_leaderboard')
      if (raw) return JSON.parse(raw)
    } catch (e) {
      // ignore
    }
    return [
      { name: 'Alice', points: 420, solves: 42, avgTime: 300 },
      { name: 'Bob', points: 370, solves: 37, avgTime: 480 },
      { name: 'Charlie', points: 320, solves: 32, avgTime: 600 },
      { name: 'Dana', points: 270, solves: 27, avgTime: 720 },
      { name: 'You', points: 150, solves: 15, avgTime: 900 },
    ]
  }

  function clearOutput() {
    setOutput([])
  }

  function appendOutput(line) {
    setOutput((o) => [...o, String(line)])
  }

  function runCode() {
    if (language !== 'javascript') {
      appendOutput('Run is available only for JavaScript.')
      return
    }
    clearOutput()
    setRunning(true)
    const t0 = performance.now()

    // We will evaluate the user's code in a minimal sandbox using Function
    // Expose a safe `console.log` that appends to our output area
    try {
      const userFn = new Function(`${code}\nreturn solve;`)()
      if (typeof userFn !== 'function') {
        appendOutput('Error: please declare function `solve`.')
        setRunning(false)
        return
      }

      // Run tests one by one and show the returned value
      MOCK_QUESTION.tests.forEach((test, idx) => {
        try {
          const res = userFn(test.input.nums, test.input.target)
          appendOutput(`Test ${idx + 1}: ${JSON.stringify(res)}`)
        } catch (err) {
          appendOutput(`Test ${idx + 1} Error: ${err.message}`)
        }
      })

      const t1 = performance.now()
      setLastRunTime(Math.round(t1 - t0))
    } catch (err) {
      appendOutput('Runtime Error: ' + err.message)
    } finally {
      setRunning(false)
    }
  }

  function submitCode() {
    if (language !== 'javascript') {
      appendOutput('Submit is available only for JavaScript.')
      return
    }
    clearOutput()
    setRunning(true)
    const start = performance.now()

    try {
      const userFn = new Function(`${code}\nreturn solve;`)()
      if (typeof userFn !== 'function') {
        appendOutput('Error: please declare function `solve`.')
        setRunning(false)
        return
      }

      let allPass = true
      for (let i = 0; i < MOCK_QUESTION.tests.length; i++) {
        const test = MOCK_QUESTION.tests[i]
        let res
        try {
          res = userFn(test.input.nums, test.input.target)
        } catch (err) {
          appendOutput(`Test ${i + 1} Error: ${err.message}`)
          allPass = false
          break
        }

        if (JSON.stringify(res) !== test.expected) {
          appendOutput(`Test ${i + 1} Failed: expected ${test.expected}, got ${JSON.stringify(res)}`)
          allPass = false
          break
        } else {
          appendOutput(`Test ${i + 1} Passed`)
        }
      }

      const end = performance.now()
      const duration = Math.round(end - start)

      // update stats
      const newStats = { ...stats }
      newStats.attempts += 1
      newStats.totalTime += duration
      if (allPass) {
        newStats.successes += 1

        // update streak: if last success was yesterday or today increment, else reset
        const today = new Date().toISOString().slice(0, 10)
        if (newStats.lastSuccessDate) {
          const prev = new Date(newStats.lastSuccessDate)
          const prevDay = new Date(prev)
          prevDay.setDate(prevDay.getDate() + 1)
          const prevDayStr = prevDay.toISOString().slice(0, 10)
          if (prevDayStr === today) {
            newStats.streak = (newStats.streak || 0) + 1
          } else if (newStats.lastSuccessDate === today) {
            // already success today, don't increment
          } else {
            newStats.streak = 1
          }
        } else {
          newStats.streak = 1
        }
        newStats.lastSuccessDate = today

        // update leaderboard and award points
        updateLeaderboardPoints(50, duration, true)
        // update user's points in stats
        newStats.points = (newStats.points || 0) + 50
      }

      setStats(newStats)
      appendOutput(allPass ? `All tests passed! 🎉 Time: ${duration}ms (+50 pts)` : 'One or more tests failed.')
      // reset hintUsed for next problem after submission
      if (allPass) setHintUsed(false)





    } catch (err) {
      appendOutput('Runtime Error: ' + err.message)
    } finally {
      setRunning(false)
    }
  }

  function subscribe() {
    if (!/^[\w-.]+@([\w-]+\.)+[\w-]{2,4}$/.test(email)) {
      alert('Please enter a valid email')
      return
    }
    const list = JSON.parse(localStorage.getItem('qotd_emails') || '[]')
    if (!list.includes(email)) {
      list.push(email)
      localStorage.setItem('qotd_emails', JSON.stringify(list))
      alert('Subscribed — we will notify you by email!')
      setEmail('')
    } else {
      alert('You are already subscribed')
    }
  }

  const successRate = stats.attempts ? Math.round((stats.successes / stats.attempts) * 100) : 0
  const avgTime = stats.attempts ? Math.round(stats.totalTime / stats.attempts) : 0

  return (
    <main className={`qotd-root ${isDark ? 'dark' : ''}`}>
      <header className="qotd-hero">
        <div className="brand">
          <img src={tlsLogo} alt="TechLearn Solutions logo" className="tls-logo" />
          <div>
            <h1 className="qotd-title">Question of the Day</h1>
            <div className="qotd-meta">
              <span className="qotd-date">{new Date().toLocaleDateString()}</span>
              <span className={`difficulty ${MOCK_QUESTION.difficulty.toLowerCase()}`}>{MOCK_QUESTION.difficulty}</span>
              <span className="streak">🔥 Streak: <strong>{stats.streak || 0}</strong></span>
              <span className="points">Points:<strong>{stats.points || 0}</strong></span>
            </div>
          </div>
        </div>
        <div className="theme-toggle">
          <button
            aria-pressed={isDark}
            className="theme-btn"
            onClick={() => setIsDark((s) => !s)}
            title="Toggle theme"
          >
            {isDark ? '🌙 Dark' : '☀️ Light'}
          </button>
        </div>
      </header>

      <section className="qotd-layout">
        <div className="left">
          <div className="card question-card">
            <div className="badge">{MOCK_QUESTION.title}</div>
            <h2 className="problem-title">{MOCK_QUESTION.title}</h2>
            <p className="statement">{MOCK_QUESTION.statement}</p>

            <div className="hint">
              <button className="link" onClick={toggleHint}>
                {hintOpen ? 'Hide Hint' : 'Show Hint (-5 pts)'}
              </button>
              {hintOpen && <div className="hint-body">{MOCK_QUESTION.hint}</div>}
            </div>

            <div className="subscribe">
              <input
                aria-label="email"
                type="email"
                placeholder="Your email to get weekly reminders"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <button className="primary" onClick={subscribe}>Notify Me</button>
            </div>
          </div>

          <div className="card stats-card">
            <h3>Statistics</h3>
            <div className="stat-row">
              <div>
                <div className="stat-num">{stats.attempts}</div>
                <div className="stat-label">Total attempts</div>
              </div>
              <div>
                <div className={`stat-num ${successRate >= 80 ? 'success' : successRate >= 50 ? 'warning' : 'danger'}`}>{successRate}%</div>
                <div className="stat-label">Success rate</div>
              </div>
              <div>
                <div className="stat-num">{avgTime}ms</div>
                <div className="stat-label">Avg time</div>
              </div>
            </div>

            <div className="stat-row" style={{marginTop:'.6rem'}}>
              <div>
                <div className="stat-num">{stats.points || 0}</div>
                <div className="stat-label">Points</div>
              </div>
              <div>
                <div className="stat-num">{stats.streak || 0}</div>
                <div className="stat-label">Streak</div>
              </div>
            </div>

            <div className="progress">
              <div className="progress-label">Streak progress</div>
              <div className="progress-bar">
                <div className="progress-fill" style={{ width: `${Math.min(stats.streak * 10, 100)}%` }} />
              </div>
            </div>
          </div>

          <div className="card leaderboard">
            <h3>Leaderboard</h3>
            <ol>
              {leaderboard.map((p, i) => (
                <li key={p.name} className={p.name === 'You' ? 'you' : ''}>
                  <span className="name">{i + 1}. {p.name}</span>
                  <span className="score">{p.score} pts</span>
                </li>
              ))}
            </ol>
          </div>
        </div>

        <aside className="right">
          <div className="card editor-card">
            <div className="editor-header">
              <div style={{display:'flex',alignItems:'center',gap:'.6rem'}}>
                <div className="editor-title">Coding Area</div>
                <LanguageDropdown />
              </div>

              <div className="editor-actions">
                <button className="secondary" onClick={() => { setCode(DEFAULTS[language] || DEFAULT_CODE); setHintUsed(false); appendOutput('Code reset') }}>Reset</button>
                <button className="secondary" onClick={() => { const r = applyAutoFixAndSetCode(); appendOutput(r.changes ? `Auto-fix applied (${r.changes} changes)` : 'No fixes needed') }}>Fix</button>
                <button className="primary" onClick={runCode} disabled={running || language !== 'javascript'} title={language !== 'javascript' ? 'Run is available only for JavaScript' : 'Run code'}>Run</button>
                <button className="primary success" onClick={async () => { const r = applyAutoFixAndSetCode(); if (r.changes) appendOutput(`Auto-fix applied (${r.changes} changes)`); submitCode() }} disabled={running || language !== 'javascript'} title={language !== 'javascript' ? 'Submit is available only for JavaScript' : 'Submit code'}>Submit</button>
              </div>
            </div>

            {language !== 'javascript' && <div className="language-note">Note: Run/Submit are available for JavaScript only. Other languages are for writing and practice.</div>}

            <div className="editor-wrap">
              <CodeMirror
                value={code}
                height="420px"
                extensions={language === 'javascript' ? [javascript()] : []}
                onChange={(value) => setCode(value)}
                basicSetup={{ defaultKeymap: true }}
                className="codemirror"
              />
            </div>

            <div className="console" ref={consoleRef}>
              <div className="console-header">
                <span>Output</span>
                <span className="runtime">{lastRunTime ? `${lastRunTime} ms` : ''}</span>
              </div>
              <div className="console-body">
                {output.length === 0 ? (
                  <div className="console-empty">Run the code to see output</div>
                ) : (
                  output.map((l, i) => <div key={i} className="console-line">{l}</div>)
                )}
              </div>
            </div>

            <div className="card riddle-card">
              <h4>Coding Riddle</h4>
              <div className="riddle-question">{RIDDLES[riddleIndex].question}</div>
              <div className="riddle-controls">
                <button className="secondary" onClick={toggleRiddleAnswer}>{showRiddleAnswer ? 'Hide Answer' : 'Show Answer'}</button>
                <button className="primary" onClick={solveRiddle} disabled={solvedRiddles.includes(RIDDLES[riddleIndex].id)}>Solved (+5 pts)</button>
                <button className="secondary" onClick={nextRiddle}>Next</button>
              </div>
              {showRiddleAnswer && <div className="riddle-answer">Answer: {RIDDLES[riddleIndex].answer}</div>}
              {solvedRiddles.includes(RIDDLES[riddleIndex].id) && <div className="riddle-solved">✅ Already solved</div>}
            </div>
          </div>
        </aside>
      </section>

      <footer className="qotd-footer">
        <small>Made with ❤️ for TechLearn Solutions — Practice one problem a day.</small>
      </footer>
    </main>
  )
}
