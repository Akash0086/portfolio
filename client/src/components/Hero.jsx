import { profile, links } from "../data/portfolio.js";

export default function Hero() {
  return (
    <section className="hero" id="top" aria-labelledby="hero-heading">
      <div className="container">
        {profile.status && (
          <p className="hero__status">
            <span className="hero__dot" aria-hidden="true" />
            {profile.status}
          </p>
        )}
        <p className="hero__eyebrow">{profile.role}</p>
        <h1 className="hero__name" id="hero-heading">
          {profile.name}
        </h1>
        <p className="hero__summary">{profile.summary}</p>
        <div className="hero__actions">
          <a className="btn btn--primary" href="#projects">
            View Projects
          </a>
          <a
            className="btn btn--outline"
            href={links.resume}
            // download attribute works for same-origin PDFs in /public.
            download={links.resume.startsWith("/") ? true : undefined}
            rel={
              links.resume.startsWith("http")
                ? "noopener noreferrer"
                : undefined
            }
            target={links.resume.startsWith("http") ? "_blank" : undefined}
          >
            Download Resume
          </a>
        </div>
        <p className="hero__links">
          <a href={links.github} target="_blank" rel="noopener noreferrer">
            GitHub
          </a>
          <a href={links.linkedin} target="_blank" rel="noopener noreferrer">
            LinkedIn
          </a>
        </p>
      </div>
    </section>
  );
}
