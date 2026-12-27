// IT Club — stepped application form (apply.html)
// Mot fee: 100 + 1000 + 200 = 1300 taka. Kono payment gateway nei — TrxID-e payment.
const TOTAL_FEE = 1300;
const form = document.getElementById('applyForm');
const summary = document.getElementById('errorSummary');
let currentStep = 1;

const v = name => (form.elements[name].value || '').trim();

function setError(field, message) {
  const err = document.getElementById('err-' + field);
  if (err) err.textContent = message || '';
  return !message;
}

function checkPhoto(field, label) {
  const input = form.elements[field];
  const file = input && input.files && input.files[0];
  if (!file) return setError(field, label + ' দিন।');
  if (!file.type.startsWith('image/')) return setError(field, 'শুধু ছবির ফাইল দিন (JPG/PNG)।');
  if (file.size > 2 * 1024 * 1024) return setError(field, 'ছবি ২ MB-এর বেশি হবে না।');
  return setError(field, '');
}

function validateStep(step) {
  let ok = true;
  if (step === 1) {
    ok = setError('name', v('name') ? '' : 'আবেদনকারীর নাম লিখুন।') && ok;
    ok = setError('father', v('father') ? '' : 'পিতার নাম লিখুন।') && ok;
    ok = setError('mother', v('mother') ? '' : 'মাতার নাম লিখুন।') && ok;
    ok = setError('gender', v('gender') ? '' : 'লিঙ্গ নির্বাচন করুন।') && ok;
    ok = setError('subject', v('subject') ? '' : 'আগ্রহের বিষয় নির্বাচন করুন।') && ok;
  }
  if (step === 2) {
    ok = setError('address', v('address') ? '' : 'ঠিকানা লিখুন।') && ok;
    const nid = digitsOnly(v('nid'));
    ok = setError('nid', [10, 13, 17].includes(nid.length) ? '' : '১০, ১৩ বা ১৭ অঙ্কের নম্বর দিন।') && ok;
    const mobile = digitsOnly(v('mobile'));
    ok = setError('mobile', /^01[3-9]\d{8}$/.test(mobile) ? '' : 'সঠিক ১১ অঙ্কের মোবাইল নম্বর দিন (01XXXXXXXXX)।') && ok;
    ok = setError('email', /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v('email')) ? '' : 'সঠিক ই-মেইল দিন।') && ok;
    ok = checkPhoto('photo', 'আবেদনকারীর পাসপোর্ট সাইজ ছবি') && ok;
    ok = checkPhoto('stampPhoto', 'স্ট্যাম্প সাইজ ছবি') && ok;
    ok = checkPhoto('nidPhoto', 'নিজের জাতীয় পরিচয়পত্র/জন্মসনদ') && ok;
    ok = checkPhoto('parentNidPhoto', 'পিতা/মাতার জাতীয় পরিচয়পত্র') && ok;
    ok = checkPhoto('guardianSign', 'অভিভাবকের স্বাক্ষর') && ok;
    ok = setError('docsAck', form.elements.docsAck.checked ? '' : 'সম্মতির ঘরে টিক দিন।') && ok;
    ok = setError('declaration', form.elements.declaration.checked ? '' : 'ঘোষণার ঘরে টিক দিন।') && ok;
  }
  if (step === 3) {
    ok = setError('payMethod', v('payMethod') ? '' : 'পেমেন্ট মাধ্যম নির্বাচন করুন।') && ok;
    const sender = digitsOnly(v('senderMobile'));
    ok = setError('senderMobile', /^01[3-9]\d{8}$/.test(sender) ? '' : 'সঠিক ১১ অঙ্কের মোবাইল নম্বর দিন।') && ok;
    const trx = bnToEn(v('trxId')).replace(/\s/g, '').toUpperCase();
    ok = setError('trxId', /^[A-Z0-9]{8,15}$/.test(trx) ? '' : 'সঠিক TrxID দিন (ইংরেজি অক্ষর ও সংখ্যা)।') && ok;
  }
  return ok;
}

function showStep(step) {
  currentStep = step;
  document.querySelectorAll('.step-panel').forEach(p => p.classList.toggle('active', +p.dataset.panel === step));
  document.querySelectorAll('.step-chip').forEach(c => {
    const n = +c.dataset.step;
    c.classList.toggle('active', n === step);
    c.classList.toggle('done', n < step);
  });
  summary.classList.remove('show');
  window.scrollTo({ top: 0, behavior: 'smooth' });
  if (step === 4) fillReview();
}

function showSummary(msg) {
  summary.textContent = msg;
  summary.classList.add('show');
  summary.focus();
}

document.querySelectorAll('[data-next]').forEach(btn => {
  btn.addEventListener('click', () => {
    const next = +btn.dataset.next;
    if (!validateStep(currentStep)) {
      showSummary('কিছু ঘর বাকি বা ভুল আছে। লাল লেখাগুলো দেখে ঠিক করুন।');
      return;
    }
    showStep(next);
  });
});
document.querySelectorAll('[data-prev]').forEach(btn => {
  btn.addEventListener('click', () => showStep(+btn.dataset.prev));
});

// Photo preview (5-ta alada upload — protteker nijer id)
const PHOTO_FIELDS = [
  ['f-photo', 'photoPreview', 'photo'],
  ['f-stamp-photo', 'stampPhotoPreview', 'stampPhoto'],
  ['f-nid-photo', 'nidPhotoPreview', 'nidPhoto'],
  ['f-parent-nid-photo', 'parentNidPhotoPreview', 'parentNidPhoto'],
  ['f-guardian-sign', 'guardianSignPreview', 'guardianSign']
];
PHOTO_FIELDS.forEach(([inputId, previewId]) => {
  const input = document.getElementById(inputId);
  const preview = document.getElementById(previewId);
  if (!input || !preview) return;
  input.addEventListener('change', () => {
    const file = input.files && input.files[0];
    if (!file || !file.type.startsWith('image/')) return;
    const img = document.createElement('img');
    img.alt = 'আপলোড করা ছবি';
    img.src = URL.createObjectURL(file);
    preview.textContent = '';
    preview.appendChild(img);
  });
});

// TrxID: English okkhor-e boro hater kore neya
document.getElementById('f-trxid').addEventListener('input', e => {
  e.target.value = bnToEn(e.target.value).replace(/\s/g, '').toUpperCase();
});

function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function fillReview() {
  const photoImgs = PHOTO_FIELDS.map(([, , key]) => {
    const input = form.elements[key];
    const file = input && input.files && input.files[0];
    return file ? URL.createObjectURL(file) : '';
  });
  const rows = [
    ['আবেদনকারীর নাম', v('name')],
    ['পিতার নাম', v('father')],
    ['মাতার নাম', v('mother')],
    ['লিঙ্গ', v('gender')],
    ['আগ্রহের বিষয়', v('subject')],
    ['ঠিকানা', v('address')],
    ['স্কুল/কলেজ/প্রতিষ্ঠান', v('school') || '—'],
    ['জাতীয় পরিচয়পত্র / জন্মসনদ', v('nid')],
    ['মোবাইল নম্বর', v('mobile')],
    ['ই-মেইল', v('email')],
    ['পেমেন্ট মাধ্যম', v('payMethod')],
    ['যে নম্বর থেকে পাঠিয়েছেন', v('senderMobile')],
    ['TrxID', bnToEn(v('trxId')).toUpperCase()],
    ['সর্বমোট ফি', '১,৩০০ টাকা']
  ];
  let html = rows.map(([k, val]) => '<tr><th>' + esc(k) + '</th><td>' + esc(val) + '</td></tr>').join('');
  html += '<tr><th>আপলোড করা ছবি</th><td>' + photoImgs.filter(Boolean).map(u => '<img src="' + u + '" alt="আপলোড করা ছবি">').join('') + '</td></tr>';
  document.getElementById('reviewTable').innerHTML = html;
}

form.addEventListener('submit', async e => {
  e.preventDefault();
  if (!validateStep(1) || !validateStep(2) || !validateStep(3)) {
    showSummary('কিছু ঘর বাকি বা ভুল আছে। লাল লেখাগুলো দেখে ঠিক করুন।');
    return;
  }
  const btn = document.getElementById('submitBtn');
  btn.disabled = true;
  btn.textContent = 'জমা হচ্ছে…';
  try {
    const photos = {};
    for (const [, , key] of PHOTO_FIELDS) {
      const input = form.elements[key];
      const file = input && input.files && input.files[0];
      if (file) photos[key] = await compressImage(file);
    }
    const app = {
      id: generateApplicationId(),
      name: v('name'), father: v('father'), mother: v('mother'),
      gender: v('gender'), subject: v('subject'),
      address: v('address'), school: v('school'), nid: digitsOnly(v('nid')),
      mobile: digitsOnly(v('mobile')), email: v('email'),
      payMethod: v('payMethod'), senderMobile: digitsOnly(v('senderMobile')),
      trxId: bnToEn(v('trxId')).replace(/\s/g, '').toUpperCase(),
      photos,
      status: 'pending', paymentStatus: 'অযাচাইকৃত', memberNo: '',
      createdAt: new Date().toISOString(), sample: false
    };
    saveApplication(app);
    document.getElementById('successAppId').textContent = app.id;
    form.hidden = true;
    document.getElementById('stepsBar').hidden = true;
    document.getElementById('successBox').hidden = false;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  } catch (err) {
    showSummary('ছবি প্রসেস করতে সমস্যা হয়েছে। আবার চেষ্টা করুন।');
    btn.disabled = false;
    btn.textContent = 'আবেদন জমা দিন';
  }
});
