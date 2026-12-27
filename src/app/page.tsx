"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { FaArrowRight as ArrowRight, FaCalendarAlt as CalendarDays, FaRegClock as CalendarClock, FaAward as BadgeCheck, FaBrain as BrainCircuit, FaBriefcase as BriefcaseBusiness, FaCheckCircle as CheckCircle2, FaClock as Clock3, FaCode as Code2, FaMicrochip as Cpu, FaFileExcel as FileSpreadsheet, FaFileAlt as FileText, FaFileSignature as FilePenLine, FaMobileAlt as Smartphone, FaIdCard as IdCard, FaNetworkWired as Network, FaLightbulb as Lightbulb, FaMapMarkerAlt as MapPin, FaCommentDots as MessageCircle, FaPhoneAlt as Phone, FaChalkboardTeacher as Presentation, FaSearch as SearchCheck, FaBullseye as Target, FaUsers as Users, FaRegClock, FaGlobeAsia, FaDirections, FaReceipt } from "react-icons/fa";
import { FaWhatsapp } from "react-icons/fa";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import Reveal from "@/components/reveal";
import CountUp from "@/components/count-up";
import MoneyText, { MoneyIcon } from "@/components/money-text";
import { CLUB, CONTACTS, FEES, GOALS, HOW_STEPS, TOTAL_FEE } from "@/lib/site";
import { STR, useLang } from "@/lib/i18n";
import { fetchPublicCounts, fetchSeminar, formatSeminarDate, formatSeminarTime, isSeminarUpcoming, subscribeSeminar, type SeminarInfo } from "@/lib/store";

// Goal icons + pastel tiles (Bogura Helpline style: a small coloured icon
// tile in each card). The tile sits top-right and fills the empty corner.
const GOAL_ICONS = [Cpu, Code2, BriefcaseBusiness, Network, BrainCircuit, FileSpreadsheet, Presentation, Lightbulb];
const GOAL_TILES = [
  "bg-gradient-to-br from-[#1b3a9b] to-[#0072bc] text-white shadow-md shadow-blue-200",
  "bg-gradient-to-br from-[#009444] to-[#00b35c] text-white shadow-md shadow-green-200",
  "bg-gradient-to-br from-[#f5b800] to-[#ffc107] text-neutral-900 shadow-md shadow-amber-200",
  "bg-gradient-to-br from-[#e30613] to-[#ff4d4d] text-white shadow-md shadow-red-200",
  "bg-gradient-to-br from-[#0072bc] to-[#00a3e0] text-white shadow-md shadow-sky-200",
  "bg-gradient-to-br from-[#009444] to-[#007a38] text-white shadow-md shadow-green-200",
  "bg-gradient-to-br from-[#1b3a9b] to-[#2b4fc4] text-white shadow-md shadow-blue-200",
  "bg-gradient-to-br from-[#e30613] to-[#c40010] text-white shadow-md shadow-red-200",
];

const FEE_ICONS = [FileText, FilePenLine, Smartphone, IdCard, BadgeCheck, CalendarClock];
const FEE_TILES = [
  "bg-gradient-to-br from-[#1b3a9b] to-[#0072bc] text-white shadow-md shadow-blue-200",
  "bg-gradient-to-br from-[#f5b800] to-[#ffc107] text-neutral-900 shadow-md shadow-amber-200",
  "bg-gradient-to-br from-[#009444] to-[#00b35c] text-white shadow-md shadow-green-200",
];

const STEP_ICONS = [FilePenLine, Smartphone, SearchCheck, IdCard];
const STEP_TILES = [
  "bg-gradient-to-br from-[#1b3a9b] to-[#0072bc] text-white shadow-md shadow-blue-200",
  "bg-gradient-to-br from-[#e30613] to-[#ff4d4d] text-white shadow-md shadow-red-200",
  "bg-gradient-to-br from-[#f5b800] to-[#ffc107] text-neutral-900 shadow-md shadow-amber-200",
  "bg-gradient-to-br from-[#009444] to-[#00b35c] text-white shadow-md shadow-green-200",
];

export default function HomePage() {
  const { lang, t, num } = useLang();
  // Total members (approved, with a member number) and total
  // applications, from the get_public_counts RPC (no personal data).
  const [memberCount, setMemberCount] = useState<number>(0);
  const [appCount, setAppCount] = useState<number>(0);
  useEffect(() => {
    let alive = true;
    fetchPublicCounts()
      .then((c) => {
        if (!alive) return;
        setMemberCount(c.members);
        setAppCount(c.applications);
      })
      .catch(() => {
        /* counts stay 0 if the database is unreachable */
      });
    return () => {
      alive = false;
    };
  }, []);
  // Next seminar date, set by the admin (site_settings). No date or a
  // past date -> the card says "শীঘ্রই জানানো হবে", never a stale date.
  const [seminar, setSeminar] = useState<SeminarInfo | null>(null);
  useEffect(() => {
    let alive = true;
    const load = () => {
      fetchSeminar()
        .then((s) => { if (alive) setSeminar(s); })
        .catch(() => { /* card keeps the placeholder */ });
    };
    load();
    const unsubscribe = subscribeSeminar(load);
    return () => {
      alive = false;
      unsubscribe();
    };
  }, []);
  const seminarUpcoming = isSeminarUpcoming(seminar) ? seminar : null;
  return (
    <>
      <div className="page-title">
        <div className="bn">{CLUB.foundation}</div>
        <div className="en">{CLUB.nameEn}</div>
        <div className="established">{CLUB.established}</div>
      </div>

      <div className="slogan">{CLUB.slogan}</div>

      {/* Hero is NOT wrapped in Reveal: the yellow CTA must be fully
          visible on first paint, never blank/faded waiting for an
          animation (banner pushes the hero low on phones). */}
        <section className="hero">
          <h1>
            {t(STR.home.heroTitleA)}
            <br />
            {t(STR.home.heroTitleB)}
          </h1>
          <p>{t(STR.home.heroSub)}</p>
          <div className="cta-row">
            <Button size="lg" className="hero-cta-primary !h-14 gap-2 rounded-xl bg-[#ffc107] !px-10 text-lg font-extrabold text-neutral-900 shadow-md hover:bg-[#f5b800]" render={<Link href="/apply" />}>
                {t(STR.home.ctaApply)} <ArrowRight className="h-5 w-5" />
            </Button>
            <Button size="lg" variant="secondary" className="hero-cta-secondary !h-14 gap-2 rounded-xl !px-10 text-lg font-extrabold shadow-md" render={<Link href="/status" />}>
                <SearchCheck className="h-5 w-5" /> {t(STR.home.ctaStatus)}
            </Button>
          </div>
        </section>

      {/* Stats strip (Helpline-style): pastel cards, icon tile, a big
          count-up number and a small label. Numbers come from the
          get_public_counts RPC, so they are real, not made up. */}
      <Reveal>
        <section aria-label={t(STR.home.memberCount)} className="home-stats">
          <div className="stat2 sky">
            <div className="stat-icon stat-icon--sky">
              <Users className="h-6 w-6" aria-hidden />
            </div>
            <div className="stat-num">
              {num(memberCount)}
            </div>
            <div className="stat-label">
              {t(STR.home.memberCount)}
            </div>
          </div>
          <div className="stat2 green">
            <div className="stat-icon stat-icon--green">
              <FileText className="h-6 w-6" aria-hidden />
            </div>
            <div className="stat-num">
              {num(appCount)}
            </div>
            <div className="stat-label">
              {t(STR.home.statsApps)}
            </div>
          </div>
          <div className="stat2 amber">
            <div className="stat-icon stat-icon--amber">
              <CalendarDays className="h-6 w-6" aria-hidden />
            </div>
            <div className={`stat-num-text${seminarUpcoming ? " stat-num-text--date" : ""}`}>
              {seminarUpcoming ? formatSeminarDate(seminarUpcoming.date) : "শীঘ্রই জানানো হবে"}
            </div>
            <div className="stat-label">
              পরবর্তী সেমিনার
            </div>
            {seminarUpcoming && (seminarUpcoming.time || seminarUpcoming.topic) && (
              <div className="stat-sub">
                {[formatSeminarTime(seminarUpcoming.time), seminarUpcoming.topic]
                  .filter(Boolean)
                  .join(" • ")}
              </div>
            )}
          </div>
        </section>
      </Reveal>

      <Reveal>
        <section className="section" id="goals">
          <h2>{t(STR.home.goalsTitle)}</h2>
          <p className="sub">{t(STR.home.goalsSub)}</p>
          <div className="goals-grid">
            {GOALS.map((g, i) => {
              const Icon = GOAL_ICONS[i % GOAL_ICONS.length];
              return (
                <Card key={g.no} className="goal-card border-[#d8b98a] bg-white shadow-none">
                  <CardContent className="goal-card-content flex h-full flex-col pt-4">
                    <div className="goal-card-head mb-1 flex items-start justify-between gap-3">
                      <div className="gnum">{num(g.no)}</div>
                      <div className={`goal-tile inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${GOAL_TILES[i % GOAL_TILES.length]}`}>
                        <Icon className="h-6 w-6" />
                      </div>
                    </div>
                    <h3>{g.title}</h3>
                    <p className="text-[15px] leading-relaxed text-neutral-700">{lang === "bn" ? g.text : g.textEn}</p>
                    <span className="goal-chip mt-auto inline-flex w-fit items-center gap-1 rounded-full bg-[#e8f0fe] px-3 py-1 pt-1 text-[13px] font-bold text-[#1b3a9b]">বাস্তব প্রশিক্ষণ</span>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </section>
      </Reveal>

      <div className="quote">
        “কম্পিউটার দ্বারা কম্পিউটার শেখা যায়, কম্পিউটার দ্বারা কম্পিউটার সারা
        যায়, কম্পিউটার সম্পর্কে যদি কিছু জানা যায়”
        <br />
        <span>”দেশীয় প্রযুক্তি নেই কোন উক্তি, সবে মিলে করি মায়ের মত ভক্তি”</span>
      </div>

      <Reveal>
        <section className="section" id="fees">
          <h2>{t(STR.home.feesTitle)}</h2>
          <p className="sub">{t(STR.home.feesSub)}{" "}<span className="money-amount"><MoneyIcon />{num(TOTAL_FEE.toLocaleString("en-IN"))}{" "}{lang === "bn" ? "টাকা" : "BDT"}</span></p>
          <div className="fee-cards">
            {FEES.map((f, i) => {
              const FeeIcon = FEE_ICONS[i % FEE_ICONS.length];
              return (
                <div key={f.no} className="fee-card card-has-watermark relative overflow-hidden">
                  <FeeIcon className="card-watermark" aria-hidden />
                  <div className={`fee-tile fee-tile-${i % 3} mx-auto mb-5 inline-flex h-14 w-14 items-center justify-center rounded-2xl ${FEE_TILES[i % FEE_TILES.length]}`}>
                    <FeeIcon className="h-7 w-7" />
                  </div>
                  <div className="fee-amount"><MoneyText text={lang === "bn" ? f.amount : f.amountEn} /></div>
                  <div className="fee-label">{lang === "bn" ? f.label : f.labelEn}</div>
                </div>
              );
            })}
          </div>
          {/* Summary card, not a button: receipt-style total with the
              breakdown on the left and the big amount on the right. */}
          <div className="fee-total">
            <div className="fee-total-left">
              <span className="fee-total-tile" aria-hidden>
                <FaReceipt />
              </span>
              <span className="fee-total-text">
                <span className="fee-total-label">{t(STR.home.feeTotal)}</span>
                <span className="fee-total-break">
                  {FEES.map((f) => num(f.value.toLocaleString("en-IN"))).join(" + ")}
                </span>
              </span>
            </div>
            <span className="fee-total-amount money-amount"><MoneyIcon />{num(TOTAL_FEE.toLocaleString("en-IN"))}{" "}{lang === "bn" ? "টাকা" : "BDT"}</span>
          </div>
          <p className="fee-note">{t(STR.home.feeNote)}</p>
        </section>
      </Reveal>

      <Reveal>
        <section className="section" id="how">
          <h2>{t(STR.home.howTitle)}</h2>
          <p className="sub">{t(STR.home.howSub)}</p>
          <div className="how-grid">
            {HOW_STEPS.map((s, i) => {
              const StepIcon = STEP_ICONS[i % STEP_ICONS.length];
              return (
                <Card key={s.no} className="how-card relative overflow-hidden border-0 bg-gradient-to-b from-white to-[#e8f0fe] text-center shadow-none">
                  {/* Exactly one icon per step: the coloured tile below.
                      No watermark copy of the same icon behind it. */}
                  <CardContent className="how-card-content relative pt-5">
                    <span className="how-step-no">{num(s.no)}</span>
                    <div className={`how-step-tile how-step-tile-${i % 4} mx-auto mb-6 inline-flex h-16 w-16 items-center justify-center rounded-full ${STEP_TILES[i % STEP_TILES.length]}`}>
                      <StepIcon className="how-step-icon h-8 w-8" />
                    </div>
                    <h3>{lang === "bn" ? s.title : s.titleEn}</h3>
                    <p className="text-[15px] text-neutral-700"><MoneyText text={lang === "bn" ? s.text : s.textEn} /></p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
          <p className="how-open-wrap relative z-[1] mt-14 text-center">
            <Button size="lg" className="open-form-btn !bg-[#ffc107] !text-neutral-900 hover:!bg-[#f5b800]" render={<Link href="/apply" />}>
                {t(STR.home.openForm)} <ArrowRight className="h-5 w-5" />
            </Button>
          </p>
        </section>
      </Reveal>

      <Reveal>
        <section className="contact">
          <h2>{t(STR.home.contactTitle)}</h2>
          <div className="sub">{t(STR.home.contactSub)}</div>
          <div className="contact-cards">
            {CONTACTS.map((c) => (
              <div key={c.phone} className="contact-card card-has-watermark">
                <Phone className="card-watermark card-watermark-sm" aria-hidden />
                <span className="contact-card-name">{lang === "bn" ? c.label : c.labelEn}</span>
                <span className="contact-card-phone">{num(c.phone)}</span>
                <span className="contact-card-actions">
                  <a href={`tel:${c.tel}`} className="contact-round call" aria-label={`${lang === "bn" ? "কল করুন" : "Call"} ${num(c.phone)}`}>
                    <Phone className="h-6 w-6" />
                  </a>
                  <a href={`https://wa.me/${c.tel.replace("+", "")}`} target="_blank" rel="noopener noreferrer" className="contact-round whatsapp" aria-label={`WhatsApp ${num(c.phone)}`}>
                    <FaWhatsapp className="h-7 w-7" aria-hidden />
                  </a>
                </span>
              </div>
            ))}
          </div>

          <p className="time">
            <span className="lbl">{t(STR.home.hoursLabel)}</span> <FaRegClock className="mx-2 inline h-6 w-6 align-[-4px] text-[#1b3a9b]" /> <strong>{CLUB.hours}</strong>
          </p>
          <div className="network"><FaGlobeAsia className="mr-2 inline h-6 w-6 align-[-4px] text-[#0072bc]" />{CLUB.network}</div>
          <div className="address">
            <MapPin className="mr-1 inline h-5 w-5" />
            {CLUB.headOffice}
            <br />
            <a className="map-btn" href="https://maps.app.goo.gl/tLpwkqR4d5c8jUYz5" target="_blank" rel="noopener noreferrer">
              <FaDirections className="h-5 w-5" /> লোকেশন দেখুন
            </a>
          </div>
          <div className="founder">
            <span className="who">{lang === "bn" ? "প্রতিষ্ঠাতা:" : "Founder:"}</span> {CLUB.founder}
          </div>
        </section>
      </Reveal>
    </>
  );
}
