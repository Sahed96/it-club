// SIT Foundation — Inventive Technology (IT) Club: shared site data.
// All copy is in Bengali script; figures match the paper membership form.
export const CLUB = {
  nameEn: "INVENTIVE TECHNOLOGY (IT)-CLUB",
  nameBn: "ইনভেনটিভ টেকনোলজি (আইটি) ক্লাব",
  foundation: "সিট-ফাউন্ডেশন কর্তৃক পরিচালিত",
  established: "স্থাপিত: ২৯ মার্চ ২০২৬",
  slogan:
    "“একবিংশ শতাব্দীর তথ্য প্রযুক্তি বিষয়ক জ্ঞান আগামী দিনের উদ্ভাবনক্ষম দক্ষতায় নেতৃত্ব”",
  motto:
    "আধুনিক ও কর্মমুখী প্রযুক্তিতে যুব সমাজের আইটি দক্ষতা সৃষ্টিই আমাদের প্রধান অঙ্গীকার।",
  govtRegd: "Bangladesh Government Approved (Govt. Regd. No. 3391)",
  approvedBy:
    "Approved by: The Ministry of Health & Family Planning & Affiliated by: Bangladesh Nursing Council, Dhaka.",
  nsda: "NSDA Enlisted, No: STP-BOG - 001329",
  projects:
    "(1) Diploma in Nursing & Midwifery Training Institute (2) Community Paramedic Training Institute. (3) SIT-Online Education. (4) SIT-University. (5) Institute of Information & Communication Technology. (6) Medical Technology & Dental College. (7) Technical School & College. (8) Virtual Library. (9) Poverty Alleviation Programs. (10) Kindergarden Teachers Training Program. (11) Institute of ICT & Fine Arts. (12) Child Science Laboratory School & College (13) SIT-Student Garments.",
  hours: "বৃহস্পতিবার, শুক্রবার, শনিবার সকাল ৯:০০টা থেকে রাত ৮:০০টা পর্যন্ত খোলা থাকবে।",
  headOffice:
    "প্রধান কার্যালয়: মালতিনগর এম.এস ক্লাব মাঠ সংলগ্ন, সিট-ফাউন্ডেশন ভবন, মালতিনগর, বগুড়া, বাংলাদেশ",
  founder:
    "বীর মুক্তিযোদ্ধা প্রফেসর মোঃ আব্দুল মান্নান সরকার, প্রতিষ্ঠাতা পরিচালক, নেকটার বগুড়া এবং প্রতিষ্ঠাতা চেয়ারম্যান, সিট-ফাউন্ডেশন, বগুড়া, বাংলাদেশ।",
  network: "দেশব্যাপী সিট-ফাউন্ডেশনের ৫৫৮টি প্রতিষ্ঠানের বিস্তৃত নেটওয়ার্ক",
  website: "www.sitfoundation.org",
  email: "msarker558@gmail.com",
} as const;

export const CONTACTS = [
  { label: "পরিচালক (আইটি)", labelEn: "Director (IT)", phone: "০১৯০৫-৩৫৩৫৬০", tel: "+8801905353560" },
  { label: "পরিচালক (প্রোগ্রাম)", labelEn: "Director (Program)", phone: "০১৩০৪-৬০৩১৭১", tel: "+8801304603171" },
  { label: "পরিচালক (প্রশাসন)", labelEn: "Director (Admin)", phone: "০১৮১৯-১১৯১০১", tel: "+8801819119101" },
] as const;

export const FEES = [
  { no: "ক.", label: "আবেদনপত্র সংগ্রহের ফি", labelEn: "Application form collection fee", amount: "১০০ টাকা", amountEn: "100 BDT", value: 100 },
  { no: "খ.", label: "ক্লাবে ভর্তি ফি", labelEn: "Club admission fee", amount: "১,০০০ টাকা (এককালীন)", amountEn: "1,000 BDT (one-time)", value: 1000 },
  { no: "গ.", label: "মাসিক চাঁদা", labelEn: "Monthly subscription", amount: "২০০ টাকা", amountEn: "200 BDT", value: 200 },
] as const;

export const TOTAL_FEE = 1300;

export const GOALS = [
  { no: "০১", title: "Computer Hardware", text: "হার্ডওয়্যারের উপর দক্ষতা এবং কর্মমুখী হওয়ার লক্ষ্যে বাস্তব জ্ঞান অর্জন।", textEn: "Practical, job-oriented knowledge to build hardware skills." },
  { no: "০২", title: "Software", text: "সফটওয়্যারের উপর বাস্তব ও কর্মমুখী প্রোগ্রাম তৈরির উপর জ্ঞান অর্জন।", textEn: "Practical knowledge of building real, job-oriented software programs." },
  { no: "০৩", title: "Freelancing", text: "ফ্রিল্যান্সিং শেখার কলাকৌশল অর্জনের মাধ্যমে কর্মসংস্থান তৈরি।", textEn: "Learn freelancing skills and techniques to create employment." },
  { no: "০৪", title: "Network ও Online Browsing", text: "নেটওয়ার্ক এবং অনলাইন ব্রাউজিংয়ের উপর বাস্তব ও কর্মমুখী জ্ঞান অর্জন।", textEn: "Practical, job-oriented knowledge of networks and online browsing." },
  { no: "০৫", title: "AI (Artificial Intelligence)", text: "কৃত্রিম বুদ্ধিমত্তার উপর বাস্তব ও কর্মমুখী জ্ঞান অর্জন।", textEn: "Practical, job-oriented knowledge of artificial intelligence." },
  { no: "০৬", title: "MS Office", text: "এমএস অফিসের উপর বাস্তব ও কর্মমুখী জ্ঞান অর্জন।", textEn: "Practical, job-oriented knowledge of MS Office." },
  { no: "০৭", title: "প্রতিদিন Seminar", text: "বর্ণিত বিষয়গুলোর উপর প্রতিদিন সেমিনার আলোচনা ও উদ্ভাবনক্ষম প্রযুক্তির উপর সম্মুখ জ্ঞান অর্জন।", textEn: "Daily seminar discussions on these topics and first-hand knowledge of inventive technology." },
  { no: "০৮", title: "উদ্ভাবনক্ষম প্রযুক্তির বিকাশ", text: "যুগোপযোগী চাহিদা অনুযায়ী উদ্ভাবনক্ষম প্রযুক্তির বিকাশ ঘটানোর লক্ষ্যে আলোচনা ও সেমিনারের মাধ্যমে যুব সমাজের কর্মদক্ষতা অর্জন।", textEn: "Discussions and seminars to develop inventive technology as per present needs, building the work skills of young people." },
] as const;

export const SUBJECTS = [
  "Computer Hardware",
  "Software",
  "Freelancing",
  "Network & Online Browsing",
  "AI (Artificial Intelligence)",
  "MS Office",
  "Seminar / Inventive Technology",
] as const;

export const HOW_STEPS = [
  { no: "১", title: "ফরম পূরণ করুন", titleEn: "Fill in the Form", text: "অনলাইন আবেদন ফরমে আপনার তথ্য ও ছবি দিন।", textEn: "Enter your information and photos in the online application form." },
  { no: "২", title: "ফি পাঠান", titleEn: "Send the Fee", text: "বিকাশ/নগদে ১,৩০০ টাকা পাঠিয়ে TrxID ফরমে বসান।", textEn: "Send 1,300 BDT by bKash/Nagad and enter the TrxID in the form." },
  { no: "৩", title: "যাচাই", titleEn: "Verification", text: "অ্যাডমিন আপনার তথ্য ও TrxID যাচাই করবেন।", textEn: "The admin will verify your information and TrxID." },
  { no: "৪", title: "সদস্য নম্বর পান", titleEn: "Get Your Member Number", text: "অনুমোদন হলে সদস্য নম্বর ও ডিজিটাল কার্ড পাবেন।", textEn: "Once approved, you will receive a member number and a digital card." },
] as const;
