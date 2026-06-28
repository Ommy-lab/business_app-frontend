console.log("FORGOT PASSWORD SCRIPT LOADED");

let currentStep = 1;
let countdownTimer = null;
let userEmail = "";

// ── Step navigation ───────────────────────────────────────
function goStep(n) {
  // hide all panels
  document.querySelectorAll('.step-panel').forEach(p => p.classList.remove('active'));
  document.getElementById('successScreen').style.display = 'none';
  clearError();

  currentStep = n;
  document.getElementById(`step${n}`).classList.add('active');
  updateStepIndicator(n);
}

function updateStepIndicator(n) {
  const labels = [
    '',
    'Enter your email address',
    'Enter the verification code',
    'Create your new password'
  ];
  document.getElementById('stepLabel').textContent = labels[n] || '';

  for (let i = 1; i <= 3; i++) {
    const dot  = document.getElementById(`dot${i}`);
    const line = document.getElementById(`line${i}`);
    dot.classList.remove('active', 'done');
    if (i < n)       dot.classList.add('done');
    else if (i === n) dot.classList.add('active');
    if (line) {
      line.classList.toggle('done', i < n);
    }
  }
}

function showError(msg) {
  document.getElementById('errMsg').textContent = msg;
}
function clearError() {
  document.getElementById('errMsg').textContent = '';
}

// ── STEP 1: Send verification code ───────────────────────
function sendCode() {
  const email = document.getElementById('emailInput').value.trim();
  if (!email) { showError('Please enter your email address.'); return; }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    showError('Please enter a valid email address.'); return;
  }

  userEmail = email;
  clearError();

  const btn = document.querySelector('#step1 .btn-primary');
  btn.disabled = true;
  btn.textContent = 'Sending...';

  fetch("http://localhost:3000/forgot-password", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email })
  })
    .then(res => {
      if (!res.ok) throw new Error("Email not found");
      return res.json();
    })
    .then(() => {
      document.getElementById('emailDisplay').textContent = email;
      goStep(2);
      startCountdown(60);
    })
    .catch(err => {
      console.error("SEND CODE ERROR:", err);
      showError("We couldn't find an account with that email.");
    })
    .finally(() => {
      btn.disabled = false;
      btn.textContent = 'SEND VERIFICATION CODE';
    });
}

// ── STEP 2: OTP input handling ────────────────────────────
// Auto-jump between OTP boxes
document.addEventListener('DOMContentLoaded', () => {
  const boxes = document.querySelectorAll('.otp-box');
  boxes.forEach((box, i) => {
    box.addEventListener('input', () => {
      box.value = box.value.replace(/\D/g, ''); // digits only
      if (box.value && i < boxes.length - 1) boxes[i + 1].focus();
    });
    box.addEventListener('keydown', (e) => {
      if (e.key === 'Backspace' && !box.value && i > 0) boxes[i - 1].focus();
    });
    box.addEventListener('paste', (e) => {
      e.preventDefault();
      const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
      [...pasted].forEach((ch, idx) => {
        if (boxes[idx]) boxes[idx].value = ch;
      });
      if (boxes[Math.min(pasted.length, 5)]) boxes[Math.min(pasted.length, 5)].focus();
    });
  });
});

function getOtpValue() {
  return Array.from(document.querySelectorAll('.otp-box'))
    .map(b => b.value).join('');
}

function clearOtp() {
  document.querySelectorAll('.otp-box').forEach(b => b.value = '');
  document.getElementById('otp0').focus();
}

// ── Countdown timer ───────────────────────────────────────
function startCountdown(seconds) {
  const resendBtn   = document.getElementById('resendBtn');
  const countdownEl = document.getElementById('countdown');
  resendBtn.style.display  = 'none';
  countdownEl.style.display = 'inline';

  let remaining = seconds;
  countdownEl.textContent = ` (${remaining}s)`;

  clearInterval(countdownTimer);
  countdownTimer = setInterval(() => {
    remaining--;
    if (remaining <= 0) {
      clearInterval(countdownTimer);
      countdownEl.style.display = 'none';
      resendBtn.style.display   = 'inline';
    } else {
      countdownEl.textContent = ` (${remaining}s)`;
    }
  }, 1000);
}

function resendCode() {
  clearOtp();
  clearError();

  fetch("http://localhost:3000/forgot-password", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: userEmail })
  })
    .then(res => {
      if (!res.ok) throw new Error();
      return res.json();
    })
    .then(() => {
      startCountdown(60);
    })
    .catch(() => {
      showError("Failed to resend code. Please try again.");
    });
}

// ── STEP 2: Verify code ───────────────────────────────────
function verifyCode() {
  const code = getOtpValue();
  if (code.length < 6) { showError('Please enter the full 6-digit code.'); return; }
  clearError();

  const btn = document.querySelector('#step2 .btn-primary');
  btn.disabled = true;
  btn.textContent = 'Verifying...';

  fetch("http://localhost:3000/verify-code", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: userEmail, code })
  })
    .then(res => {
      if (!res.ok) throw new Error("Invalid code");
      return res.json();
    })
    .then(() => {
      clearInterval(countdownTimer);
      goStep(3);
    })
    .catch(() => {
      showError("Invalid or expired code. Please try again.");
      clearOtp();
    })
    .finally(() => {
      btn.disabled = false;
      btn.textContent = 'VERIFY CODE';
    });
}

// ── STEP 3: Password strength meter ──────────────────────
function checkStrength(pw) {
  const fill = document.getElementById('strengthFill');
  const text = document.getElementById('strengthText');
  let score = 0;
  if (pw.length >= 8)           score++;
  if (/[A-Z]/.test(pw))         score++;
  if (/[0-9]/.test(pw))         score++;
  if (/[^A-Za-z0-9]/.test(pw))  score++;

  const levels = [
    { pct: '0%',   color: '#e0e0e0', label: '' },
    { pct: '25%',  color: '#e53935', label: 'Weak' },
    { pct: '50%',  color: '#fb8c00', label: 'Fair' },
    { pct: '75%',  color: '#fdd835', label: 'Good' },
    { pct: '100%', color: '#43a047', label: 'Strong' },
  ];
  const lvl = levels[score];
  fill.style.width      = lvl.pct;
  fill.style.background = lvl.color;
  text.textContent      = lvl.label;
  text.style.color      = lvl.color;
}

function togglePw(id, icon) {
  const inp = document.getElementById(id);
  if (inp.type === 'password') { inp.type = 'text';     icon.textContent = '🙈'; }
  else                         { inp.type = 'password'; icon.textContent = '👁'; }
}

// ── STEP 3: Reset password ────────────────────────────────
function resetPassword() {
  const newPw  = document.getElementById('newPassword').value;
  const confPw = document.getElementById('confirmPassword').value;

  if (!newPw || !confPw)    { showError('Please fill in both password fields.'); return; }
  if (newPw.length < 8)     { showError('Password must be at least 8 characters.'); return; }
  if (newPw !== confPw)     { showError('Passwords do not match.'); return; }
  clearError();

  const btn = document.querySelector('#step3 .btn-primary');
  btn.disabled = true;
  btn.textContent = 'Resetting...';

  fetch("http://localhost:3000/reset-password", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: userEmail, password: newPw })
  })
    .then(res => {
      if (!res.ok) throw new Error("Reset failed");
      return res.json();
    })
    .then(() => {
      // Hide all step panels, show success
      document.querySelectorAll('.step-panel').forEach(p => p.classList.remove('active'));
      document.getElementById('stepLabel').textContent = '';
      document.getElementById('successScreen').style.display = 'flex';
      // Update dots — all done
      for (let i = 1; i <= 3; i++) {
        const dot = document.getElementById(`dot${i}`);
        dot.classList.remove('active');
        dot.classList.add('done');
        dot.textContent = '✓';
      }
      document.getElementById('line1').classList.add('done');
      document.getElementById('line2').classList.add('done');
    })
    .catch(() => {
      showError("Failed to reset password. Please start over.");
    })
    .finally(() => {
      btn.disabled = false;
      btn.textContent = 'RESET PASSWORD';
    });
}
