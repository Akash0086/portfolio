import { useProjects } from "../hooks/useProjects.js";

function GithubIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 .5C5.73.5.5 5.73.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.56 0-.28-.01-1.02-.02-2-3.2.7-3.88-1.54-3.88-1.54-.53-1.34-1.29-1.7-1.29-1.7-1.05-.72.08-.71.08-.71 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.56-.29-5.26-1.28-5.26-5.7 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.18 1.18a11 11 0 0 1 5.8 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.84 1.19 3.1 0 4.43-2.69 5.41-5.26 5.69.41.36.78 1.07.78 2.16 0 1.56-.01 2.82-.01 3.2 0 .31.21.68.8.56A11.5 11.5 0 0 0 23.5 12C23.5 5.73 18.27.5 12 .5z" />
    </svg>
  );
}

function ExternalIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
      <polyline points="15 3 21 3 21 9" />
      <line x1="10" y1="14" x2="21" y2="3" />
    </svg>
  );
}

export default function Projects() {
  const { projects, loading, slow, error, refetch } = useProjects();

  return (
    <section
      className="section"
      id="projects"
      aria-labelledby="projects-heading"
    >
      <div className="container">
        <h2 className="section__title" id="projects-heading">
          Projects
        </h2>
        <p className="section__lead">
          A collection of projects I've built, with live data fetched from my own API.
        </p>

        {loading && (
          <div className="state" role="status" aria-live="polite">
            <div className="spinner" aria-hidden="true" />
            Loading projects…
            {slow && (
              <p className="state__hint">
                Waking up the server (free hosting sleeps when idle). This can
                take up to a minute, please wait.
              </p>
            )}
          </div>
        )}

        {!loading && error && (
          <div className="state state--error" role="alert">
            <p>{error}</p>
            <button
              type="button"
              className="btn btn--outline state__retry"
              onClick={refetch}
            >
              Try again
            </button>
          </div>
        )}

        {!loading && !error && projects.length === 0 && (
          <div className="state">No projects yet. Check back soon.</div>
        )}

        {!loading && !error && projects.length > 0 && (
          <div className="projects__grid">
            {projects.map((p) => (
              <article className="project-card" key={p._id}>
                <h3 className="project-card__title">{p.title}</h3>
                <p className="project-card__desc">{p.description}</p>

                {p.techStack?.length > 0 && (
                  <ul
                    className="tags project-card__tags"
                    aria-label="Tech stack"
                  >
                    {p.techStack.map((t) => (
                      <li className="tag" key={t}>
                        {t}
                      </li>
                    ))}
                  </ul>
                )}

                <div className="project-card__links">
                  {p.githubUrl && (
                    <a
                      href={p.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <GithubIcon /> Code
                    </a>
                  )}
                  {p.liveUrl && (
                    <a
                      href={p.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <ExternalIcon /> Live
                    </a>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
