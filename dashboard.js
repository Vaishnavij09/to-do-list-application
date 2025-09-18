// script.js
// Dashboard behavior: calendar, modal, tasks in localStorage, overview counters, daily quote

/* ---------- Helpers ---------- */
const $ = sel => document.querySelector(sel);
const $$ = sel => Array.from(document.querySelectorAll(sel));
const formatDateKey = (y,m,d) => `${y}-${String(m).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
const today = new Date();

/* ---------- Storage API ---------- */
const STORAGE_KEY = 'todo_dashboard_tasks_v1';
function loadTasks() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
  } catch(e){
    console.error(e);
    return {};
  }
}
function saveTasks(obj){
  localStorage.setItem(STORAGE_KEY, JSON.stringify(obj));
}

/* ---------- UI refs ---------- */
const tasksCountEl = $('#tasksCount');
const activityListEl = $('#activityList');
const modal = $('#modal');
const modalDateLabel = $('#modalDateLabel');
const taskTitleInput = $('#taskTitle');
const taskNoteInput = $('#taskNote');
const saveTaskBtn = $('#saveTask');
const closeModalBtn = $('#closeModal');
const cancelTaskBtn = $('#cancelTask');
const monthLabel = $('#monthLabel');
const calendarEl = $('#calendar');
const prevMonthBtn = $('#prevMonth');
const nextMonthBtn = $('#nextMonth');
const quoteTextEl = $('#quoteText');
const darkModeCheckbox = $('#darkMode');

let tasks = loadTasks(); // object: { "YYYY-MM-DD": [{title, note, createdAt}] }
let currentMonth = today.getMonth();
let currentYear = today.getFullYear();
let selectedDateKey = null;

/* ---------- Quotes (rotates daily) ---------- */
const quotes = [
  "Stay positive, work hard, make it happen.",
  "Focus on progress, not perfection.",
  "Small steps every day lead to big results.",
  "Don't stop until you're proud.",
  "Create the life you can't wait to wake up to.",
  "The secret of getting ahead is getting started.",
  "You don't have to be great to start, but you have to start to be great.",
  "Dream big. Start small. Act now.",
  "Do it with passion or not at all.",
  "Be stronger than your excuses."
];

function updateDailyQuote(){
  // daily rotation: based on days since epoch
  const daysSinceEpoch = Math.floor(Date.now() / (1000*60*60*24));
  const q = quotes[daysSinceEpoch % quotes.length];
  quoteTextEl.textContent = q;
}

/* ---------- Overview & Activity update ---------- */
function updateOverview(){
  // tasksCount = total number of tasks across dates
  const total = Object.values(tasks).reduce((acc, arr) => acc + (arr ? arr.length : 0), 0);
  tasksCountEl.textContent = total;
}

function renderActivity(){
  activityListEl.innerHTML = '';
  const dates = Object.keys(tasks).sort((a,b) => b.localeCompare(a)); // newest first
  if(dates.length === 0){
    activityListEl.innerHTML = `<p class="muted">No activity yet — add tasks on the calendar.</p>`;
    return;
  }
  for(const dateKey of dates){
    const entry = document.createElement('div');
    entry.className = 'activity-entry';
    const dateTitle = document.createElement('div');
    const d = new Date(dateKey);
    dateTitle.className = 'activity-date';
    dateTitle.textContent = d.toDateString();
    entry.appendChild(dateTitle);
    for(const t of tasks[dateKey]){
      const tEl = document.createElement('div');
      tEl.className = 'activity-task';
      tEl.innerHTML = `<strong>${t.title}</strong> <div style="font-size:12px;color:#666">${t.note || ''}</div>`;
      entry.appendChild(tEl);
    }
    activityListEl.appendChild(entry);
  }
}

/* ---------- Modal ---------- */
function openModalFor(dateKey){
  selectedDateKey = dateKey;
  const d = new Date(dateKey);
  modalDateLabel.textContent = `Add task — ${d.toDateString()}`;
  taskTitleInput.value = '';
  taskNoteInput.value = '';
  modal.classList.remove('hidden');
  taskTitleInput.focus();
}
function closeModal(){
  modal.classList.add('hidden');
  selectedDateKey = null;
}

/* ---------- Calendar ---------- */
function renderCalendar(year, month){
  calendarEl.innerHTML = ''; // build container
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const startWeekday = firstDay.getDay(); // 0=Sun
  const daysInMonth = lastDay.getDate();

  monthLabel.textContent = firstDay.toLocaleString(undefined, { month: 'long', year: 'numeric' });

  // weekdays header
  const weekdays = document.createElement('div');
  weekdays.className = 'weekdays';
  ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].forEach(w => {
    const el = document.createElement('div'); el.textContent = w; weekdays.appendChild(el);
  });
  calendarEl.appendChild(weekdays);

  // days grid
  const daysWrap = document.createElement('div');
  daysWrap.className = 'days';

  // fill blanks for previous month
  for(let i=0;i<startWeekday;i++){
    const blank = document.createElement('div');
    daysWrap.appendChild(blank);
  }

  for(let d=1; d<=daysInMonth; d++){
    const btn = document.createElement('button');
    const key = formatDateKey(year, month+1, d);
    btn.textContent = d;
    // mark today
    const isToday = (new Date().toDateString() === new Date(year, month, d).toDateString());
    if(isToday) btn.classList.add('today');

    // mark if tasks exist
    if(tasks[key] && tasks[key].length > 0) btn.classList.add('hasTask');

    btn.addEventListener('click', () => openModalFor(key));
    daysWrap.appendChild(btn);
  }

  calendarEl.appendChild(daysWrap);
}

/* ---------- Event handlers ---------- */
// save task
saveTaskBtn.addEventListener('click', () => {
  const title = taskTitleInput.value.trim();
  const note = taskNoteInput.value.trim();
  if(!title) { alert('Please enter a task title.'); taskTitleInput.focus(); return; }
  if(!selectedDateKey) return closeModal();
  if(!tasks[selectedDateKey]) tasks[selectedDateKey] = [];
  tasks[selectedDateKey].push({
    title,
    note,
    createdAt: new Date().toISOString()
  });
  saveTasks(tasks);
  closeModal();
  refreshAll();
});

// close modal
closeModalBtn.addEventListener('click', closeModal);
cancelTaskBtn.addEventListener('click', closeModal);
modal.addEventListener('click', (e) => { if(e.target === modal) closeModal(); });

// month nav
prevMonthBtn.addEventListener('click', () => {
  currentMonth--;
  if(currentMonth<0){ currentMonth = 11; currentYear--; }
  renderCalendar(currentYear, currentMonth);
});
nextMonthBtn.addEventListener('click', () => {
  currentMonth++;
  if(currentMonth>11){ currentMonth = 0; currentYear++; }
  renderCalendar(currentYear, currentMonth);
});

// dark mode toggle (simple)
darkModeCheckbox.addEventListener('change', (e) => {
  if(e.target.checked){
    document.documentElement.style.setProperty('--card-bg', '#1b1b2b');
    document.documentElement.style.setProperty('--accent', '#9b8cff');
    document.documentElement.style.setProperty('--muted', '#9a9ab1');
    document.body.style.background = 'linear-gradient(135deg,#2b123f,#3c2a74)';
    document.body.style.color = '#f3f3f6';
  } else {
    document.documentElement.style.setProperty('--card-bg', 'rgba(255,255,255,0.95)');
    document.documentElement.style.setProperty('--accent', '#7a49f5');
    document.documentElement.style.setProperty('--muted', '#6b6b6b');
    document.body.style.background = 'linear-gradient(135deg,#ffd0ea,#d4b1ff 40%, #a38af7 80%)';
    document.body.style.color = '#1a1a1a';
  }
});

// quickSearch (simple filter of activity)
$('#quickSearch').addEventListener('input', (e) => {
  const q = e.target.value.trim().toLowerCase();
  const entries = $$('.activity-entry');
  entries.forEach(ent => {
    ent.style.display = ent.textContent.toLowerCase().includes(q) ? '' : 'none';
  });
});

/* ---------- Refresh ---------- */
function refreshAll(){
  // ensure tasks are fresh
  tasks = loadTasks();
  updateOverview();
  renderActivity();
  renderCalendar(currentYear, currentMonth);
}

/* ---------- Init ---------- */
updateDailyQuote();
renderCalendar(currentYear, currentMonth);
updateOverview();
renderActivity();

// ensure activity & calendar reflect stored tasks after load
window.addEventListener('load', refreshAll);
