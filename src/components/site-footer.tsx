import { FaEnvelope, FaGlobe, FaMapMarkerAlt, FaMobileAlt, FaWhatsapp } from "react-icons/fa";

// Form footer — Project Head Office strip, same-to-same on every page,
// with icons so each contact line stands out.
export default function SiteFooter() {
  return (
    <footer className="footer-strip">
      <div className="project-box">
        Project
        <br />
        Head Office :
      </div>
      <div className="footer-text">
        <p>
          <FaMapMarkerAlt className="footer-icon" aria-hidden />
          <span className="r">S</span>arkerbari, <span className="r">M</span>
          alatinagar, P.O Box No. 65, <span className="r">B</span>ogura-5800,{" "}
          <span className="r">B</span>angladesh.
        </p>
        <p>
          <FaMobileAlt className="footer-icon" aria-hidden /> Mobile :{" "}
          <a href="tel:+8801731982526">01731-982526</a>
        </p>
        <p>
          <FaWhatsapp className="footer-icon" aria-hidden />{" "}
          <span className="r">WhatsApp: 01511-982526</span>, 01929-991901
        </p>
        <p>
          <FaGlobe className="footer-icon" aria-hidden /> Web Site :{" "}
          <a href="https://www.sitfoundation.org" target="_blank" rel="noopener">
            www.sitfoundation.org
          </a>
        </p>
        <p>
          <FaEnvelope className="footer-icon" aria-hidden /> E-mail :{" "}
          <a href="mailto:msarker558@gmail.com">msarker558@gmail.com</a>
        </p>
      </div>
      <nav className="footer-links" aria-label="দ্রুত লিংক">
        <p className="footer-links-title">দ্রুত লিংক</p>
        <a href="/">হোম</a>
        <a href="/apply">আবেদন করুন</a>
        <a href="/status">আমার স্ট্যাটাস</a>
        <a href="/admin">লগইন</a>
      </nav>
    </footer>
  );
}
