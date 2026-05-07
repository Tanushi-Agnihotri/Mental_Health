// ===================== MindWell — App Logic =====================
// Self-contained mental health journal + AI chatbot.
// Storage: localStorage (no backend needed).

const DB = {
  users: () => JSON.parse(localStorage.getItem('mw_users') || '[]'),
  saveUsers: (u) => localStorage.setItem('mw_users', JSON.stringify(u)),
  session: () => JSON.parse(localStorage.getItem('mw_session') || 'null'),
  setSession: (s) => localStorage.setItem('mw_session', JSON.stringify(s)),
  clearSession: () => localStorage.removeItem('mw_session'),
  entries: (email) => JSON.parse(localStorage.getItem('mw_entries_' + email) || '[]'),
  saveEntries: (email, e) => localStorage.setItem('mw_entries_' + email, JSON.stringify(e)),
};

const QUOTES = [
  "You don't have to be positive all the time. It's okay to feel sad, angry, frustrated.",
  "Healing is not linear. Be patient with yourself.",
  "Your feelings are valid. Always.",
  "Small steps every day still move you forward.",
  "You are stronger than you think.",
  "It's okay to rest. Rest is productive too.",
  "Progress, not perfection.",
  "Self-care isn't selfish. It's essential."
];

let selectedMood = null;

// ===================== AUTH =====================
function showAuth() {
  document.getElementById('authScreen').classList.remove('hidden');
  document.getElementById('appShell').classList.add('hidden');
}
function showApp() {
  document.getElementById('authScreen').classList.add('hidden');
  document.getElementById('appShell').classList.remove('hidden');
  const session = DB.session();
  document.getElementById('welcomeName').textContent = session.name.split(' ')[0];
  document.getElementById('sideUserName').textContent = session.name;
  refreshDashboard();
  refreshEntries();
}

// Tabs
document.querySelectorAll('.tab').forEach(tab => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.auth-form').forEach(f => f.classList.remove('active'));
    tab.classList.add('active');
    document.getElementById(tab.dataset.tab + 'Form').classList.add('active');
  });
});

// Signup
document.getElementById('signupForm').addEventListener('submit', e => {
  e.preventDefault();
  const name = document.getElementById('signupName').value.trim();
  const email = document.getElementById('signupEmail').value.trim().toLowerCase();
  const password = document.getElementById('signupPassword').value;
  const msg = document.getElementById('signupMsg');

  const users = DB.users();
  if (users.find(u => u.email === email)) {
    msg.textContent = 'An account with this email already exists.';
    msg.classList.remove('success');
    return;
  }
  users.push({ name, email, password, joined: Date.now() });
  DB.saveUsers(users);
  DB.setSession({ name, email });
  msg.textContent = 'Account created! Loading...';
  msg.classList.add('success');
  setTimeout(showApp, 600);
});

// Login
document.getElementById('loginForm').addEventListener('submit', e => {
  e.preventDefault();
  const email = document.getElementById('loginEmail').value.trim().toLowerCase();
  const password = document.getElementById('loginPassword').value;
  const msg = document.getElementById('loginMsg');

  const user = DB.users().find(u => u.email === email && u.password === password);
  if (!user) {
    msg.textContent = 'Invalid email or password.';
    msg.classList.remove('success');
    return;
  }
  DB.setSession({ name: user.name, email: user.email });
  msg.textContent = 'Welcome back!';
  msg.classList.add('success');
  setTimeout(showApp, 400);
});

// Logout
document.getElementById('logoutBtn').addEventListener('click', () => {
  DB.clearSession();
  showAuth();
});

// ===================== NAV =====================
document.querySelectorAll('.nav-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById('page-' + btn.dataset.page).classList.add('active');
    if (btn.dataset.page === 'dashboard') refreshDashboard();
    if (btn.dataset.page === 'entries') refreshEntries();
  });
});

// ===================== JOURNAL =====================
document.querySelectorAll('#moodPicker button').forEach(b => {
  b.addEventListener('click', () => {
    document.querySelectorAll('#moodPicker button').forEach(x => x.classList.remove('selected'));
    b.classList.add('selected');
    selectedMood = parseInt(b.dataset.mood);
  });
});

document.getElementById('saveEntryBtn').addEventListener('click', () => {
  const session = DB.session();
  const title = document.getElementById('entryTitle').value.trim();
  const text = document.getElementById('entryText').value.trim();
  const tags = document.getElementById('entryTags').value
    .split(',').map(t => t.trim()).filter(Boolean);
  const msg = document.getElementById('entryMsg');

  if (!title || !text) {
    msg.textContent = 'Please add a title and your thoughts.';
    msg.classList.remove('success');
    return;
  }
  if (!selectedMood) {
    msg.textContent = 'Please select your mood.';
    msg.classList.remove('success');
    return;
  }

  const entries = DB.entries(session.email);
  entries.unshift({
    id: Date.now(),
    title, text, tags,
    mood: selectedMood,
    date: new Date().toISOString()
  });
  DB.saveEntries(session.email, entries);

  msg.textContent = 'Entry saved! Take a deep breath. 💙';
  msg.classList.add('success');
  document.getElementById('entryTitle').value = '';
  document.getElementById('entryText').value = '';
  document.getElementById('entryTags').value = '';
  document.querySelectorAll('#moodPicker button').forEach(x => x.classList.remove('selected'));
  selectedMood = null;
  refreshEntries();
  refreshDashboard();
});

document.getElementById('clearEntryBtn').addEventListener('click', () => {
  document.getElementById('entryTitle').value = '';
  document.getElementById('entryText').value = '';
  document.getElementById('entryTags').value = '';
  document.querySelectorAll('#moodPicker button').forEach(x => x.classList.remove('selected'));
  selectedMood = null;
  document.getElementById('entryMsg').textContent = '';
});

// ===================== ENTRIES LIST =====================
const moodEmoji = { 1: '😞', 2: '😕', 3: '😐', 4: '🙂', 5: '😄' };

function refreshEntries(filter = '') {
  const session = DB.session();
  if (!session) return;
  const list = DB.entries(session.email);
  const container = document.getElementById('entriesList');
  const f = filter.toLowerCase();
  const filtered = list.filter(e =>
    !f || e.title.toLowerCase().includes(f) ||
    e.text.toLowerCase().includes(f) ||
    e.tags.some(t => t.toLowerCase().includes(f))
  );

  if (!filtered.length) {
    container.innerHTML = '<p class="empty">No entries yet. Start by writing your first journal! 🌱</p>';
    return;
  }

  container.innerHTML = filtered.map(e => `
    <div class="entry-item">
      <button class="delete-btn" data-id="${e.id}">🗑</button>
      <h4>${moodEmoji[e.mood]} ${escapeHtml(e.title)}</h4>
      <div class="meta">
        <span>${new Date(e.date).toLocaleString()}</span>
      </div>
      <p>${escapeHtml(e.text).slice(0, 250)}${e.text.length > 250 ? '...' : ''}</p>
      <div class="tags">
        ${e.tags.map(t => `<span class="tag">#${escapeHtml(t)}</span>`).join('')}
      </div>
    </div>
  `).join('');

  container.querySelectorAll('.delete-btn').forEach(b => {
    b.addEventListener('click', (ev) => {
      ev.stopPropagation();
      const id = parseInt(b.dataset.id);
      const updated = DB.entries(session.email).filter(x => x.id !== id);
      DB.saveEntries(session.email, updated);
      refreshEntries(filter);
      refreshDashboard();
    });
  });
}

document.getElementById('searchEntries').addEventListener('input', e => {
  refreshEntries(e.target.value);
});

// ===================== DASHBOARD =====================
function refreshDashboard() {
  const session = DB.session();
  if (!session) return;
  const entries = DB.entries(session.email);
  document.getElementById('statEntries').textContent = entries.length;

  // Average mood
  const avg = entries.length
    ? (entries.reduce((s, e) => s + e.mood, 0) / entries.length).toFixed(1)
    : '—';
  document.getElementById('statMood').textContent =
    avg === '—' ? '—' : avg + (avg >= 4 ? ' 😄' : avg >= 3 ? ' 🙂' : ' 😕');

  // Last entry
  document.getElementById('statLast').textContent = entries.length
    ? new Date(entries[0].date).toLocaleDateString()
    : '—';

  // Streak — consecutive days with at least one entry, ending today/yesterday
  let streak = 0;
  if (entries.length) {
    const days = new Set(entries.map(e => new Date(e.date).toDateString()));
    let d = new Date();
    while (days.has(d.toDateString())) {
      streak++;
      d.setDate(d.getDate() - 1);
    }
  }
  document.getElementById('statStreak').textContent = streak;

  // Daily quote
  document.getElementById('dailyQuote').textContent =
    '"' + QUOTES[new Date().getDate() % QUOTES.length] + '"';

  drawMoodChart(entries);
}

// Tiny canvas chart — last 14 entries
function drawMoodChart(entries) {
  const canvas = document.getElementById('moodChart');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const w = canvas.width = canvas.offsetWidth;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);

  const data = entries.slice(0, 14).reverse();
  if (!data.length) {
    ctx.fillStyle = '#9ca3af';
    ctx.font = '13px system-ui';
    ctx.textAlign = 'center';
    ctx.fillText('No data yet — write your first entry!', w / 2, h / 2);
    return;
  }

  // gridlines
  ctx.strokeStyle = '#e5e7eb'; ctx.lineWidth = 1;
  for (let i = 1; i <= 5; i++) {
    const y = h - (i / 5) * (h - 20) - 10;
    ctx.beginPath(); ctx.moveTo(30, y); ctx.lineTo(w - 10, y); ctx.stroke();
    ctx.fillStyle = '#9ca3af'; ctx.font = '10px system-ui'; ctx.textAlign = 'right';
    ctx.fillText(i, 25, y + 3);
  }

  // line
  ctx.strokeStyle = '#7c3aed'; ctx.lineWidth = 2.5; ctx.beginPath();
  const stepX = (w - 50) / Math.max(1, data.length - 1);
  data.forEach((e, i) => {
    const x = 35 + i * stepX;
    const y = h - (e.mood / 5) * (h - 20) - 10;
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  });
  ctx.stroke();

  // points
  data.forEach((e, i) => {
    const x = 35 + i * stepX;
    const y = h - (e.mood / 5) * (h - 20) - 10;
    ctx.fillStyle = '#a78bfa';
    ctx.beginPath(); ctx.arc(x, y, 4, 0, 2 * Math.PI); ctx.fill();
  });
}

// Quick check-in
document.querySelectorAll('#moodQuick button').forEach(b => {
  b.addEventListener('click', () => {
    document.querySelectorAll('#moodQuick button').forEach(x => x.classList.remove('selected'));
    b.classList.add('selected');
    const mood = parseInt(b.dataset.mood);
    const session = DB.session();
    const entries = DB.entries(session.email);
    entries.unshift({
      id: Date.now(),
      title: 'Quick check-in',
      text: 'Logged a quick mood check-in.',
      tags: ['check-in'],
      mood,
      date: new Date().toISOString()
    });
    DB.saveEntries(session.email, entries);
    setTimeout(() => {
      b.classList.remove('selected');
      refreshDashboard();
    }, 800);
  });
});

// ===================== AI CHATBOT =====================
// Rule-based supportive companion. Works offline — no API key required.
// (Optional: drop in Gemini API call inside botReply() if a key is configured.)

const chatWindow = document.getElementById('chatWindow');
const chatInput = document.getElementById('chatInput');

function appendMsg(text, sender = 'bot') {
  const div = document.createElement('div');
  div.className = 'chat-msg ' + sender;
  div.textContent = text;
  chatWindow.appendChild(div);
  chatWindow.scrollTop = chatWindow.scrollHeight;
}

function botReply(userText) {
  const t = userText.toLowerCase();

  // Crisis detection — always first
  if (/suicid|kill myself|end my life|don'?t want to live|hurt myself/.test(t)) {
    return "I'm really concerned about what you're sharing, and I'm glad you reached out. Please contact a crisis helpline right now — iCall: 9152987821 or AASRA: 9820466726. You are not alone, and your life matters. Would you like me to share more resources?";
  }
  if (/anxious|anxiety|panic|nervous|worried/.test(t)) {
    return "Anxiety can feel overwhelming. Let's try the 5-4-3-2-1 grounding exercise: name 5 things you see, 4 you can touch, 3 you hear, 2 you smell, 1 you taste. It pulls your mind back to the present. Want me to walk you through a breathing exercise too?";
  }
  if (/sad|depress|down|low|lonely|empty/.test(t)) {
    return "I hear you, and I'm sorry you're feeling this way. Your feelings are valid. Sometimes writing a journal entry about what's weighing on you can help — even just one line. Would you like a small task to lift your mood, like a 5-minute walk or texting one person you trust?";
  }
  if (/stress|overwhelm|too much|burnout|tired/.test(t)) {
    return "It sounds like you're carrying a lot. Try this: write down everything on your mind on paper, then circle just ONE thing to do today. Everything else can wait. What's the one thing that feels most important right now?";
  }
  if (/sleep|insomnia|can'?t sleep|tired/.test(t)) {
    return "Sleep struggles are exhausting. Try the 4-7-8 breath: inhale 4s, hold 7s, exhale 8s. Avoid screens 30 mins before bed. Keep the room cool and dark. Would you like a calming visualization to try tonight?";
  }
  if (/angry|frustrat|mad|rage/.test(t)) {
    return "Anger is a valid signal something needs attention. Try a physical release — push against a wall for 30 seconds, or walk briskly for 5 minutes. Then journal about what triggered it. What happened?";
  }
  if (/breath|breathing/.test(t)) {
    return "Let's breathe together. Inhale slowly through your nose for 4 counts... hold for 7... exhale through your mouth for 8 counts. Repeat 4 times. Notice how your shoulders soften. Try it now and tell me how you feel. 🌬️";
  }
  if (/motivat|inspir|hopeless|stuck|give up/.test(t)) {
    return "When motivation feels gone, action creates motivation — not the other way around. Pick one tiny thing: make your bed, drink water, send one message. Small wins add up. What's the smallest step you could take in the next 5 minutes?";
  }
  if (/grateful|thank|happy|good|great/.test(t)) {
    return "That's wonderful to hear! 💜 Capturing positive moments helps you remember them on harder days. Try writing 3 things you're grateful for in a journal entry — even small ones count.";
  }
  if (/hello|hi|hey|start/.test(t)) {
    return "Hi there 💙 I'm MindWell, your companion. I'm here to listen without judgment. How are you feeling right now — emotionally or physically?";
  }
  if (/help|what can you/.test(t)) {
    return "I can help you with: anxiety techniques, breathing exercises, sleep tips, mood reflection, motivation, or just listening. Try saying 'I feel anxious' or 'help me sleep'. You can also write a journal entry from the sidebar.";
  }
  // Default
  const defaults = [
    "Thank you for sharing that with me. Can you tell me more about what's on your mind?",
    "I'm listening. How long have you been feeling this way?",
    "That sounds important. What do you think is at the root of it?",
    "I hear you. Would it help to write this down as a journal entry?",
    "You're brave for putting this into words. What would feel supportive right now?"
  ];
  return defaults[Math.floor(Math.random() * defaults.length)];
}

function sendChat() {
  const text = chatInput.value.trim();
  if (!text) return;
  appendMsg(text, 'user');
  chatInput.value = '';
  setTimeout(() => appendMsg(botReply(text), 'bot'), 500);
}

document.getElementById('chatSendBtn').addEventListener('click', sendChat);
chatInput.addEventListener('keydown', e => { if (e.key === 'Enter') sendChat(); });
document.querySelectorAll('.chip').forEach(c => {
  c.addEventListener('click', () => {
    chatInput.value = c.textContent;
    sendChat();
  });
});

// Greeting
appendMsg("Hi there 💙 I'm MindWell, your AI companion. I'm here to listen without judgment. How are you feeling today?", 'bot');

// ===================== UTIL =====================
function escapeHtml(s) {
  return s.replace(/[&<>"']/g, m => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[m]));
}

// ===================== INIT =====================
window.addEventListener('load', () => {
  if (DB.session()) showApp();
  else showAuth();
});
