// Form footer — Project Head Office strip, same-to-same on every page.
export default function SiteFooter() {
  return (
    <footer className="footer-strip">
      <div className="project-box">
        Project
        <br />
        Head Office :
      </div>
      <p className="footer-text">
        <span className="r">S</span>arkerbari, <span className="r">M</span>
        alatinagar, P.O Box No. 65, <span className="r">B</span>ogura-5800,{" "}
        <span className="r">B</span>angladesh. Mobile : 01731-982526,
        <br />
        <span className="r">WhatsApp: 01511-982526</span>, 01929-991901, Web
        Site :{" "}
        <a
          href="https://www.sitfoundation.org"
          target="_blank"
          rel="noopener"
        >
          www.sitfoundation.org
        </a>
        , E-mail :{" "}
        <a href="mailto:msarker558@gmail.com">msarker558@gmail.com</a>
      </p>
    </footer>
  );
}
