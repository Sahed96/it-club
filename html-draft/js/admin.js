// IT Club — admin dashboard (admin.html)
// Demo login: admin / admin123 (shudhu porikkhar jonno; asol site-e Supabase Auth bosbe).
const DEMO_USER = 'admin';
const DEMO_PASS = 'admin123';

const loginBox = document.getElementById('loginBox');
const dashBox = document.getElementById('dashBox');
const loginForm = document.getElementById('loginForm');
const loginError = document.getElementById('loginError');
const memberGrid = document.getElementById('memberGrid');
const emptyMsg = document.getElementById('emptyMsg');

function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function isLoggedIn() {
  return sessionStorage.getItem(ADMIN_SESSION_KEY) === '1';
}

function showDash() {
  loginBox.hidden = true;
  dashBox.hidden = false;
  render();
}

loginForm.addEventListener('submit', e => {
  e.preventDefault();
  const u = (loginForm.elements.username.value || '').trim();
  const p = loginForm.elements.password.value || '';
  if (u === DEMO_USER && p === DEMO_PASS) {
    sessionStorage.setItem(ADMIN_SESSION_KEY, '1');
    loginError.classList.remove('show');
    showDash();
  } else {
    loginError.textContent = 'ইউজারনেম বা পাসওয়ার্ড ভুল হয়েছে।';
    loginError.classList.add('show');
  }
});

document.getElementById('logoutBtn').addEventListener('click', () => {
  sessionStorage.removeItem(ADMIN_SESSION_KEY);
  dashBox.hidden = true;
  loginBox.hidden = false;
});

function render() {
  const list = loadApplications();
  document.getElementById('statTotal').textContent = enToBn(list.length);
  document.getElementById('statPending').textContent = enToBn(list.filter(a => a.status === 'pending').length);
  document.getElementById('statVerifying').textContent = enToBn(list.filter(a => a.status === 'verifying').length);
  document.getElementById('statApproved').textContent = enToBn(list.filter(a => a.status === 'approved').length);
  document.getElementById('statRejected').textContent = enToBn(list.filter(a => a.status === 'rejected').length);

  const q = (document.getElementById('searchInput').value || '').trim().toLowerCase();
  const f = document.getElementById('statusFilter').value;
  const filtered = list.filter(a => {
    if (f && a.status !== f) return false;
    if (!q) return true;
    const hay = [a.name, a.mobile, a.id, a.trxId, a.memberNo, a.subject, a.email].join(' ').toLowerCase();
    return hay.includes(q);
  });

  emptyMsg.hidden = filtered.length > 0;
  memberGrid.innerHTML = filtered.map(a => {
    const photo = (a.photos && a.photos.photo) || '';
    const img = photo ? '<img class="thumb" src="' + photo + '" alt="আবেদনকারীর ছবি">' : '<div class="thumb" style="display:flex;align-items:center;justify-content:center;color:#888;font-weight:700">ছবি নেই</div>';
    const sampleTag = a.sample ? '<span class="sample-tag">নমুনা ডেটা</span>' : '';
    const actions = [];
    if (a.status === 'pending') {
      actions.push('<button class="btn btn-outline" type="button" data-act="verifying" data-id="' + a.id + '">যাচাই শুরু করুন</button>');
    }
    if (a.status === 'pending' || a.status === 'verifying') {
      actions.push('<button class="btn btn-green" type="button" data-act="approved" data-id="' + a.id + '">অনুমোদন করুন</button>');
      actions.push('<button class="btn btn-red" type="button" data-act="rejected" data-id="' + a.id + '">বাতিল করুন</button>');
    }
    if (a.status === 'rejected') {
      actions.push('<button class="btn btn-outline" type="button" data-act="pending" data-id="' + a.id + '">আবার অপেক্ষমাণ করুন</button>');
    }
    return '<article class="member-card' + (a.sample ? ' sample' : '') + '">' +
      '<div class="top">' + img +
      '<div><h3>' + esc(a.name) + sampleTag + '</h3>' +
      '<span class="badge badge-' + a.status + '">' + (STATUS_LABELS[a.status] || a.status) + '</span></div></div>' +
      '<dl>' +
      '<dt>আবেদন আইডি:</dt> <dd class="num-latin">' + esc(a.id) + '</dd>' +
      '<dt>মোবাইল:</dt> <dd class="num-latin">' + esc(a.mobile) + '</dd>' +
      '<dt>আগ্রহের বিষয়:</dt> <dd>' + esc(a.subject) + '</dd>' +
      '<dt>পেমেন্ট:</dt> <dd>' + esc(a.payMethod) + ' — <span class="num-latin">' + esc(a.trxId) + '</span> (' + esc(a.senderMobile) + ')</dd>' +
      '<dt>পেমেন্টের অবস্থা:</dt> <dd>' + esc(a.paymentStatus) + '</dd>' +
      '<dt>সদস্য নম্বর:</dt> <dd class="num-latin">' + (a.memberNo ? esc(a.memberNo) : '—') + '</dd>' +
      '<dt>ঠিকানা:</dt> <dd>' + esc(a.address) + '</dd>' +
      '<dt>ই-মেইল:</dt> <dd>' + esc(a.email) + '</dd>' +
      '</dl>' +
      '<div class="actions">' + actions.join('') + '</div>' +
      '</article>';
  }).join('');
}

memberGrid.addEventListener('click', e => {
  const btn = e.target.closest('[data-act]');
  if (!btn) return;
  const id = btn.dataset.id;
  const act = btn.dataset.act;
  const patch = { status: act };
  if (act === 'approved') {
    const app = loadApplications().find(a => a.id === id);
    patch.paymentStatus = 'যাচাইকৃত';
    if (!app.memberNo) patch.memberNo = generateMemberNo();
  }
  if (act === 'verifying') patch.paymentStatus = 'যাচাই চলছে';
  if (act === 'rejected') patch.paymentStatus = 'যাচাইকৃত নয়';
  if (act === 'pending') patch.paymentStatus = 'অযাচাইকৃত';
  updateApplication(id, patch);
  render();
});

document.getElementById('searchInput').addEventListener('input', render);
document.getElementById('statusFilter').addEventListener('change', render);

if (isLoggedIn()) showDash();
