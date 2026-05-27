let adminSchedule = { sunday: [], monday: [] };
let adminDay = 'sunday';
let authenticated = false;

function checkPin() {
  const pin = document.getElementById('pin-input').value;
  if (pin === ADMIN_PIN) {
    authenticated = true;
    document.getElementById('pin-section').style.display = 'none';
    document.getElementById('admin-panel').style.display = 'block';
    loadAdminData();
  } else {
    document.getElementById('pin-error').textContent = 'Wrong PIN. Try again.';
  }
}

async function loadAdminData() {
  try {
    const sched = await dbGet('schedule');
    if (sched) {
      adminSchedule.sunday = sortEvents(eventsFromFirebase(sched.sunday));
      adminSchedule.monday = sortEvents(eventsFromFirebase(sched.monday));
    }
    const ann = await dbGet('announcement');
    document.getElementById('ann-input').value = ann || '';
  } catch (e) {
    console.error(e);
  }
  renderAdminList();
}

async function seedDefaultSchedule() {
  if (!confirm('Load the default Big Bear schedule? This will overwrite any existing events.')) return;
  adminSchedule = {
    sunday: DEFAULT_SCHEDULE.sunday.map(e => ({ ...e })),
    monday: DEFAULT_SCHEDULE.monday.map(e => ({ ...e })),
  };
  await saveSchedule();
  renderAdminList();
  alert('Default schedule loaded!');
}

async function saveSchedule() {
  await dbSet('schedule', adminSchedule);
}

async function saveAnnouncement() {
  const val = document.getElementById('ann-input').value.trim();
  await dbSet('announcement', val);
  document.getElementById('ann-saved').textContent = '✅ Saved!';
  setTimeout(() => { document.getElementById('ann-saved').textContent = ''; }, 2000);
}

function renderAdminList() {
  document.querySelectorAll('.day-tab').forEach(t => t.classList.toggle('active', t.dataset.day === adminDay));
  const events = adminSchedule[adminDay] || [];
  const list = document.getElementById('event-list');

  if (events.length === 0) {
    list.innerHTML = '<p class="empty">No events. Add one below.</p>';
    return;
  }

  list.innerHTML = events.map((ev, i) => `
    <div class="admin-event" data-index="${i}">
      <div class="admin-event-info">
        <span class="admin-time">${formatTime(ev.time)}</span>
        <span class="admin-title">${ev.title}</span>
      </div>
      <div class="admin-event-actions">
        <button class="btn-edit" onclick="startEdit(${i})">✎</button>
        <button class="btn-del" onclick="deleteEvent(${i})">✕</button>
      </div>
      <div class="admin-event-desc">${ev.desc}</div>
      <div id="edit-form-${i}" class="edit-form" style="display:none">
        <input type="time" id="edit-time-${i}" value="${ev.time}">
        <input type="text" id="edit-title-${i}" value="${ev.title}" placeholder="Title">
        <input type="text" id="edit-desc-${i}" value="${ev.desc}" placeholder="Description">
        <button onclick="saveEdit(${i})">Save</button>
        <button onclick="cancelEdit(${i})">Cancel</button>
      </div>
    </div>`).join('');
}

function startEdit(i) {
  document.getElementById(`edit-form-${i}`).style.display = 'block';
}

function cancelEdit(i) {
  document.getElementById(`edit-form-${i}`).style.display = 'none';
}

async function saveEdit(i) {
  const time = document.getElementById(`edit-time-${i}`).value;
  const title = document.getElementById(`edit-title-${i}`).value.trim();
  const desc = document.getElementById(`edit-desc-${i}`).value.trim();
  if (!time || !title) return;
  adminSchedule[adminDay][i] = { ...adminSchedule[adminDay][i], time, title, desc };
  adminSchedule[adminDay] = sortEvents(adminSchedule[adminDay]);
  await saveSchedule();
  renderAdminList();
}

async function deleteEvent(i) {
  if (!confirm(`Delete "${adminSchedule[adminDay][i].title}"?`)) return;
  adminSchedule[adminDay].splice(i, 1);
  await saveSchedule();
  renderAdminList();
}

async function addEvent() {
  const time = document.getElementById('new-time').value;
  const title = document.getElementById('new-title').value.trim();
  const desc = document.getElementById('new-desc').value.trim();
  if (!time || !title) {
    alert('Time and title are required.');
    return;
  }
  const id = `evt_${Date.now()}`;
  adminSchedule[adminDay].push({ id, time, title, desc: desc || '' });
  adminSchedule[adminDay] = sortEvents(adminSchedule[adminDay]);
  await saveSchedule();
  document.getElementById('new-time').value = '';
  document.getElementById('new-title').value = '';
  document.getElementById('new-desc').value = '';
  renderAdminList();
}

function formatTime(t) {
  const [h, m] = t.split(':').map(Number);
  const ampm = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 || 12;
  return `${h12}:${String(m).padStart(2, '0')} ${ampm}`;
}

function eventsFromFirebase(raw) {
  if (!raw) return [];
  if (Array.isArray(raw)) return raw.filter(Boolean);
  return Object.entries(raw).map(([key, val]) => ({ ...val, _key: key }));
}

function sortEvents(events) {
  return [...events].sort((a, b) => a.time.localeCompare(b.time));
}

document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('pin-input').addEventListener('keydown', e => {
    if (e.key === 'Enter') checkPin();
  });
  document.querySelectorAll('.day-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      adminDay = tab.dataset.day;
      renderAdminList();
    });
  });
});
