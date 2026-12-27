// IT Club — applicant dashboard (applicant.html)
// Mobile number + application ID diye abedon khuje status dekhay.
const form = document.getElementById('lookupForm');
const summary = document.getElementById('errorSummary');
const resultBox = document.getElementById('resultBox');

function setError(field, message) {
  const err = document.getElementById('err-' + field);
  if (err) err.textContent = message || '';
  return !message;
}

function showSummary(msg) {
  summary.textContent = msg;
  summary.classList.add('show');
  summary.focus();
}

document.getElementById('f-app-id').addEventListener('input', e => {
  e.target.value = bnToEn(e.target.value).replace(/\s/g, '').toUpperCase();
});

form.addEventListener('submit', e => {
  e.preventDefault();
  const mobile = digitsOnly(form.elements.mobile.value);
  const appId = bnToEn(form.elements.appId.value).replace(/\s/g, '').toUpperCase();
  let ok = true;
  ok = setError('mobile', /^01[3-9]\d{8}$/.test(mobile) ? '' : 'সঠিক ১১ অঙ্কের মোবাইল নম্বর দিন।') && ok;
  ok = setError('appId', /^ITC-\d{4}-\d{4}$/.test(appId) ? '' : 'সঠিক আবেদন আইডি দিন (যেমন: ITC-2026-1234)।') && ok;
  if (!ok) return;

  const app = findApplication(appId, mobile);
  summary.classList.remove('show');
  if (!app) {
    resultBox.hidden = true;
    showSummary('এই মোবাইল নম্বর ও আবেদন আইডিতে কোনো আবেদন পাওয়া যায়নি। আইডি ও নম্বর মিলিয়ে আবার চেষ্টা করুন।');
    return;
  }

  const badge = document.getElementById('resStatus');
  badge.textContent = STATUS_LABELS[app.status] || app.status;
  badge.className = 'badge badge-' + app.status;
  document.getElementById('resName').textContent = app.name;
  document.getElementById('resId').textContent = app.id;
  document.getElementById('resMobile').textContent = app.mobile;
  document.getElementById('resSubject').textContent = app.subject;
  document.getElementById('resPayMethod').textContent = app.payMethod;
  document.getElementById('resTrxId').textContent = app.trxId;
  document.getElementById('resPayStatus').textContent = app.paymentStatus;
  document.getElementById('resMemberNo').textContent = app.memberNo || '— (অনুমোদনের পর দেওয়া হবে)';

  const note = document.getElementById('resNote');
  if (app.status === 'pending') note.textContent = 'আপনার আবেদন জমা হয়েছে। অ্যাডমিন TrxID যাচাই করছেন — কিছুদিন পর আবার দেখুন।';
  else if (app.status === 'verifying') note.textContent = 'আপনার পেমেন্ট যাচাই চলছে। যাচাই শেষ হলে স্ট্যাটাস বদলে যাবে।';
  else if (app.status === 'approved') note.textContent = 'অভিনন্দন! আপনার আবেদন অনুমোদিত হয়েছে। নিচে আপনার ডিজিটাল সদস্য কার্ড দেখুন।';
  else note.textContent = 'দুঃখিত, আপনার আবেদনটি বাতিল হয়েছে। বিস্তারিত জানতে ক্লাব কার্যালয়ে যোগাযোগ করুন।';

  const card = document.getElementById('digitalCard');
  if (app.status === 'approved') {
    document.getElementById('dcName').textContent = app.name;
    document.getElementById('dcMemberNo').textContent = app.memberNo;
    document.getElementById('dcSubject').textContent = app.subject;
    card.hidden = false;
  } else {
    card.hidden = true;
  }
  resultBox.hidden = false;
});
