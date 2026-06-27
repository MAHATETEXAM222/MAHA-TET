// ============================================================
//  MAHA TET Mock Test — Application Logic (Multi-Paper)
// ============================================================

const TEST_DURATION_MINUTES = 30;

// ── State ─────────────────────────────────────────────────────
let selectedPaper = null;   // Reference to chosen paper object
let QUESTIONS = [];         // Active question set
let TOTAL_QUESTIONS = 30;
let currentQuestion = 0;
let userAnswers = [];
let timerInterval = null;
let timeRemaining = TEST_DURATION_MINUTES * 60;
let testStarted = false;
let testEnded = false;

// ── DOM refs ──────────────────────────────────────────────────
const $startScreen   = document.getElementById('start-screen');
const $testScreen    = document.getElementById('test-screen');
const $resultScreen  = document.getElementById('result-screen');
const $timerDisplay  = document.getElementById('timer-display');
const $timerBox      = document.getElementById('timer-box');
const $progressFill  = document.getElementById('progress-fill');
const $progressCount = document.getElementById('progress-count');
const $questionCard  = document.getElementById('question-card');
const $questionGrid  = document.getElementById('question-grid');
const $prevBtn       = document.getElementById('prev-btn');
const $nextBtn       = document.getElementById('next-btn');
const $submitBtn     = document.getElementById('submit-btn');
const $navIndicator  = document.getElementById('nav-indicator');
const $paperCards    = document.getElementById('paper-cards');
const $testTitle     = document.getElementById('test-title');
const $testSubtitle  = document.getElementById('test-subtitle');
const $diffLabel     = document.getElementById('difficulty-label');

// ── Initialize Paper Selection ────────────────────────────────
function initPaperCards() {
  let html = '';
  ALL_PAPERS.forEach((paper, idx) => {
    const diffClass = paper.difficulty.toLowerCase();
    html += `
      <div class="paper-card ${diffClass}" onclick="selectPaper(${idx})" id="paper-card-${idx}">
        <div class="card-icon">${paper.icon}</div>
        <div class="card-title">${paper.title}</div>
        <div class="card-title-mr">${paper.titleMr}</div>
        <div class="card-desc">${paper.description}</div>
        <span class="card-difficulty">● ${paper.difficulty}</span>
      </div>`;
  });
  $paperCards.innerHTML = html;
}

// ── Select Paper & Start ──────────────────────────────────────
function selectPaper(index) {
  selectedPaper = ALL_PAPERS[index];
  QUESTIONS = selectedPaper.questions;
  TOTAL_QUESTIONS = QUESTIONS.length;
  userAnswers = new Array(TOTAL_QUESTIONS).fill(null);
  currentQuestion = 0;
  timeRemaining = TEST_DURATION_MINUTES * 60;
  testStarted = false;
  testEnded = false;

  // Update header info
  $testTitle.textContent = selectedPaper.title;
  $testSubtitle.textContent = selectedPaper.titleMr;
  $diffLabel.textContent = selectedPaper.difficulty;

  startTest();
}

// ── Start Test ────────────────────────────────────────────────
function startTest() {
  testStarted = true;
  $startScreen.classList.add('hidden');
  $testScreen.classList.remove('hidden');
  $resultScreen.classList.add('hidden');
  buildQuestionGrid();
  renderQuestion();
  startTimer();
}

// ── Timer ─────────────────────────────────────────────────────
function startTimer() {
  updateTimerDisplay();
  timerInterval = setInterval(() => {
    timeRemaining--;
    if (timeRemaining <= 0) {
      timeRemaining = 0;
      clearInterval(timerInterval);
      autoSubmit();
    }
    updateTimerDisplay();
  }, 1000);
}

function updateTimerDisplay() {
  const mins = Math.floor(timeRemaining / 60);
  const secs = timeRemaining % 60;
  $timerDisplay.textContent =
    String(mins).padStart(2, '0') + ':' + String(secs).padStart(2, '0');

  $timerBox.classList.remove('warning', 'danger');
  if (timeRemaining <= 60) {
    $timerBox.classList.add('danger');
  } else if (timeRemaining <= 300) {
    $timerBox.classList.add('warning');
  }
}

function autoSubmit() {
  if (testEnded) return;
  showResult();
}

// ── Render Question ───────────────────────────────────────────
function renderQuestion() {
  const q = QUESTIONS[currentQuestion];
  const optionLetters = ['A', 'B', 'C', 'D'];

  let optionsHTML = '';
  q.options.forEach((opt, i) => {
    const isSelected = userAnswers[currentQuestion] === i;
    optionsHTML += `
      <button class="option-btn ${isSelected ? 'selected' : ''}"
              onclick="selectOption(${i})" id="option-${i}">
        <span class="option-indicator">${optionLetters[i]}</span>
        <span class="option-text">${opt}</span>
      </button>`;
  });

  $questionCard.innerHTML = `
    <div class="question-number">
      <span class="badge">Q${currentQuestion + 1}</span>
      <span>of ${TOTAL_QUESTIONS}</span>
    </div>
    <div class="question-text">${q.question}</div>
    <div class="options-list">${optionsHTML}</div>`;

  // Update nav
  $prevBtn.disabled = currentQuestion === 0;
  $nextBtn.classList.toggle('hidden', currentQuestion === TOTAL_QUESTIONS - 1);
  $submitBtn.classList.toggle('hidden', currentQuestion !== TOTAL_QUESTIONS - 1);
  $navIndicator.textContent = `${currentQuestion + 1} / ${TOTAL_QUESTIONS}`;

  // Update progress
  const answered = userAnswers.filter(a => a !== null).length;
  $progressFill.style.width = ((answered / TOTAL_QUESTIONS) * 100) + '%';
  $progressCount.textContent = `${answered} / ${TOTAL_QUESTIONS} answered`;

  updateQuestionGrid();
}

// ── Select Option ─────────────────────────────────────────────
function selectOption(index) {
  userAnswers[currentQuestion] = index;
  renderQuestion();
}

// ── Navigation ────────────────────────────────────────────────
function prevQuestion() {
  if (currentQuestion > 0) {
    currentQuestion--;
    renderQuestion();
  }
}

function nextQuestion() {
  if (currentQuestion < TOTAL_QUESTIONS - 1) {
    currentQuestion++;
    renderQuestion();
  }
}

function goToQuestion(index) {
  currentQuestion = index;
  renderQuestion();
  $questionCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

// ── Question Grid ─────────────────────────────────────────────
function buildQuestionGrid() {
  let html = '';
  for (let i = 0; i < TOTAL_QUESTIONS; i++) {
    html += `<div class="grid-cell" id="grid-${i}" onclick="goToQuestion(${i})">${i + 1}</div>`;
  }
  $questionGrid.innerHTML = html;
}

function updateQuestionGrid() {
  for (let i = 0; i < TOTAL_QUESTIONS; i++) {
    const cell = document.getElementById(`grid-${i}`);
    if (!cell) continue;
    cell.className = 'grid-cell';
    if (i === currentQuestion) cell.classList.add('active');
    if (userAnswers[i] !== null) cell.classList.add('answered');
  }
}

// ── Submit / Result ───────────────────────────────────────────
function confirmSubmit() {
  const unanswered = userAnswers.filter(a => a === null).length;
  let msg = 'Are you sure you want to submit the test?';
  if (unanswered > 0) {
    msg = `You have ${unanswered} unanswered question(s). Are you sure you want to submit?`;
  }
  if (confirm(msg)) {
    showResult();
  }
}

function showResult() {
  testEnded = true;
  clearInterval(timerInterval);

  $testScreen.classList.add('hidden');
  $resultScreen.classList.remove('hidden');

  // Calculate
  let correct = 0, wrong = 0, skipped = 0;
  QUESTIONS.forEach((q, i) => {
    if (userAnswers[i] === null) skipped++;
    else if (userAnswers[i] === q.answer) correct++;
    else wrong++;
  });

  const percentage = Math.round((correct / TOTAL_QUESTIONS) * 100);

  // Determine result message
  let emoji, title, subtitle;
  if (percentage >= 80) {
    emoji = '🏆'; title = 'Outstanding!'; subtitle = 'You did an excellent job!';
  } else if (percentage >= 60) {
    emoji = '🎉'; title = 'Well Done!'; subtitle = 'Good performance, keep practicing!';
  } else if (percentage >= 40) {
    emoji = '💪'; title = 'Keep Going!'; subtitle = 'You\'re getting there, more practice needed.';
  } else {
    emoji = '📚'; title = 'Needs Improvement'; subtitle = 'Focus on weak areas and try again!';
  }

  // Score circle
  const circumference = 2 * Math.PI * 58;
  const offset = circumference - (percentage / 100) * circumference;
  const strokeColor = percentage >= 60 ? 'var(--clr-correct)' : percentage >= 40 ? 'var(--clr-skipped)' : 'var(--clr-wrong)';

  // Time spent
  const timeSpent = (TEST_DURATION_MINUTES * 60) - timeRemaining;
  const minsSpent = Math.floor(timeSpent / 60);
  const secsSpent = timeSpent % 60;

  const paperInfo = selectedPaper ? `${selectedPaper.title} (${selectedPaper.difficulty})` : 'Mock Test';

  let resultHTML = `
    <div class="result-hero">
      <div class="result-emoji">${emoji}</div>
      <h2 class="result-title">${title}</h2>
      <p class="result-subtitle">${subtitle}</p>
      <p style="color: var(--clr-primary-light); font-size: 0.85rem; font-weight: 600; margin-bottom: 20px;">
        ${paperInfo}
      </p>

      <div class="score-circle-wrapper">
        <div class="score-circle">
          <svg viewBox="0 0 128 128">
            <circle class="track" cx="64" cy="64" r="58" />
            <circle class="fill" cx="64" cy="64" r="58"
              stroke="${strokeColor}"
              stroke-dasharray="${circumference}"
              stroke-dashoffset="${circumference}"
              id="score-fill" />
          </svg>
          <div class="score-text">
            <div class="score-value" id="score-value">0%</div>
            <div class="score-label">Score</div>
          </div>
        </div>
      </div>

      <p style="color: var(--clr-text-muted); font-size: 0.85rem;">
        Time spent: <strong>${minsSpent}m ${secsSpent}s</strong> &nbsp;|&nbsp;
        ${correct}/${TOTAL_QUESTIONS} correct
      </p>
    </div>

    <div class="stats-grid">
      <div class="stat-card correct">
        <div class="stat-icon">✅</div>
        <div class="stat-value">${correct}</div>
        <div class="stat-label">Correct</div>
      </div>
      <div class="stat-card wrong">
        <div class="stat-icon">❌</div>
        <div class="stat-value">${wrong}</div>
        <div class="stat-label">Wrong</div>
      </div>
      <div class="stat-card skipped">
        <div class="stat-icon">⏭️</div>
        <div class="stat-value">${skipped}</div>
        <div class="stat-label">Skipped</div>
      </div>
    </div>

    <div class="result-actions">
      <button class="nav-btn primary" onclick="retakeTest()">🔄 Retake Same Paper</button>
      <button class="nav-btn" onclick="goHome()">📄 Choose Another Paper</button>
      <button class="nav-btn" onclick="toggleReview()">📋 Detailed Review</button>
    </div>

    <!-- OMR ANSWER SHEET -->
    <div class="omr-section">
      <h3 class="section-title">📄 OMR Answer Sheet</h3>
      ${buildOMRSheet(correct, wrong, skipped)}
    </div>

    <div class="review-section hidden" id="review-section">
      <h3 class="section-title">📝 Detailed Question Review</h3>
      ${buildReviewCards()}
    </div>`;

  $resultScreen.innerHTML = resultHTML;

  // Animate score
  setTimeout(() => {
    const fillEl = document.getElementById('score-fill');
    const valueEl = document.getElementById('score-value');
    if (fillEl) fillEl.style.strokeDashoffset = offset;
    animateNumber(valueEl, 0, percentage, 1200);
  }, 300);

  // Confetti for good scores
  if (percentage >= 60) launchConfetti();

  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function buildReviewCards() {
  const optionLetters = ['A', 'B', 'C', 'D'];
  let html = '';

  QUESTIONS.forEach((q, i) => {
    const userAns = userAnswers[i];
    let status, statusClass;
    if (userAns === null) {
      status = '⏭️ Skipped'; statusClass = 'skipped';
    } else if (userAns === q.answer) {
      status = '✅ Correct'; statusClass = 'correct';
    } else {
      status = '❌ Wrong'; statusClass = 'wrong';
    }

    let optionsReview = '';
    q.options.forEach((opt, j) => {
      let cls = 'option-btn disabled';
      if (j === q.answer) cls += ' correct';
      else if (j === userAns && userAns !== q.answer) cls += ' wrong';

      optionsReview += `
        <div class="${cls}">
          <span class="option-indicator">${optionLetters[j]}</span>
          <span class="option-text">${opt}</span>
        </div>`;
    });

    html += `
      <div class="review-card">
        <span class="question-status ${statusClass}">${status}</span>
        <div class="question-number">
          <span class="badge">Q${i + 1}</span>
        </div>
        <div class="question-text">${q.question}</div>
        <div class="options-list">${optionsReview}</div>
      </div>`;
  });

  return html;
}

function toggleReview() {
  const section = document.getElementById('review-section');
  section.classList.toggle('hidden');
  if (!section.classList.contains('hidden')) {
    section.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

// ── OMR Answer Sheet Builder ──────────────────────────────────
function buildOMRSheet(correct, wrong, skipped) {
  const optionLetters = ['A', 'B', 'C', 'D'];
  const half = Math.ceil(TOTAL_QUESTIONS / 2);

  // Build rows for a column
  function buildColumn(start, end) {
    let rows = '';
    for (let i = start; i < end; i++) {
      const q = QUESTIONS[i];
      const userAns = userAnswers[i];
      const correctAns = q.answer;
      const isCorrect = userAns === correctAns;
      const isSkipped = userAns === null;

      let bubbles = '';
      for (let j = 0; j < 4; j++) {
        let bubbleClass = 'omr-bubble';

        if (isSkipped) {
          // Skipped: highlight correct answer in yellow
          if (j === correctAns) bubbleClass += ' skipped-correct';
        } else if (isCorrect) {
          // Correct: the selected bubble is green
          if (j === correctAns) bubbleClass += ' correct';
        } else {
          // Wrong: user's pick is red, correct answer is outlined green
          if (j === userAns) bubbleClass += ' wrong';
          else if (j === correctAns) bubbleClass += ' correct-outline';
        }

        bubbles += `<div class="${bubbleClass}">${optionLetters[j]}</div>`;
      }

      // Status emoji
      let statusEmoji = '';
      if (isSkipped) statusEmoji = '⚠️';
      else if (isCorrect) statusEmoji = '✅';
      else statusEmoji = '❌';

      rows += `
        <div class="omr-row">
          <div class="omr-qnum">${i + 1}.</div>
          <div class="omr-bubbles">${bubbles}</div>
          <div class="omr-status">${statusEmoji}</div>
        </div>`;
    }
    return rows;
  }

  const paperTitle = selectedPaper ? selectedPaper.title : 'Mock Test';

  return `
    <div class="omr-sheet">
      <div class="omr-header">
        <h3>📄 OMR Answer Sheet — ${paperTitle}</h3>
        <p>MAHA TET Mock Test • ${TOTAL_QUESTIONS} Questions • Mathematics</p>
      </div>

      <div class="omr-legend">
        <div class="omr-legend-item"><div class="omr-legend-bubble correct"></div> Correct</div>
        <div class="omr-legend-item"><div class="omr-legend-bubble wrong"></div> Wrong</div>
        <div class="omr-legend-item"><div class="omr-legend-bubble skipped"></div> Skipped</div>
        <div class="omr-legend-item"><div class="omr-legend-bubble" style="border-color:#16a34a;border-width:3px"></div> Correct Answer</div>
      </div>

      <div class="omr-body">
        <div class="omr-column">${buildColumn(0, half)}</div>
        <div class="omr-column">${buildColumn(half, TOTAL_QUESTIONS)}</div>
      </div>

      <div class="omr-footer">
        <div class="omr-footer-stat">✅ Correct: <strong>${correct}</strong></div>
        <div class="omr-footer-stat">❌ Wrong: <strong>${wrong}</strong></div>
        <div class="omr-footer-stat">⚠️ Skipped: <strong>${skipped}</strong></div>
        <div class="omr-footer-stat">📊 Score: <strong>${Math.round((correct/TOTAL_QUESTIONS)*100)}%</strong></div>
      </div>
    </div>`;
}

// ── Retake / Home ─────────────────────────────────────────────
function retakeTest() {
  // Reset state and restart the same paper
  currentQuestion = 0;
  userAnswers = new Array(TOTAL_QUESTIONS).fill(null);
  timeRemaining = TEST_DURATION_MINUTES * 60;
  testStarted = false;
  testEnded = false;

  $resultScreen.classList.add('hidden');
  startTest();
}

function goHome() {
  // Go back to paper selection
  clearInterval(timerInterval);
  testStarted = false;
  testEnded = false;
  selectedPaper = null;

  $testScreen.classList.add('hidden');
  $resultScreen.classList.add('hidden');
  $startScreen.classList.remove('hidden');
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ── Animation Helper ──────────────────────────────────────────
function animateNumber(el, start, end, duration) {
  const startTime = performance.now();
  function update(currentTime) {
    const elapsed = currentTime - startTime;
    const progress = Math.min(elapsed / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    const current = Math.round(start + (end - start) * eased);
    el.textContent = current + '%';
    if (progress < 1) requestAnimationFrame(update);
  }
  requestAnimationFrame(update);
}

// ── Confetti ──────────────────────────────────────────────────
function launchConfetti() {
  const container = document.createElement('div');
  container.className = 'confetti-container';
  document.body.appendChild(container);

  const colors = ['#e65100', '#ff8a50', '#1a237e', '#534bae', '#00c853', '#ffc107', '#ff1744', '#ffffff'];

  for (let i = 0; i < 80; i++) {
    const confetti = document.createElement('div');
    confetti.className = 'confetti';
    confetti.style.left = Math.random() * 100 + '%';
    confetti.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
    confetti.style.width = (Math.random() * 8 + 4) + 'px';
    confetti.style.height = (Math.random() * 8 + 4) + 'px';
    confetti.style.borderRadius = Math.random() > 0.5 ? '50%' : '2px';
    confetti.style.animationDelay = (Math.random() * 2) + 's';
    confetti.style.animationDuration = (Math.random() * 2 + 2) + 's';
    container.appendChild(confetti);
  }

  setTimeout(() => container.remove(), 5000);
}

// ── Keyboard shortcuts ────────────────────────────────────────
document.addEventListener('keydown', (e) => {
  if (!testStarted || testEnded) return;

  switch (e.key) {
    case 'ArrowLeft':
      prevQuestion();
      break;
    case 'ArrowRight':
      nextQuestion();
      break;
    case '1': case 'a': case 'A':
      selectOption(0);
      break;
    case '2': case 'b': case 'B':
      selectOption(1);
      break;
    case '3': case 'c': case 'C':
      selectOption(2);
      break;
    case '4': case 'd': case 'D':
      selectOption(3);
      break;
  }
});

// ── Init on load ──────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  initPaperCards();
});
