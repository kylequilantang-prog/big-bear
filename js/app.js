let schedule = { sunday: [], monday: [] };
let announcement = '';
let activeDay = null;

function getLocalDateStr() {
  return new Date().toLocaleDateString('en-CA', { timeZone: 'America/Los_Angeles' });
}

function getTodayKey() {
  const d = getLocalDateStr();
  for (const [key, date] of Object.entries(TRIP_DATES)) {
    if (d === date) return key;
  }
  return null;
}

function getTimeMinutes() {
  const now = new Date();
  const h = parseInt(now.toLocaleString('en-US', { timeZone: 'America/Los_Angeles', hour: 'numeric', hour12: false }));
  const m = now.getMinutes();
  return h * 60 + m;
}

function timeToMinutes(t) {
  const [h, m] = t.split(':').map(Number);
  return h * 60 + m;
}

function formatTime(t) {
  const [h, m] = t.split(':').map(Number);
  const ampm = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 || 12;
  return `${h12}:${String(m).padStart(2, '0')} ${ampm}`;
}

function getCurrentEventIndex(events) {
  const now = getTimeMinutes();
  let current = -1;
  for (let i = 0; i < events.length; i++) {
    if (timeToMinutes(events[i].time) <= now) current = i;
  }
  return current;
}

function renderClock() {
  const now = new Date();
  const time = now.toLocaleTimeString('en-US', {
    timeZone: 'America/Los_Angeles',
    hour: 'numeric',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  });
  const date = now.toLocaleDateString('en-US', {
    timeZone: 'America/Los_Angeles',
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });
  document.getElementById('clock').textContent = time;
  document.getElementById('date').textContent = date;
}

function renderTabs() {
  const todayKey = getTodayKey();
  if (!activeDay) activeDay = todayKey || 'sunday';
  document.querySelectorAll('.tab').forEach(tab => {
    tab.classList.toggle('active', tab.dataset.day === activeDay);
  });
}

function renderSchedule() {
  const events = sortEvents(schedule[activeDay] || []);
  const currentIdx = getCurrentEventIndex(events);
  const list = document.getElementById('schedule-list');

  if (events.length === 0) {
    list.innerHTML = '<p class="empty">No events yet.</p>';
    return;
  }

  list.innerHTML = events.map((ev, i) => {
    let state = '';
    if (i < currentIdx) state = 'past';
    else if (i === currentIdx) state = 'current';
    else state = 'upcoming';

    return `
      <div class="event-card ${state}">
        ${state === 'current' ? '<div class="now-badge">▶ NOW</div>' : ''}
        <div class="event-time">${formatTime(ev.time)}</div>
        <div class="event-title">${ev.title}</div>
        <div class="event-desc">${ev.desc}</div>
      </div>`;
  }).join('');

  if (currentIdx >= 0 && currentIdx < events.length) {
    const cards = list.querySelectorAll('.event-card');
    cards[currentIdx]?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }
}

function renderAnnouncement() {
  const banner = document.getElementById('announcement');
  if (announcement && announcement.trim()) {
    banner.textContent = '📢 ' + announcement;
    banner.style.display = 'block';
  } else {
    banner.style.display = 'none';
  }
}

async function loadData() {
  try {
    const [sched, ann] = await Promise.all([
      dbGet('schedule'),
      dbGet('announcement'),
    ]);
    if (sched) {
      schedule.sunday = sortEvents(eventsFromFirebase(sched.sunday));
      schedule.monday = sortEvents(eventsFromFirebase(sched.monday));
    }
    announcement = ann || '';
  } catch (e) {
    console.error('Load error:', e);
  }
  renderSchedule();
  renderAnnouncement();
}

function init() {
  renderClock();
  renderTabs();
  loadData();

  setInterval(renderClock, 1000);
  setInterval(renderSchedule, 60000);
  setInterval(loadData, 30000);

  document.querySelectorAll('.tab').forEach(tab => {
    tab.addEventListener('click', () => {
      activeDay = tab.dataset.day;
      renderTabs();
      renderSchedule();
    });
  });

  const todayKey = getTodayKey();
  if (!todayKey) {
    document.getElementById('trip-status').textContent = 'See you at Big Bear! 🏔️';
  }
}

document.addEventListener('DOMContentLoaded', init);
