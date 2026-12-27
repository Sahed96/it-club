"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { enToBn } from "@/lib/store";

export type Lang = "bn" | "en";

export interface LText {
  bn: string;
  en: string;
}

const L = (bn: string, en: string): LText => ({ bn, en });

// i18n dictionary — Bengali is the default. UI chrome (nav, headings,
// buttons, form labels, errors) lives here; content data (goals, fees,
// contacts) lives in src/lib/site.ts with bn/en fields.
export const STR = {
  nav: {
    home: L("হোম", "Home"),
    apply: L("আবেদন করুন", "Apply"),
    status: L("আমার স্ট্যাটাস", "My Status"),
    admin: L("লগইন", "Login"),
    dashboard: L("ড্যাশবোর্ড", "Dashboard"),
    logout: L("লগআউট", "Logout"),
    brand: L("আইটি ক্লাব", "IT Club"),
  },
  common: {
    backHome: L("হোমে ফিরুন", "Back to Home"),
    language: L("English", "বাংলা"),
    themeLight: L("লাইট মোড", "Light mode"),
    themeDark: L("ডার্ক মোড", "Dark mode"),
  },
  home: {
    heroTitleA: L("প্রযুক্তি শিখুন, দক্ষতা গড়ুন,", "Learn technology, build skills,"),
    heroTitleB: L("নিজের ভবিষ্যৎ নিজে গড়ুন", "build your own future"),
    heroSub: L(
      "আধুনিক ও কর্মমুখী প্রযুক্তিতে যুব সমাজের আইটি দক্ষতা সৃষ্টিই আমাদের প্রধান অঙ্গীকার।",
      "Our main commitment is to build the IT skills of young people through modern, job-oriented technology.",
    ),
    ctaApply: L("এখনই আবেদন করুন", "Apply Now"),
    ctaStatus: L("আবেদনের স্ট্যাটাস দেখুন", "Check Application Status"),
    goalsTitle: L("ক্লাবের লক্ষ্য ও উদ্দেশ্য", "Club Goals & Objectives"),
    goalsSub: L("যা যা শিখবেন আইটি ক্লাবে", "What you will learn at the IT Club"),
    feesTitle: L("ক্লাব চাঁদার বিবরণ", "Club Fee Details"),
    feesSub: L("ভর্তির সময় মোট", "Total payable at admission"),
    feeTotal: L("সর্বমোট", "Total"),
    feeNote: L(
      "পেমেন্ট বিকাশ/নগদে পাঠিয়ে TrxID দিয়ে আবেদন করুন — কোনো অনলাইন গেটওয়ে নেই, অ্যাডমিন ম্যানুয়ালি যাচাই করবেন।",
      "Pay by bKash/Nagad and apply with the TrxID — there is no online gateway; the admin verifies manually.",
    ),
    howTitle: L("কীভাবে যুক্ত হবেন", "How to Join"),
    howSub: L("মাত্র ৪ ধাপে সদস্য হোন", "Become a member in just 4 steps"),
    openForm: L("আবেদন ফরম খুলুন", "Open Application Form"),
    contactTitle: L("ক্লাব কর্মকর্তার সাথে যোগাযোগ ও তথ্য", "Contact & Information"),
    contactSub: L(
      "আপনার প্রযুক্তি-দক্ষতার যাত্রা শুরু হোক IT-CLUB এর মাধ্যমে।",
      "Start your technology-skills journey with IT-CLUB.",
    ),
    inCharge: L("পরিচালনায়", "In Charge"),
    mobile: L("মোবাইল", "Mobile"),
    hoursLabel: L("আইটি ক্লাব সময়:", "IT Club hours:"),
    memberNote: L(
      "সদস্য হলে ডিজিটাল কার্ড ও সদস্য নম্বর পাবেন — স্ট্যাটাস পেজ থেকে যেকোনো সময় দেখা যাবে।",
      "Members get a digital card and member number — viewable anytime from the status page.",
    ),
    memberCount: L("মোট সদস্য", "Total Members"),
    memberUnit: L("জন", "members"),
    statsApps: L("মোট আবেদন", "Total Applications"),
    statsGoals: L("ক্লাবের লক্ষ্য", "Club Goals"),
    whatsappBtn: L("WhatsApp-এ মেসেজ করুন", "Message on WhatsApp"),
    callBtn: L("কল করুন", "Call"),
  },
  apply: {
    title: L("ক্লাব সদস্যপদ আবেদন ফরম", "Club Membership Application Form"),
    intro: L(
      "নিচের ঘরগুলো ধাপে ধাপে পূরণ করুন। * চিহ্নিত ঘরগুলো অবশ্যই পূরণ করতে হবে। সদস্য নম্বর আবেদন অনুমোদনের পর অ্যাডমিন দেবেন — ফরমে বসাতে হবে না।",
      "Fill in the fields step by step. Fields marked * are required. The member number is given by the admin after approval — do not enter it here.",
    ),
    steps: [
      L("১. ব্যক্তিগত তথ্য", "1. Personal Information"),
      L("২. শিক্ষা ও কাগজপত্র", "2. Education & Documents"),
      L("৩. পেমেন্ট", "3. Payment"),
      L("৪. যাচাই ও জমা", "4. Review & Submit"),
    ],
    step1Title: L("ব্যক্তিগত তথ্য", "Personal Information"),
    fName: L("০১. আবেদনকারীর নাম", "01. Applicant's Name"),
    fFather: L("০২. পিতার নাম", "02. Father's Name"),
    fMother: L("০৩. মাতার নাম", "03. Mother's Name"),
    fGender: L("লিঙ্গ", "Gender"),
    fSubject: L("আগ্রহের বিষয়", "Subject of Interest"),
    genderMale: L("পুরুষ", "Male"),
    genderFemale: L("মহিলা", "Female"),
    genderOther: L("অন্যান্য", "Other"),
    select: L("— নির্বাচন করুন —", "— Select —"),
    step2Title: L("শিক্ষা ও যোগাযোগ", "Education & Contact"),
    fAddress: L("০৪. ঠিকানা", "04. Address"),
    addressPh: L("বাসা/হোল্ডিং, রাস্তা, এলাকা, উপজেলা, জেলা", "House/holding, road, area, upazila, district"),
    fSchool: L("০৫. স্কুল/কলেজ/প্রতিষ্ঠানের নাম", "05. School/College/Institution Name"),
    schoolPh: L("প্রতিষ্ঠানের পূর্ণ নাম", "Full name of the institution"),
    fNid: L("০৬. জাতীয় পরিচয়পত্র / জন্মসনদ নম্বর", "06. NID / Birth Certificate Number"),
    nidHint: L("জাতীয় পরিচয়পত্র অথবা জন্মসনদের নম্বরটি লিখুন (১০, ১৩ বা ১৭ অঙ্ক)।", "Enter your NID or birth certificate number (10, 13 or 17 digits)."),
    fMobile: L("মোবাইল নম্বর", "Mobile Number"),
    mobileHint: L("১১ অঙ্কের সচল মোবাইল নম্বর দিন (01XXXXXXXXX)। এই নম্বর দিয়ে পরে স্ট্যাটাস দেখবেন।", "Enter an active 11-digit mobile number (01XXXXXXXXX). You will check your status with this number."),
    fEmail: L("ই-মেইল", "Email"),
    docsTitle: L("কাগজপত্র", "Documents"),
    docsNote: L(
      "আবেদনপত্রের সাথে প্রধান শিক্ষক/অধ্যক্ষ ও অভিভাবকের সম্মতিপত্র সংযুক্ত করতে হবে। আবেদনকারীর জাতীয় পরিচয়পত্র/জন্ম সনদের ফটোকপি ও ২ কপি পাসপোর্ট ও ১ কপি স্ট্যাম্প সাইজ ছবি। ছবি আপলোডের সময় স্বয়ংক্রিয়ভাবে ছোট করে নেওয়া হবে।",
      "Attach the consent letter of the head teacher/principal and guardian with the application, plus a photocopy of your NID/birth certificate, 2 passport-size photos and 1 stamp-size photo. Photos are automatically compressed on upload.",
    ),
    photoPassport: L("আবেদনকারীর পাসপোর্ট সাইজ ছবি", "Applicant's Passport-Size Photo"),
    photoStamp: L("আবেদনকারীর স্ট্যাম্প সাইজ ছবি", "Applicant's Stamp-Size Photo"),
    photoNid: L("নিজের জাতীয় পরিচয়পত্র/জন্মসনদ", "Your NID / Birth Certificate"),
    photoParentNid: L("পিতা/মাতার জাতীয় পরিচয়পত্র", "Father's/Mother's NID"),
    photoGuardianSign: L("অভিভাবকের স্বাক্ষর", "Guardian's Signature"),
    photoHint: L("শুধু ছবির ফাইল (JPG/PNG ইত্যাদি), সর্বোচ্চ ২ MB।", "Image file only (JPG/PNG etc.), max 2 MB."),
    photoPreview: L("ছবি প্রিভিউ", "Photo Preview"),
    dropTitle: L("ছবি বেছে নিন বা এখানে টেনে আনুন", "Choose a photo or drag it here"),
    dropMax: L("সর্বোচ্চ ২ MB • JPG/PNG", "Max 2 MB • JPG/PNG"),
    dropChange: L("বদলান", "Change"),
    dropRemove: L("সরান", "Remove"),
    docsAck: L("প্রধান শিক্ষক/অধ্যক্ষ ও অভিভাবকের সম্মতি সহিত আবেদন করলাম।", "I am applying with the consent of the head teacher/principal and guardian."),
    declaration: L("আমি ঘোষণা করছি যে উপরের তথ্য সঠিক। ভুল তথ্য দিলে আমার আবেদন বাতিল হতে পারে।", "I declare that the information above is correct. Wrong information may cancel my application."),
    step3Title: L("পেমেন্ট", "Payment"),
    payTotal: L("সর্বমোট পরিশোধযোগ্য", "Total Payable"),
    payNote: L(
      "আপনার বিকাশ/নগদ অ্যাপ থেকে ১,৩০০ টাকা সেন্ড মানি করুন ক্লাবের নম্বরে। পেমেন্টের নম্বরটি জানতে পরিচালক (আইটি)-কে কল করুন: ০১৯০৫-৩৫৩৫৬০। টাকা পাঠানোর পর যে TrxID পাবেন, সেটা নিচে বসান। অ্যাডমিন TrxID মিলিয়ে যাচাই করে আবেদন অনুমোদন করবেন।",
      "Send 1,300 BDT from your bKash/Nagad app to the club's number. To know the payment number, call the Director (IT): 01905-353560. Paste the TrxID you receive below. The admin will verify the TrxID and approve the application.",
    ),
    payMethod: L("পেমেন্ট মাধ্যম", "Payment Method"),
    senderMobile: L("যে নম্বর থেকে টাকা পাঠিয়েছেন", "Number You Sent Money From"),
    trxHint: L("বিকাশ/নগদ মেসেজে পাওয়া TrxID-টি কপি করে বসান (ইংরেজি অক্ষর ও সংখ্যা)।", "Copy the TrxID from your bKash/Nagad message (English letters and digits)."),
    step4Title: L("যাচাই করুন", "Review"),
    reviewIntro: L("জমা দেওয়ার আগে তথ্যগুলো মিলিয়ে দেখুন। ভুল থাকলে আগের ধাপে গিয়ে ঠিক করুন।", "Check the information before submitting. If something is wrong, go back and fix it."),
    reviewPhotos: L("আপলোড করা ছবি", "Uploaded Photos"),
    prev: L("আগের ধাপ", "Previous Step"),
    next: L("পরের ধাপ", "Next Step"),
    submit: L("আবেদন জমা দিন", "Submit Application"),
    submitting: L("জমা হচ্ছে…", "Submitting…"),
    feeLine: L("মোট ফি ১,৩০০ টাকা — বিকাশ/নগদে পাঠিয়ে TrxID দিয়ে আবেদন করুন।", "Total fee 1,300 BDT — pay by bKash/Nagad and apply with the TrxID."),
    compressNote: L("ছবি আপলোডের সময় স্বয়ংক্রিয়ভাবে ছোট করে নেওয়া হবে।", "Photos are automatically compressed on upload."),
    errSummary: L("কিছু ঘর বাকি বা ভুল আছে। লাল লেখাগুলো দেখে ঠিক করুন।", "Some fields are missing or wrong. Fix the red messages."),
    errName: L("আবেদনকারীর নাম লিখুন।", "Enter the applicant's name."),
    errFather: L("পিতার নাম লিখুন।", "Enter the father's name."),
    errMother: L("মাতার নাম লিখুন।", "Enter the mother's name."),
    errGender: L("লিঙ্গ নির্বাচন করুন।", "Select gender."),
    errSubject: L("আগ্রহের বিষয় নির্বাচন করুন।", "Select a subject of interest."),
    errAddress: L("ঠিকানা লিখুন।", "Enter your address."),
    errNid: L("১০, ১৩ বা ১৭ অঙ্কের নম্বর দিন।", "Enter a 10, 13 or 17 digit number."),
    errMobile: L("সঠিক ১১ অঙ্কের মোবাইল নম্বর দিন (01XXXXXXXXX)।", "Enter a valid 11-digit mobile number (01XXXXXXXXX)."),
    errEmail: L("সঠিক ই-মেইল দিন।", "Enter a valid email address."),
    errPhoto: L("দিন।", "is required."),
    errPhotoType: L("শুধু ছবির ফাইল দিন (JPG/PNG)।", "Image file only (JPG/PNG)."),
    errPhotoSize: L("ছবি ২ MB-এর বেশি হবে না।", "Photo must not exceed 2 MB."),
    errDocsAck: L("সম্মতির ঘরে টিক দিন।", "Tick the consent box."),
    errDeclaration: L("ঘোষণার ঘরে টিক দিন।", "Tick the declaration box."),
    errPayMethod: L("পেমেন্ট মাধ্যম নির্বাচন করুন।", "Select a payment method."),
    errSender: L("সঠিক ১১ অঙ্কের মোবাইল নম্বর দিন।", "Enter a valid 11-digit mobile number."),
    errTrx: L("সঠিক TrxID দিন (ইংরেজি অক্ষর ও সংখ্যা)।", "Enter a valid TrxID (English letters and digits)."),
    errCompress: L("ছবি প্রসেস করতে সমস্যা হয়েছে। আবার চেষ্টা করুন।", "There was a problem processing the photo. Please try again."),
    successTitle: L("আবেদন জমা হয়েছে", "Application Submitted"),
    successSave: L(
      "আপনার আবেদন আইডিটি সংরক্ষণ করুন (স্ক্রিনশট নিন বা লিখে রাখুন) — এটা দিয়েই পরে স্ট্যাটাস দেখবেন।",
      "Save your application ID (take a screenshot or write it down) — you will need it to check your status later.",
    ),
    copyId: L("আবেদন আইডি কপি করুন", "Copy Application ID"),
    copied: L("আবেদন আইডি কপি হয়েছে।", "Application ID copied."),
    copyFail: L("কপি হয়নি — আইডিটি লিখে রাখুন।", "Could not copy — please write down the ID."),
    successStatus: L("স্ট্যাটাস: অপেক্ষমাণ — অ্যাডমিন TrxID যাচাই করে অনুমোদন করবেন।", "Status: Pending — the admin will verify the TrxID and approve."),
    successNext: L("অনুমোদন হলে স্ট্যাটাস পেজে আপনার সদস্য নম্বর ও ডিজিটাল কার্ড দেখতে পাবেন।", "Once approved, your member number and digital card will appear on the status page."),
    successClose: L("বন্ধ করুন", "Close"),
    submittingWait: L("ছবিসহ আবেদন পাঠানো হচ্ছে — অনুগ্রহ করে অপেক্ষা করুন, পেজ বন্ধ করবেন না।", "Sending your application with photos — please wait, do not close the page."),
    successViewStatus: L("আমার স্ট্যাটাস দেখুন", "View My Status"),
  },
  status: {
    title: L("আমার আবেদনের স্ট্যাটাস", "My Application Status"),
    sub: L("মোবাইল নম্বর + আবেদন আইডি দিয়ে দেখুন", "Check with mobile number + application ID"),
    lookupTitle: L("স্ট্যাটাস খুঁজুন", "Find Status"),
    mobileLabel: L("মোবাইল নম্বর", "Mobile Number"),
    idLabel: L("আবেদন আইডি", "Application ID"),
    idHint: L(
      "আবেদন আইডি জমা দেওয়ার সময় সাকসেস পেজে দেখানো হয়েছিল। হারিয়ে গেলে অ্যাডমিনের সাথে যোগাযোগ করুন — অ্যাডমিন মোবাইল নম্বর দিয়ে খুঁজে বের করতে পারবেন।",
      "The application ID was shown on the success page after submission. If you lost it, contact the admin — the admin can find it by your mobile number.",
    ),
    lookupBtn: L("স্ট্যাটাস দেখুন", "Check Status"),
    errMobile: L("সঠিক ১১ অঙ্কের মোবাইল নম্বর দিন।", "Enter a valid 11-digit mobile number."),
    errId: L("আবেদন আইডি লিখুন (যেমন: ITC-2026-1234)।", "Enter the application ID (e.g. ITC-2026-1234)."),
    notFound: L(
      "এই মোবাইল নম্বর ও আবেদন আইডি দিয়ে কোনো আবেদন পাওয়া যায়নি। নম্বর ও আইডি মিলিয়ে আবার চেষ্টা করুন, অথবা অ্যাডমিনের সাথে যোগাযোগ করুন।",
      "No application was found with this mobile number and application ID. Check the number and ID and try again, or contact the admin.",
    ),
    statusLabel: L("স্ট্যাটাস:", "Status:"),
    nameLabel: L("নাম:", "Name:"),
    paymentLabel: L("পেমেন্ট:", "Payment:"),
    memberNoLabel: L("সদস্য নম্বর:", "Member No:"),
    subjectLabel: L("আগ্রহের বিষয়:", "Subject of Interest:"),
    pendingMsg: L(
      "আপনার আবেদনটি অ্যাডমিনের যাচাইয়ের অপেক্ষায় আছে। এক ক্লিকে প্রবেশ হলে অনুমোদন দেওয়া হবে।",
      "Your application is waiting for admin verification. It will be approved once the TrxID is verified.",
    ),
    rejectedMsg: L(
      "দুঃখিত, আবেদনটি বাতিল করা হয়েছে। বিস্তারিত জানতে ক্লাব অফিসে যোগাযোগ করুন।",
      "Sorry, the application was rejected. Contact the club office for details.",
    ),
    contactLine: L("মোবাইল নম্বর: ০১৯০৫-৩৫৩৫৬০ (পরিচালক, আইটি) — যেকোনো প্রয়োজনে কল করুন।", "Call 01905-353560 (Director, IT) for any help."),
    googleContext: L("আবেদনকারীর স্ট্যাটাস দেখা", "Applicant status lookup"),
    cancelBtn: L("আবেদন বাতিল করুন", "Cancel Application"),
    cancelTitle: L("আপনি কি আসলেই বাতিল করতে চান?", "Are you sure you want to cancel?"),
    cancelText: L(
      "বাতিলের অনুরোধ অ্যাডমিনের কাছে যাবে। অ্যাডমিন নিশ্চিত করলে আবেদনটি বাতিল হবে।",
      "The cancellation request will go to the admin. The application will be cancelled once the admin confirms it.",
    ),
    cancelConfirm: L("হ্যাঁ, বাতিল করুন", "Yes, cancel it"),
    cancelKeep: L("না, রাখুন", "No, keep it"),
    cancelSent: L("বাতিলের অনুরোধ পাঠানো হয়েছে। অ্যাডমিন দেখে নিশ্চিত করবেন।", "Cancellation request sent. The admin will review and confirm it."),
    cancelRequested: L("বাতিলের অনুরোধ পাঠানো হয়েছে", "Cancellation requested"),
    adminNotice: L("আপনি অ্যাডমিন হিসেবে লগইন করা আছেন।", "You are logged in as admin."),
    adminGo: L("অ্যাডমিন ড্যাশবোর্ডে যান", "Go to Admin Dashboard"),
  },
  admin: {
    title: L("লগইন", "Login"),
    sub: L("সদস্য আবেদন যাচাই ও অনুমোদন", "Verify and approve member applications"),
    loginTitle: L("অ্যাডমিন লগইন", "Admin Login"),
    emailLabel: L("ইমেইল", "Email"),
    passLabel: L("পাসওয়ার্ড", "Password"),
    loginBtn: L("লগইন করুন", "Log In"),
    loginError: L("ইমেইল বা পাসওয়ার্ড ভুল। আবার চেষ্টা করুন।", "Wrong email or password. Please try again."),
    welcome: L("স্বাগতম, অ্যাডমিন — মোট আবেদন", "Welcome, Admin — total applications"),
    logout: L("লগআউট", "Log Out"),
    countTotal: L("মোট আবেদন", "Total Applications"),
    countPending: L("অপেক্ষমাণ", "Pending"),
    countVerifying: L("যাচাই চলছে", "Verifying"),
    countApproved: L("অনুমোদিত", "Approved"),
    countRejected: L("বাতিল", "Rejected"),
    searchPh: L("নাম, আইডি, মোবাইল বা TrxID", "Name, ID, mobile or TrxID"),
    statusAll: L("সব স্ট্যাটাস", "All Statuses"),
    noResults: L("কোনো আবেদন পাওয়া যায়নি। খোঁজার শব্দ বা ছাঁকুনি বদলে দেখুন।", "No applications found. Try a different search or filter."),
    trxNote: L(
      "এক ক্লিকে প্রবেশ: বিকাশ/নগদ স্টেটমেন্টে আবেদনকারীর TrxID ও টাকার পরিমাণ (১,৩০০ টাকা) মিলিয়ে দেখুন — ঠিক থাকলে অনুমোদন দিন।",
      "TrxID check: match the applicant's TrxID and amount (1,300 BDT) against the bKash/Nagad statement — approve only if they match.",
    ),
    loginOk: L("অ্যাডমিন লগইন সফল হয়েছে।", "Admin login successful."),
    verifying: L("যাচাই শুরু হয়েছে।", "Verification started."),
    approved: L("অনুমোদন হয়েছে — সদস্য নম্বর", "Approved — member number"),
    rejected: L("আবেদনটি বাতিল করা হয়েছে।", "The application was rejected."),
    googleContext: L("সহজে প্রবেশ করুন", "Easy sign in"),
    countMembers: L("মোট সদস্য", "Total Members"),
    cancelRequests: L("বাতিলের অনুরোধ", "Cancellation Requests"),
    cancelRequestsNote: L(
      "এই আবেদনকারীরা বাতিল চেয়েছেন। নিশ্চিত করলে আবেদনটি বাতিল হবে, খারিজ করলে আবেদন আগের মতো থাকবে।",
      "These applicants asked to cancel. Confirming cancels the application; dismissing keeps it as before.",
    ),
    cancelConfirmBtn: L("বাতিল নিশ্চিত করুন", "Confirm Cancellation"),
    cancelDismiss: L("অনুরোধ খারিজ করুন", "Dismiss Request"),
    cancelDone: L("আবেদনটি বাতিল করা হয়েছে।", "The application has been cancelled."),
    cancelDismissed: L("বাতিলের অনুরোধ খারিজ করা হয়েছে।", "The cancellation request was dismissed."),
    entryToggle: L("নতুন সদস্য যোগ করুন", "Add New Member"),
    entryTitle: L("সদস্য এন্ট্রি (অফলাইন)", "Member Entry (Offline)"),
    entryNote: L(
      "অফলাইনে ফরম জমা দেওয়া সদস্যের তথ্য এখানে তুলুন — অনুমোদিত সদস্য হিসেবে সদস্য নম্বর অটো পাবে।",
      "Enter the details of a member who submitted the form offline — they will get an automatic member number as an approved member.",
    ),
    entryName: L("নাম", "Name"),
    entryFather: L("পিতার নাম", "Father's Name"),
    entryMobile: L("মোবাইল নম্বর", "Mobile Number"),
    entrySubject: L("আগ্রহের বিষয়", "Subject of Interest"),
    entrySchool: L("স্কুল/কলেজ (ঐচ্ছিক)", "School/College (optional)"),
    entryPayMethod: L("পেমেন্ট মাধ্যম", "Payment Method"),
    entryTrx: L("TrxID (যদি থাকে)", "TrxID (if any)"),
    entrySubmit: L("সদস্য তৈরি করুন", "Create Member"),
    entryError: L("নাম, মোবাইল নম্বর ও বিষয় লিখুন।", "Enter name, mobile number and subject."),
    entrySuccess: L("সদস্য তৈরি হয়েছে — সদস্য নম্বর", "Member created — member number"),
  },
  card: {
    details: L("বিস্তারিত", "Details"),
    verifyStart: L("যাচাই শুরু", "Start Verification"),
    approve: L("অনুমোদন", "Approve"),
    reject: L("বাতিল", "Reject"),
    mobile: L("মোবাইল:", "Mobile:"),
    subject: L("আগ্রহের বিষয়:", "Subject:"),
    payment: L("পেমেন্ট:", "Payment:"),
    school: L("স্কুল/কলেজ:", "School/College:"),
    father: L("পিতার নাম:", "Father's Name:"),
    mother: L("মাতার নাম:", "Mother's Name:"),
    gender: L("লিঙ্গ:", "Gender:"),
    address: L("ঠিকানা:", "Address:"),
    nid: L("NID/জন্মসনদ:", "NID/Birth Cert:"),
    email: L("ই-মেইল:", "Email:"),
    senderMobile: L("টাকা পাঠানোর নম্বর:", "Sender Mobile:"),
    date: L("জমার তারিখ:", "Submitted:"),
    noPhoto: L("ছবি নেই", "No photo"),
    appId: L("আবেদন আইডি:", "Application ID:"),
    memberNo: L("সদস্য নং:", "Member No:"),
  },
  paymentStatus: {
    unverified: L("অযাচাইকৃত", "Unverified"),
    verifying: L("যাচাই চলছে", "Verifying"),
    verified: L("যাচাইকৃত", "Verified"),
    rejected: L("বাতিল", "Rejected"),
  },
  statusLabel: {
    pending: L("অপেক্ষমাণ", "Pending"),
    verifying: L("যাচাই চলছে", "Verifying"),
    approved: L("অনুমোদিত", "Approved"),
    rejected: L("বাতিল", "Rejected"),
  },
  // User-facing status names on the applicant dashboard.
  statusLabelUser: {
    pending: L("গৃহীত", "Received"),
    verifying: L("প্রসেসিং-এ আছে", "Processing"),
    approved: L("সম্পূর্ণ হয়েছে", "Completed"),
    rejected: L("বাতিল", "Rejected"),
  },
  // Login split card (Helpline-style): illustration on the left, form on
  // the right. Google stays a small secondary button below the form.
  login: {
    secure: L("নিরাপদ লগইন", "Secure login"),
    adminSide: L(
      "স্বাগতম! লগইন করে আপনার ড্যাশবোর্ডে যান",
      "Welcome! Log in to open the admin dashboard",
    ),
    registerSide: L(
      "নতুন অ্যাকাউন্ট খুলুন, তারপর আবেদন করুন",
      "Create a new account, then apply for membership",
    ),
    statusSide: L(
      "স্বাগতম! মোবাইল নম্বর ও আবেদন আইডি দিয়ে আপনার স্ট্যাটাস দেখুন",
      "Welcome! Check your status with your mobile number and application ID",
    ),
    adminPill2: L("ড্যাশবোর্ডে আবেদনের অবস্থা", "Verify & approve members"),
    adminPill3: L("এক ক্লিকে প্রবেশ", "TrxID verification"),
    statusPill2: L("ডিজিটাল কার্ড দেখুন", "View digital card"),
    statusPill3: L("এক ক্লিকে স্ট্যাটাস", "One-click status"),
    statusApply: L("এখনো আবেদন করেননি? আবেদন করুন", "Haven't applied yet? Apply now"),
  },
  google: {
    button: L("Google দিয়ে লগইন করুন", "Sign in with Google"),
    soon: L(
      "Google লগইন শীঘ্রই আসছে — Supabase Auth দিয়ে যুক্ত হবে। আপাতত উপরের ফরমটি ব্যবহার করুন।",
      "Google sign-in is coming soon — it will be connected with Supabase Auth. Please use the form above for now.",
    ),
    note: L("Google লগইন গৌণ উপায়; Supabase Auth দিয়ে যুক্ত হবে।", "Google sign-in is a secondary option; it will be connected with Supabase Auth."),
    or: L("অথবা", "or"),
  },
};

const LANG_KEY = "itclub_lang";

interface LangContextValue {
  lang: Lang;
  setLang: (l: Lang) => void;
  t: (x: LText) => string;
  /** Display a number: Bengali digits in bn mode, Latin digits in en mode. */
  num: (v: string | number | null | undefined) => string;
}

const LangContext = createContext<LangContextValue>({
  lang: "bn",
  setLang: () => {},
  t: (x) => x.bn,
  num: (v) => enToBn(v),
});

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>("bn");

  useEffect(() => {
    try {
      // Language toggle removed for now (Sahed, 2026-12-27): the site
      // is Bengali-only until he asks for it back, whatever an old
      // visit saved in this browser.
      localStorage.removeItem(LANG_KEY);
    } catch {
      /* ignore */
    }
  }, []);

  const setLang = (l: Lang) => {
    setLangState(l);
    try {
      localStorage.setItem(LANG_KEY, l);
    } catch {
      /* ignore */
    }
  };

  const value = useMemo<LangContextValue>(
    () => ({
      lang,
      setLang,
      t: (x) => x[lang],
      num: (v) => (lang === "bn" ? enToBn(v) : String(v == null ? "" : v)),
    }),
    [lang],
  );

  return <LangContext.Provider value={value}>{children}</LangContext.Provider>;
}

export function useLang(): LangContextValue {
  return useContext(LangContext);
}

// --- Shared label helpers for values stored in Bengali -----------------
// Payment method is stored as "বিকাশ" / "নগদ".
export function payMethodLabel(p: string, lang: Lang): string {
  if (p === "বিকাশ") return lang === "bn" ? "বিকাশ" : "bKash";
  if (p === "নগদ") return lang === "bn" ? "নগদ" : "Nagad";
  return p;
}

// Gender is stored as "পুরুষ" / "মহিলা" / "অন্যান্য".
export function genderLabel(g: string, t: (x: LText) => string): string {
  if (g === "পুরুষ") return t(STR.apply.genderMale);
  if (g === "মহিলা") return t(STR.apply.genderFemale);
  if (g === "অন্যান্য") return t(STR.apply.genderOther);
  return g;
}

// Payment status is stored as "অযাচাইকৃত" / "যাচাই চলছে" / "যাচাইকৃত".
export function paymentStatusLabel(
  s: string,
  t: (x: LText) => string,
): string {
  if (s === "যাচাইকৃত") return t(STR.paymentStatus.verified);
  if (s === "যাচাই চলছে") return t(STR.paymentStatus.verifying);
  if (s === "বাতিল" || s === "rejected") return t(STR.paymentStatus.rejected);
  return t(STR.paymentStatus.unverified);
}
