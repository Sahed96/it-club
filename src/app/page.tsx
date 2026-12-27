"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, CalendarDays, CalendarClock, BadgeCheck, BrainCircuit, BriefcaseBusiness, CheckCircle2, Clock3, Code2, Cpu, FileSpreadsheet, FileText, FilePenLine, Smartphone, IdCard, Network, Lightbulb, MapPin, MessageCircle, Phone, Presentation, SearchCheck, Target, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import Reveal from "@/components/reveal";
import CountUp from "@/components/count-up";
import { CLUB, CONTACTS, FEES, GOALS, HOW_STEPS, TOTAL_FEE } from "@/lib/site";
import { STR, useLang } from "@/lib/i18n";
import { countMembers, loadApplications, SEED_APPLICATION_COUNT, SEED_MEMBER_COUNT } from "@/lib/store";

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
  // applications. They start at the seed counts so the pill and stats
  // are in the FIRST PAINT (SSR HTML), then the real store counts
  // replace them after mount.
  const [memberCount, setMemberCount] = useState<number>(SEED_MEMBER_COUNT);
  const [appCount, setAppCount] = useState<number>(SEED_APPLICATION_COUNT);
  useEffect(() => {
    setMemberCount(countMembers());
    setAppCount(loadApplications().length);
  }, []);
  return (
    <>
      <div className="page-title">
        <div className="bn">{CLUB.foundation}</div>
        <div className="en">{CLUB.nameEn}</div>
        <div className="established">{CLUB.established}</div>
      </div>

      <div className="slogan">{CLUB.slogan}</div>

      <Reveal>
        <section className="hero">
          <h1>
            {t(STR.home.heroTitleA)}
            <br />
            {t(STR.home.heroTitleB)}
          </h1>
          <p>{t(STR.home.heroSub)}</p>
          <div className="cta-row">
            <Button size="lg" className="!h-14 gap-2 rounded-xl bg-[#ffc107] !px-10 text-lg font-extrabold text-neutral-900 shadow-md hover:bg-[#f5b800]" render={<Link href="/apply" />}>
                {t(STR.home.ctaApply)} <ArrowRight className="h-5 w-5" />
            </Button>
            <Button size="lg" variant="secondary" className="!h-14 gap-2 rounded-xl !px-10 text-lg font-extrabold shadow-md" render={<Link href="/status" />}>
                <SearchCheck className="h-5 w-5" /> {t(STR.home.ctaStatus)}
            </Button>
          </div>
        </section>
      </Reveal>

      {/* Stats strip (Helpline-style): pastel cards, icon tile, a big
          count-up number and a small label. Numbers come from the store
          (localStorage demo data), so they are real, not made up. */}
      <Reveal>
        <section aria-label={t(STR.home.memberCount)} className="home-stats">
          <div className="stat2 sky">
            <div className="mb-1 flex h-12 w-12 items-center justify-center rounded-full bg-white text-sky-700 shadow-sm">
              <Users className="h-6 w-6" aria-hidden />
            </div>
            <div className="text-2xl font-extrabold text-[#1b3a9b] sm:text-4xl">
              {num(memberCount)}
            </div>
            <div className="mt-1 text-xs font-bold text-neutral-700 sm:text-sm">
              {t(STR.home.memberCount)}
            </div>
          </div>
          <div className="stat2 green">
            <div className="mb-1 flex h-12 w-12 items-center justify-center rounded-full bg-white text-green-700 shadow-sm">
              <FileText className="h-6 w-6" aria-hidden />
            </div>
            <div className="text-2xl font-extrabold text-[#1b3a9b] sm:text-4xl">
              {num(appCount)}
            </div>
            <div className="mt-1 text-xs font-bold text-neutral-700 sm:text-sm">
              {t(STR.home.statsApps)}
            </div>
          </div>
          <div className="stat2 amber">
            <div className="mb-1 flex h-12 w-12 items-center justify-center rounded-full bg-white text-amber-700 shadow-sm">
              <CalendarDays className="h-6 w-6" aria-hidden />
            </div>
            <div className="text-xl font-extrabold text-[#1b3a9b] sm:text-2xl">
              শীঘ্রই জানানো হবে
            </div>
            <div className="mt-1 text-xs font-bold text-neutral-700 sm:text-sm">
              পরবর্তী সেমিনার
            </div>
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
                  <CardContent className="flex h-full flex-col pt-4">
                    <div className="mb-1 flex items-start justify-between gap-3">
                      <div className="gnum">{num(g.no)}</div>
                      <div className={`goal-tile inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${GOAL_TILES[i % GOAL_TILES.length]}`}>
                        <Icon className="h-6 w-6" strokeWidth={2.2} />
                      </div>
                    </div>
                    <h3>{g.title}</h3>
                    <p className="text-[15px] leading-relaxed text-neutral-700">{lang === "bn" ? g.text : g.textEn}</p>
                    <span className="mt-auto inline-flex w-fit items-center gap-1 rounded-full bg-[#e8f0fe] px-3 py-1 pt-1 text-[13px] font-bold text-[#1b3a9b]">বাস্তব প্রশিক্ষণ</span>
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
          <p className="sub">{t(STR.home.feesSub)} {num(TOTAL_FEE.toLocaleString("en-IN"))} {lang === "bn" ? "টাকা" : "BDT"}</p>
          <div className="fee-cards">
            {FEES.map((f, i) => {
              const FeeIcon = FEE_ICONS[i % FEE_ICONS.length];
              return (
                <div key={f.no} className="fee-card relative overflow-hidden">
                  <FeeIcon className="pointer-events-none absolute bottom-6 right-6 h-40 w-40 -rotate-12 text-[#1b3a9b] opacity-[0.06]" aria-hidden />
                  <div className={`mx-auto mb-5 inline-flex h-14 w-14 items-center justify-center rounded-2xl ${FEE_TILES[i % FEE_TILES.length]}`}>
                    <FeeIcon className="h-7 w-7" strokeWidth={2.2} />
                  </div>
                  <div className="fee-amount">{lang === "bn" ? f.amount : f.amountEn}</div>
                  <div className="fee-label">{lang === "bn" ? f.label : f.labelEn}</div>
                </div>
              );
            })}
          </div>
          <div className="fee-total">
            {t(STR.home.feeTotal)} <span>{num(TOTAL_FEE.toLocaleString("en-IN"))} {lang === "bn" ? "টাকা" : "BDT"}</span>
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
                  <StepIcon className="pointer-events-none absolute bottom-6 right-6 h-40 w-40 -rotate-12 text-[#1b3a9b] opacity-[0.06]" aria-hidden />
                  <CardContent className="relative pt-5">
                    <span className="absolute left-4 top-3 text-lg font-black text-[#e30613]">{num(s.no)}</span>
                    <div className={`mx-auto mb-6 inline-flex h-16 w-16 items-center justify-center rounded-full ${STEP_TILES[i % STEP_TILES.length]}`}>
                      <StepIcon className="h-8 w-8" strokeWidth={2.1} />
                    </div>
                    <h3>{lang === "bn" ? s.title : s.titleEn}</h3>
                    <p className="text-[15px] text-neutral-700">{lang === "bn" ? s.text : s.textEn}</p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
          <p className="relative z-[1] mt-14 text-center">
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
              <div key={c.phone} className="contact-card">
                <Phone className="pointer-events-none absolute bottom-5 right-5 h-32 w-32 -rotate-12 text-[#1b3a9b] opacity-[0.06]" aria-hidden />
                <span className="contact-card-name">{lang === "bn" ? c.label : c.labelEn}</span>
                <span className="contact-card-phone">{num(c.phone)}</span>
                <span className="contact-card-actions">
                  <a href={`tel:${c.tel}`} className="contact-round call" aria-label={`${lang === "bn" ? "কল করুন" : "Call"} ${num(c.phone)}`}>
                    <Phone className="h-6 w-6" strokeWidth={2.1} />
                  </a>
                  <a href={`https://wa.me/${c.tel.replace("+", "")}`} target="_blank" rel="noopener noreferrer" className="contact-round whatsapp" aria-label={`WhatsApp ${num(c.phone)}`}>
                    <svg viewBox="0 0 24 24" className="h-7 w-7 fill-current" aria-hidden><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z"/></svg>
                  </a>
                </span>
              </div>
            ))}
          </div>

          <p className="time">
            <span className="lbl">{t(STR.home.hoursLabel)}</span> <Clock3 className="mr-1 inline h-5 w-5" />
            {CLUB.hours}
          </p>
          <div className="network">{CLUB.network}</div>
          <div className="address">
            <MapPin className="mr-1 inline h-5 w-5" />
            {CLUB.headOffice}
          </div>
          <div className="founder">
            <span className="who">{lang === "bn" ? "প্রতিষ্ঠাতা:" : "Founder:"}</span> {CLUB.founder}
          </div>
          <p className="mt-3 flex flex-wrap items-center justify-center gap-2 text-[15px] font-semibold text-neutral-700">
            <CheckCircle2 className="h-4 w-4 text-[#009444]" />
            {t(STR.home.memberNote)}
          </p>
        </section>
      </Reveal>
    </>
  );
}
