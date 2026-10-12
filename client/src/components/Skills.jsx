import { skillGroups } from "../data/portfolio.js";

export default function Skills() {
  return (
    <section className="section" id="skills" aria-labelledby="skills-heading">
      <div className="container">
        <h2 className="section__title" id="skills-heading">Skills</h2>
        <p className="section__lead">Technologies I work with regularly.</p>

        <div className="skills__grid">
          {skillGroups.map((group) => (
            <div className="skill-group" key={group.title}>
              <h3 className="skill-group__title">{group.title}</h3>
              <ul className="tags" aria-label={group.title}>
                {group.skills.map((skill) => (
                  <li className="tag" key={skill}>{skill}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
