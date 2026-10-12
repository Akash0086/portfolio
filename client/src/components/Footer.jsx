import { links } from "../data/portfolio.js";

export default function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="footer">
      <div className="container footer__inner">
        <p className="footer__text">© {year} Jai. Built with the MERN stack.</p>
        <div className="footer__links">
          <a href={links.github} target="_blank" rel="noopener noreferrer">GitHub</a>
          <a href={links.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a>
          <a href={`mailto:${links.email}`}>Email</a>
        </div>
      </div>
    </footer>
  );
}
