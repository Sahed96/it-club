// IT Club — shared data layer (localStorage).
// Akhon kono backend nei; abedon localStorage-e joma hoy, admin dashboard ekhan thekei pore.
// Pore Supabase jukto hole sudhu saveApplication() o loadApplications()-er vitore
// Supabase call bosbe — baki code bodlate hobe na.
const STORE_KEY = 'itclub_applications_v1';
const ADMIN_SESSION_KEY = 'itclub_admin_session';

// Bengali onko -> English onko (mobile, NID, TrxID jachai-er jonno)
const bnToEn = s => (s || '').replace(/[০-৯]/g, d => '০১২৩৪৫৬৭৮৯'.indexOf(d));
// English onko -> Bengali onko (dekhano-r jonno)
const enToBn = s => String(s == null ? '' : s).replace(/[0-9]/g, d => '০১২৩৪৫৬৭৮৯'[+d]);
const digitsOnly = s => bnToEn(s).replace(/\D/g, '');

const STATUS_LABELS = {
  pending: 'অপেক্ষমাণ',
  verifying: 'যাচাই চলছে',
  approved: 'অনুমোদিত',
  rejected: 'বাতিল'
};

function loadApplications() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (!raw) {
      const seed = seedSamples();
      localStorage.setItem(STORE_KEY, JSON.stringify(seed));
      return seed;
    }
    return JSON.parse(raw) || [];
  } catch (e) {
    return [];
  }
}

function saveApplications(list) {
  localStorage.setItem(STORE_KEY, JSON.stringify(list));
}

function saveApplication(app) {
  // TODO (Supabase): ekhane pore supabase.from('applications').insert({...}) bosbe.
  const list = loadApplications();
  list.push(app);
  saveApplications(list);
  return app;
}

function updateApplication(id, patch) {
  // TODO (Supabase): ekhane pore supabase.from('applications').update(patch).eq('id', id) bosbe.
  const list = loadApplications();
  const i = list.findIndex(a => a.id === id);
  if (i < 0) return null;
  list[i] = Object.assign({}, list[i], patch);
  saveApplications(list);
  return list[i];
}

function findApplication(id, mobile) {
  const list = loadApplications();
  const m = digitsOnly(mobile);
  return list.find(a => a.id === (id || '').trim().toUpperCase() && digitsOnly(a.mobile) === m) || null;
}

function generateApplicationId() {
  const year = new Date().getFullYear();
  let id;
  const list = loadApplications();
  do {
    id = 'ITC-' + year + '-' + Math.floor(1000 + Math.random() * 9000);
  } while (list.some(a => a.id === id));
  return id;
}

function generateMemberNo() {
  const list = loadApplications();
  let no;
  do {
    no = 'ITC-M-' + Math.floor(1000 + Math.random() * 9000);
  } while (list.some(a => a.memberNo === no));
  return no;
}

// Sample demo data — admin dashboard-e dekhano-r jonno; asol abedon ele egulo alada bojha jabe.
function samplePhoto(initials, bg) {
  const svg = "<svg xmlns='http://www.w3.org/2000/svg' width='148' height='168'><rect width='148' height='168' fill='" + bg + "'/><circle cx='74' cy='62' r='30' fill='#ffffff'/><path d='M14 168 Q74 96 134 168 Z' fill='#ffffff'/><text x='74' y='158' font-size='20' text-anchor='middle' font-family='sans-serif' fill='#333'>" + initials + "</text></svg>";
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
}

function seedSamples() {
  const now = new Date().toISOString();
  return [
    {
      id: 'ITC-2026-1001', name: 'আরিফ হোসেন', father: 'মোঃ করিম হোসেন', mother: 'আমিনা বেগম',
      gender: 'পুরুষ', subject: 'Computer Hardware', school: 'বগুড়া জিলা স্কুল',
      address: 'মালতিনগর, বগুড়া', nid: '1234567890', mobile: '01711111111', email: 'arif@example.com',
      payMethod: 'বিকাশ', senderMobile: '01711111111', trxId: '9HX7K2M4PQ',
      photos: { photo: samplePhoto('আরিফ', '#cfe8ff') },
      status: 'pending', paymentStatus: 'অযাচাইকৃত', memberNo: '', createdAt: now, sample: true
    },
    {
      id: 'ITC-2026-1002', name: 'নুসরাত জাহান', father: 'মোঃ রফিকুল ইসলাম', mother: 'সালমা বেগম',
      gender: 'মহিলা', subject: 'Freelancing', school: 'বগুড়া সরকারি মহিলা কলেজ',
      address: 'সূত্রাপুর, বগুড়া', nid: '1234567890123', mobile: '01822222222', email: 'nusrat@example.com',
      payMethod: 'নগদ', senderMobile: '01822222222', trxId: '8CJ4TR9XLM',
      photos: { photo: samplePhoto('নুসরাত', '#ffe1ec') },
      status: 'verifying', paymentStatus: 'যাচাই চলছে', memberNo: '', createdAt: now, sample: true
    },
    {
      id: 'ITC-2026-1003', name: 'তানভীর আহমেদ', father: 'মোঃ জামাল আহমেদ', mother: 'রোকেয়া বেগম',
      gender: 'পুরুষ', subject: 'AI (Artificial Intelligence)', school: 'বগুড়া পলিটেকনিক ইনস্টিটিউট',
      address: 'কলোনি, বগুড়া', nid: '9876543210', mobile: '01933333333', email: 'tanvir@example.com',
      payMethod: 'বিকাশ', senderMobile: '01933333333', trxId: '7BK8MN2QRT',
      photos: { photo: samplePhoto('তানভীর', '#d4edda') },
      status: 'approved', paymentStatus: 'যাচাইকৃত', memberNo: 'ITC-M-1003', createdAt: now, sample: true
    }
  ];
}

// Chobi client-side compress: 500px-er beshi boro noy, JPEG 0.72 — localStorage-e jayga bachate.
function compressImage(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('file pora jayni'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('chobi khola jayni'));
      img.onload = () => {
        const maxSide = 500;
        let w = img.width, h = img.height;
        if (w > maxSide || h > maxSide) {
          const s = Math.min(maxSide / w, maxSide / h);
          w = Math.round(w * s); h = Math.round(h * s);
        }
        const canvas = document.createElement('canvas');
        canvas.width = w; canvas.height = h;
        canvas.getContext('2d').drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/jpeg', 0.72));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}
