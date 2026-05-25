/* ============================================
   SMARTTASK – TO-DO APP JAVASCRIPT
============================================ */

// ── STATE ──
let tasks = JSON.parse(localStorage.getItem('smarttasks')) || [];
let activeFilter = 'all';
let activePriority = 'all';
let searchQuery = '';
let deleteTargetId = null;
let editMode = false;

// ── DATE ──
const dateEl = document.getElementById('currentDate');
const now = new Date();
dateEl.textContent = now.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

// ── SAVE & RENDER ──
function save() {
  localStorage.setItem('smarttasks', JSON.stringify(tasks));
}

function getFiltered() {
  return tasks.filter(t => {
    const matchFilter =
      activeFilter === 'all' ||
      (activeFilter === 'completed' && t.completed) ||
      (activeFilter === 'pending' && !t.completed);
    const matchPriority = activePriority === 'all' || t.priority === activePriority;
    const matchSearch = t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (t.notes && t.notes.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchFilter && matchPriority && matchSearch;
  });
}

function render() {
  const list = document.getElementById('taskList');
  const empty = document.getElementById('emptyState');
  const badge = document.getElementById('taskCountBadge');
  const filtered = getFiltered();

  list.innerHTML = '';
  badge.textContent = `${filtered.length} task${filtered.length !== 1 ? 's' : ''}`;

  if (filtered.length === 0) {
    empty.classList.remove('hidden');
  } else {
    empty.classList.add('hidden');
    filtered.forEach(task => {
      list.appendChild(createTaskCard(task));
    });
  }

  updateStats();
}

function updateStats() {
  const total = tasks.length;
  const done = tasks.filter(t => t.completed).length;
  const pending = total - done;
  const pct = total > 0 ? Math.round((done / total) * 100) : 0;

  document.getElementById('totalCount').textContent = total;
  document.getElementById('doneCount').textContent = done;
  document.getElementById('pendingCount').textContent = pending;
  document.getElementById('progressPercent').textContent = pct + '%';
  document.getElementById('progressBar').style.width = pct + '%';
}

// ── TASK CARD ──
function createTaskCard(task) {
  const card = document.createElement('div');
  card.className = `task-card${task.completed ? ' completed' : ''}`;
  card.setAttribute('data-id', task.id);
  card.setAttribute('data-priority', task.priority);

  const today = new Date().toISOString().split('T')[0];
  let dateHtml = '';
  if (task.date) {
    const isOverdue = !task.completed && task.date < today;
    const label = isOverdue ? '⚠ Overdue: ' : '<i class="fas fa-calendar-alt"></i> ';
    dateHtml = `<span class="task-date${isOverdue ? ' overdue' : ''}">${label}${formatDate(task.date)}</span>`;
  }

  const priorityLabel = task.priority.charAt(0).toUpperCase() + task.priority.slice(1);

  card.innerHTML = `
    <div class="task-check${task.completed ? ' checked' : ''}" data-id="${task.id}"></div>
    <div class="task-body">
      <div class="task-title">${escapeHTML(task.title)}</div>
      ${task.notes ? `<div class="task-notes">${escapeHTML(task.notes)}</div>` : ''}
      <div class="task-meta">
        ${dateHtml}
        <span class="priority-badge ${task.priority}">${priorityLabel}</span>
      </div>
    </div>
    <div class="task-actions">
      <button class="task-btn edit" data-id="${task.id}" title="Edit"><i class="fas fa-pen"></i></button>
      <button class="task-btn delete" data-id="${task.id}" title="Delete"><i class="fas fa-trash"></i></button>
    </div>
  `;

  // Checkbox
  card.querySelector('.task-check').addEventListener('click', () => toggleTask(task.id));
  // Edit
  card.querySelector('.task-btn.edit').addEventListener('click', () => openEditModal(task.id));
  // Delete
  card.querySelector('.task-btn.delete').addEventListener('click', () => openConfirm(task.id));

  return card;
}

function escapeHTML(str) {
  return str.replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
}

function formatDate(dateStr) {
  const [y, m, d] = dateStr.split('-');
  const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  return `${months[parseInt(m)-1]} ${parseInt(d)}, ${y}`;
}

// ── TOGGLE ──
function toggleTask(id) {
  const task = tasks.find(t => t.id === id);
  if (!task) return;
  task.completed = !task.completed;
  save();
  render();
  showToast(task.completed ? 'Task completed! 🎉' : 'Task marked as pending.', task.completed ? 'success' : 'warning');
}

// ── ADD / EDIT MODAL ──
const modalOverlay = document.getElementById('modalOverlay');
const taskModal = document.getElementById('taskModal');
const titleInput = document.getElementById('taskTitle');
const dateInput = document.getElementById('taskDate');
const priorityInput = document.getElementById('taskPriority');
const notesInput = document.getElementById('taskNotes');
const editIdInput = document.getElementById('editId');
const charCount = document.getElementById('charCount');

function openAddModal() {
  editMode = false;
  document.getElementById('modalTitle').innerHTML = '<i class="fas fa-plus-circle"></i> New Task';
  titleInput.value = '';
  dateInput.value = '';
  priorityInput.value = 'medium';
  notesInput.value = '';
  editIdInput.value = '';
  charCount.textContent = '0';
  modalOverlay.classList.add('active');
  setTimeout(() => titleInput.focus(), 200);
}

function openEditModal(id) {
  const task = tasks.find(t => t.id === id);
  if (!task) return;
  editMode = true;
  document.getElementById('modalTitle').innerHTML = '<i class="fas fa-pen"></i> Edit Task';
  editIdInput.value = id;
  titleInput.value = task.title;
  dateInput.value = task.date || '';
  priorityInput.value = task.priority;
  notesInput.value = task.notes || '';
  charCount.textContent = task.title.length;
  modalOverlay.classList.add('active');
  setTimeout(() => titleInput.focus(), 200);
}

function closeModal() {
  modalOverlay.classList.remove('active');
}

titleInput.addEventListener('input', () => {
  charCount.textContent = titleInput.value.length;
});

document.getElementById('fabBtn').addEventListener('click', () => {
  if (modalOverlay.classList.contains('active')) {
    closeModal();
  } else {
    openAddModal();
  }
  document.getElementById('fabBtn').classList.toggle('open', modalOverlay.classList.contains('active'));
});

document.getElementById('modalClose').addEventListener('click', closeModal);
document.getElementById('cancelBtn').addEventListener('click', closeModal);

modalOverlay.addEventListener('click', e => {
  if (e.target === modalOverlay) closeModal();
});

// ── SAVE TASK ──
document.getElementById('saveBtn').addEventListener('click', () => {
  const title = titleInput.value.trim();
  if (!title) {
    titleInput.style.borderColor = '#ef4444';
    setTimeout(() => titleInput.style.borderColor = '', 1500);
    showToast('Please enter a task title!', 'error');
    return;
  }

  if (editMode) {
    const id = parseInt(editIdInput.value);
    const task = tasks.find(t => t.id === id);
    if (task) {
      task.title = title;
      task.date = dateInput.value;
      task.priority = priorityInput.value;
      task.notes = notesInput.value.trim();
      save(); render();
      showToast('Task updated successfully!', 'success');
    }
  } else {
    const newTask = {
      id: Date.now(),
      title,
      date: dateInput.value,
      priority: priorityInput.value,
      notes: notesInput.value.trim(),
      completed: false,
      createdAt: new Date().toISOString()
    };
    tasks.unshift(newTask);
    save(); render();
    showToast('Task added successfully! ✅', 'success');
  }

  closeModal();
  document.getElementById('fabBtn').classList.remove('open');
});

// ── DELETE CONFIRM ──
const confirmOverlay = document.getElementById('confirmOverlay');

function openConfirm(id) {
  deleteTargetId = id;
  confirmOverlay.classList.add('active');
}

document.getElementById('confirmCancel').addEventListener('click', () => {
  confirmOverlay.classList.remove('active');
  deleteTargetId = null;
});

document.getElementById('confirmDelete').addEventListener('click', () => {
  if (!deleteTargetId) return;
  const card = document.querySelector(`.task-card[data-id="${deleteTargetId}"]`);
  if (card) {
    card.classList.add('removing');
    setTimeout(() => {
      tasks = tasks.filter(t => t.id !== deleteTargetId);
      save(); render();
      showToast('Task deleted.', 'warning');
    }, 300);
  }
  confirmOverlay.classList.remove('active');
  deleteTargetId = null;
});

confirmOverlay.addEventListener('click', e => {
  if (e.target === confirmOverlay) {
    confirmOverlay.classList.remove('active');
    deleteTargetId = null;
  }
});

// ── FILTERS ──
document.querySelectorAll('.filter-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    activeFilter = btn.getAttribute('data-filter');
    render();
  });
});

document.querySelectorAll('.pri-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.pri-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    activePriority = btn.getAttribute('data-priority');
    render();
  });
});

// ── SEARCH ──
const searchInput = document.getElementById('searchInput');
const searchClear = document.getElementById('searchClear');

searchInput.addEventListener('input', () => {
  searchQuery = searchInput.value;
  searchClear.classList.toggle('visible', searchQuery.length > 0);
  render();
});

searchClear.addEventListener('click', () => {
  searchInput.value = '';
  searchQuery = '';
  searchClear.classList.remove('visible');
  render();
});

// ── CLEAR ALL ──
document.getElementById('clearAllBtn').addEventListener('click', () => {
  if (tasks.length === 0) { showToast('No tasks to clear!', 'warning'); return; }
  tasks = [];
  save(); render();
  showToast('All tasks cleared!', 'warning');
});

// ── TOAST ──
function showToast(message, type = 'success') {
  const icons = { success: 'fas fa-check-circle', error: 'fas fa-times-circle', warning: 'fas fa-exclamation-circle' };
  const container = document.getElementById('toastContainer');
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.innerHTML = `<i class="${icons[type]}"></i><span>${message}</span>`;
  container.appendChild(toast);
  setTimeout(() => {
    toast.style.animation = 'toastOut 0.4s ease forwards';
    setTimeout(() => toast.remove(), 400);
  }, 3000);
}

// ── KEYBOARD ──
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    closeModal();
    confirmOverlay.classList.remove('active');
  }
  if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
    if (modalOverlay.classList.contains('active')) {
      document.getElementById('saveBtn').click();
    }
  }
});

// ── INIT ──
render();
