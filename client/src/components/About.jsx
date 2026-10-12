import { about } from "../data/portfolio.js";

export default function About() {
  return (
    <section className="section" id="about" aria-labelledby="about-heading">
      <div className="container">
        <h2 className="section__title" id="about-heading">
          About
        </h2>
        <p className="section__lead">Backend developer · B.Tech Information Technology</p>

        {about.paragraphs.map((text, i) => (
          <p className="about__text" key={i}>
            {text}
          </p>
        ))}

        <div className="about__education">
          <h3>Education</h3>
          <p className="degree">{about.education.degree}</p>
          <p className="school">
            {about.education.school} · {about.education.years}
          </p>
        </div>
      </div>
    </section>
  );
}
