/* ─────────────────────────────────────────
   Soft Calc — script.js
   ───────────────────────────────────────── */

const expressionEl = document.getElementById('expression');
const resultEl     = document.getElementById('result');

// ── State ──────────────────────────────────
let current    = '';   // current input string
let prevResult = null; // last evaluated result
let justEvaled = false;// flag: equals was just pressed

// ── Helpers ────────────────────────────────
function updateDisplay(expr, res) {
  expressionEl.textContent = expr;
  resultEl.textContent     = res;
}

function clearMissYou() {
  resultEl.classList.remove('miss-you');
}

// ── "I Miss You" Easter Egg ─────────────────
// Uncomment the block below (and comment out the normal equals handler inside
// handleEquals) to restore full calculation on = press.
//
   function showMissYou() {
    /* NORMAL EQUALS — calculate and show result */
     if (current === '') return;
     try {
       const expr   = current.replace(/÷/g, '/').replace(/×/g, '*');
       const answer = Function('"use strict"; return (' + expr + ')')();
      expressionEl.textContent = current + ' =';
       resultEl.textContent     = +answer.toFixed(10);
       resultEl.classList.remove('miss-you');
       prevResult = String(+answer.toFixed(10));
       current    = prevResult;
       justEvaled = true;
     } catch {
       updateDisplay('', 'Error');
       current = '';
     }
   }

function showMissYou() {
  /* EASTER EGG — display "I miss you ♡" instead of result */
  expressionEl.textContent = current + ' =';
  resultEl.textContent     = 'I miss you ♡';
  resultEl.classList.add('miss-you');
  current    = '';
  justEvaled = true;
}

// ── Core Logic ─────────────────────────────
function handleNumber(val) {
  clearMissYou();
  if (justEvaled) {
    // Start fresh after equals
    current    = val;
    justEvaled = false;
  } else {
    // Prevent multiple leading zeros
    if (current === '0' && val === '0') return;
    current += val;
  }
  updateDisplay('', current);
}

function handleOperator(val) {
  clearMissYou();
  justEvaled = false;

  if (current === '' && prevResult !== null) {
    current = prevResult;
  }
  if (current === '') return;

  // Replace last operator if one is already at the end
  const lastChar = current.slice(-1);
  if (['+', '-', '*', '/', '%'].includes(lastChar)) {
    current = current.slice(0, -1) + val;
  } else {
    current += val;
  }
  updateDisplay(current, current);
}

function handleDot() {
  clearMissYou();
  justEvaled = false;

  if (current === '') { current = '0'; }

  // Find the last number segment and make sure it has no dot yet
  const segments = current.split(/[\+\-\*\/\%]/);
  const last = segments[segments.length - 1];
  if (last.includes('.')) return;

  current += '.';
  updateDisplay('', current);
}

function handleClear() {
  current    = '';
  prevResult = null;
  justEvaled = false;
  clearMissYou();
  updateDisplay('', '0');
}

function handleEquals() {
  if (current === '' || justEvaled) return;

  /* ── Activate the easter egg ── */
  //showMissYou();

//To use full calculation instead, comment out showMissYou() above
//and uncomment the block below:

  try {
    const answer = Function('"use strict"; return (' + current + ')')();
    expressionEl.textContent = current + ' =';
    resultEl.textContent     = +answer.toFixed(10);
    resultEl.classList.remove('miss-you');
    prevResult = String(+answer.toFixed(10));
    current    = prevResult;
    justEvaled = true;
  } catch {
    updateDisplay('', 'Error');
    current = '';
  }
}

// ── Event Delegation ───────────────────────
document.querySelector('.buttons').addEventListener('click', (e) => {
  const btn = e.target.closest('.btn');
  if (!btn) return;

  const action = btn.dataset.action;
  const value  = btn.dataset.value;

  switch (action) {
    case 'number':   handleNumber(value);   break;
    case 'operator': handleOperator(value); break;
    case 'dot':      handleDot();           break;
    case 'clear':    handleClear();         break;
    case 'equals':   handleEquals();        break;
  }
});

// ── Keyboard Support ───────────────────────
document.addEventListener('keydown', (e) => {
  if (e.key >= '0' && e.key <= '9') handleNumber(e.key);
  else if (e.key === '+') handleOperator('+');
  else if (e.key === '-') handleOperator('-');
  else if (e.key === '*') handleOperator('*');
  else if (e.key === '/') { e.preventDefault(); handleOperator('/'); }
  else if (e.key === '%') handleOperator('%');
  else if (e.key === '.') handleDot();
  else if (e.key === 'Enter' || e.key === '=') handleEquals();
  else if (e.key === 'Backspace') {
    clearMissYou();
    current = current.slice(0, -1);
    updateDisplay('', current || '0');
  }
  else if (e.key === 'Escape') handleClear();
});