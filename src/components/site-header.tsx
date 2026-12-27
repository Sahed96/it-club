// Form header — paper form-er header, same-to-same on every page.
import Image from "next/image";
import { CLUB } from "@/lib/site";
import FitTitle from "@/components/fit-title";

export default function SiteHeader() {
  return (
    <header className="head">
      <div className="head-grid">
        <div className="logo-cell">
          <Image
            className="govt-logo-img"
            src="/images/govt-logo.png"
            alt="গণপ্রজাতন্ত্রী বাংলাদেশ সরকার লোগো"
            width={1280}
            height={1280}
            priority
          />
        </div>

        <div className="banner banner-top">
          <FitTitle>
            <span className="r big">S</span>
            <span className="b">CIENCE</span> <span className="b">&amp;</span>{" "}
            <span className="r big">I</span>
            <span className="b">NFORMATION</span>{" "}
            <span className="r big">T</span>
            <span className="b">ECHNOLOGY-</span><wbr />
            <span className="k">(</span>
            <span className="r">SIT</span>
            <span className="k">)</span>
            <span className="r big">F</span>
            <span className="b">OUNDATION</span>
          </FitTitle>
          <p className="govt-approved">
            <span className="r">B</span>
            <span className="g">angladesh</span> <span className="r">G</span>
            <span className="g">overnment</span> <span className="r">A</span>
            <span className="g">pproved</span> <span className="g">(Govt.</span>{" "}
            <span className="r">R</span>
            <span className="g">egd.</span> <span className="r">N</span>
            <span className="g">o. 3391)</span>
          </p>
          <p className="approved-by">{CLUB.approvedBy}</p>
        </div>

        <div className="logo-cell">
          <Image
            className="sit-logo-img"
            src="/images/sit-logo.png"
            alt="SIT Foundation লোগো"
            width={1269}
            height={717}
            priority
          />
        </div>

        <div className="badge-area">
          <div
            className="nsda-badge"
            role="img"
            aria-label="NSDA Enlisted, No: STP-BOG - 001329"
          >
            <strong>NSDA</strong>
            <span className="enlisted">Enlisted</span>
            <small>No: STP-BOG - 001329</small>
          </div>
          <div className="projects-row">
            <div className="projects-label">Projects :</div>
            <div className="projects-list">{CLUB.projects}</div>
          </div>
        </div>
      </div>
    </header>
  );
}
