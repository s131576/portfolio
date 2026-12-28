
import Link from "next/link";
import ObsidianField from "./components/ObsidianField";
import { obsidianProjects } from "./data/obsidian-projects";
import styles from "./PortfolioHome.module.css";

// Visualisatie van de beoogde softwarearchitectuur.
export function SystemDiagram() {
  return (
    <div className={styles.diagram}>
      <div className={styles.diagramBar}>
        <span><i /> QMS / ARCHITECTURE</span>
        <span>DESIGN CONCEPT</span>
      </div>

      <div className={styles.diagramBody}>
        <div className={styles.diagramNode}>
          <small>01 / PRESENTATION</small>
          <strong>Angular</strong>
          <span>Client application</span>
        </div>

        <div className={styles.signal}>
          <span>HTTPS / JSON</span>
          <i />
        </div>

        <div
          className={`${styles.diagramNode} ${styles.diagramActive}`}
        >
          <small>02 / APPLICATION</small>
          <strong>Spring Boot</strong>
          <span>REST API · Domain workflows</span>
        </div>

        <div className={styles.signal}>
          <span>DATA ACCESS</span>
          <i />
        </div>

        <div className={styles.dataRow}>
          <div className={styles.diagramNode}>
            <small>03 / PERSISTENCE</small>
            <strong>PostgreSQL</strong>
            <span>Relational data</span>
          </div>

          <div className={styles.diagramNode}>
            <small>04 / CACHE</small>
            <strong>Redis</strong>
            <span>Cache layer</span>
          </div>
        </div>
      </div>

      <div className={styles.diagramFoot}>
        <span>DOCKER COMPOSE</span>
        <span>MODULAR APPLICATION</span>
      </div>
    </div>
  );
}

// Technische competenties per ontwikkelingsdomein.
const expertise = [
  [
    "01",
    "Backend",
    "Java · Spring Boot · C# · .NET · Node.js · PHP",
    "REST APIs, business logic and persistence.",
  ],
  [
    "02",
    "Frontend",
    "Angular · React · Next.js · TypeScript",
    "Component-based interfaces and state management.",
  ],
  [
    "03",
    "Data",
    "PostgreSQL · SQL Server · MySQL · MongoDB · Redis",
    "Data modelling, SQL and ORM integration.",
  ],
  [
    "04",
    "Engineering",
    "Git · Docker · SOLID · Testing · Security",
    "Maintainable code, debugging and application architecture.",
  ],
];

export default function PortfolioHome() {
  const featured = obsidianProjects[0];

  return (
    <main className={styles.portfolio}>
      <a href="#work" className={styles.skip}>
        Skip to projects
      </a>

      {/* Navigatiebalk */}
      <header className={styles.header}>
        <nav
          className={styles.nav}
          aria-label="Main navigation"
        >
          <Link
            href="/portfolio"
            className={styles.brand}
          >
            RB<span>.</span>
          </Link>

          <div className={styles.navLinks}>
            <a href="#work">Projects</a>
            <a href="#expertise">Expertise</a>
            <a href="#experience">Experience</a>
          </div>

          <div className={styles.navRight}>
            <a
              className={styles.navSource}
              href="https://github.com/s131576"
              target="_blank"
              rel="noopener noreferrer"
            >
              GitHub ↗
            </a>

            <a
              className={styles.navContact}
              href="#contact"
            >
              Contact ↗
            </a>
          </div>
        </nav>
      </header>

      <div className={styles.shell}>

        {/* Persoonlijke introductie */}
        <section
          className={styles.hero}
          aria-labelledby="hero-title"
        >
          <div className={styles.heroMeta}>
            <span>SOFTWARE ENGINEERING PORTFOLIO</span>
            <span><i /> AVAILABLE FOR WORK</span>
          </div>

          {/* Interactieve energiekern */}
          <ObsidianField />

          <div className={styles.heroCopy}>
            <p className={styles.kicker}>
              SOFTWARE ENGINEER / ANTWERP, BELGIUM
            </p>

            <h1 id="hero-title">
              Rachad Bouhjar.
            </h1>

            <p className={styles.heroTagline}>
              <em>Driven by curiosity.</em>
            </p>

            <p className={styles.lead}>
              I focus on full-stack development,
              backend engineering and software architecture.
              I enjoy analysing complex problems,
              exploring new technologies and building
              reliable, maintainable software.
              I take initiative, work independently
              and continuously develop my technical skills.
            </p>

            <div className={styles.actions}>
              <a href="#work" className={styles.primary}>
                Explore my projects <span>↘</span>
              </a>

              <a href="#experience" className={styles.secondary}>
                View my experience <span>↘</span>
              </a>
            </div>

            <div className={styles.social}>
              <a
                href="https://www.linkedin.com/in/rachad-bouhjar-0874a8152/"
                target="_blank"
                rel="noopener noreferrer"
              >
                LinkedIn ↗
              </a>

              <a
                href="https://github.com/s131576"
                target="_blank"
                rel="noopener noreferrer"
              >
                GitHub ↗
              </a>
            </div>
          </div>

          <div className={styles.heroIndex}>
            01 <span>/</span> INTRODUCTION
          </div>
        </section>

        {/* Overzicht van de specialisaties */}
        <div className={styles.strip}>
          <span><i /> AVAILABLE FOR WORK</span>
          <span>FULLSTACK / BACKEND / ARCHITECTURE</span>
          <span>ANTWERP, BELGIUM</span>
        </div>

        {/* Projecten */}
        <section
          id="work"
          className={styles.section}
        >
          <div className={styles.sectionHead}>
            <div>
              <p className={styles.kicker}>
                01 / PROJECT PORTFOLIO
              </p>

              <h2>
                Selected <em>projects.</em>
              </h2>
            </div>

            <p>
              A selection of applications and technical
              case studies covering software architecture,
              business logic and implementation decisions.
            </p>
          </div>

          {/* Uitgelicht Pharma-project */}
          <article className={styles.feature}>
            <div className={styles.featureCopy}>
              <p className={styles.kicker}>
                01 / FEATURED PROJECT
              </p>

              <span className={styles.projectStatus}>
                Personal project · In development
              </span>

              <h3>
                Pharma Deviation
                <br />
                &amp; CAPA Management
              </h3>

              <p>{featured.summary}</p>

              <div className={styles.tags}>
                {featured.stack.map((tech) => (
                  <span key={tech}>{tech}</span>
                ))}
              </div>

              <Link
                className={styles.textLink}
                href={`/projects/${featured.slug}`}
              >
                Explore the architecture <span>↗</span>
              </Link>
            </div>

            <SystemDiagram />
          </article>

          {/* Overige projecten */}
          <div className={styles.projectRows}>
            {obsidianProjects.slice(1).map((project) => (
              <Link
                key={project.slug}
                className={styles.projectRow}
                href={`/projects/${project.slug}`}
              >
                <span className={styles.index}>
                  {project.number}
                </span>

                <div>
                  <h3>{project.title}</h3>
                  <p>{project.summary}</p>
                </div>

                <span className={styles.rowStack}>
                  {project.stack.slice(0, 3).join(" / ")}
                </span>

                <span className={styles.arrow}>↗</span>
              </Link>
            ))}
          </div>
        </section>

        {/* Technische competenties */}
        <section
          id="expertise"
          className={styles.section}
        >
          <div className={styles.sectionHead}>
            <div>
              <p className={styles.kicker}>
                02 / TECHNICAL CAPABILITIES
              </p>

              <h2>
                Technical <em>expertise.</em>
              </h2>
            </div>

            <p>
              Practical experience and junior-level
              knowledge across multiple technology
              ecosystems.
            </p>
          </div>

          <div className={styles.expertise}>
            {expertise.map(
              ([id, title, stack, description]) => (
                <article key={id}>
                  <span className={styles.index}>
                    {id} /
                  </span>

                  <h3>{title}</h3>

                  <p className={styles.expertiseStack}>
                    {stack}
                  </p>

                  <p>{description}</p>
                </article>
              )
            )}
          </div>

          <div className={styles.learning}>
            <span className={styles.kicker}>
              CONTINUOUS LEARNING
            </span>

            <p>
              Data structures &amp; algorithms ·
              System design · Distributed systems ·
              Low-code (foundational)
            </p>
          </div>
        </section>

        {/* Praktijkervaring en opleidingen */}
        <section
          id="experience"
          className={styles.section}
        >
          <div className={styles.sectionHead}>
            <div>
              <p className={styles.kicker}>
                03 / EXPERIENCE &amp; EDUCATION
              </p>

              <h2>
                Experience &amp; <em>education.</em>
              </h2>
            </div>

            <p>
              Understanding business processes,
              adapting existing software and taking on
              unfamiliar technical challenges.
            </p>
          </div>

          <div className={styles.experience}>

            {/* Praktijkervaring bij icapps */}
            <article>
              <p className={styles.kicker}>
                01 / PRACTICAL EXPERIENCE
              </p>

              <h3>icapps</h3>

              <p className={styles.job}>
                Full-stack development
              </p>

              <p>
                Contributed to an internal management
                platform, developing API functionality,
                data models, frontend state management,
                authentication and document workflows.
              </p>

              <div className={styles.tags}>
                {[
                  "React",
                  "Next.js",
                  "TypeScript",
                  "Prisma",
                  "MongoDB",
                ].map((tech) => (
                  <span key={tech}>{tech}</span>
                ))}
              </div>
            </article>

            {/* Praktijkervaring bij Inspira */}
            <article>
              <p className={styles.kicker}>
                02 / PRACTICAL EXPERIENCE
              </p>

              <h3>Inspira</h3>

              <p className={styles.job}>
                Business applications
              </p>

              <p>
                Extended existing customer applications,
                adapted database structures and SQL queries,
                and developed management modules,
                asynchronous interfaces and PDF reports.
              </p>

              <div className={styles.tags}>
                {[
                  "PHP",
                  "MySQL",
                  "JavaScript",
                  "AJAX",
                ].map((tech) => (
                  <span key={tech}>{tech}</span>
                ))}
              </div>
            </article>
          </div>

          {/* Behaalde diploma's */}
          <div className={styles.education}>
            <div>
              <span>2026 / AP HOGESCHOOL</span>
              <strong>
                Bachelor of Applied Computer Science
              </strong>
            </div>

            <div>
              <span>2024 / AP HOGESCHOOL</span>
              <strong>
                Associate Degree in Programming ·
                With distinction
              </strong>
            </div>
          </div>
        </section>

        {/* Contactsectie */}
        <section
          id="contact"
          className={styles.contact}
        >
          <p className={styles.kicker}>
            04 / CONTACT
          </p>

          <h2>
            Let&apos;s <em>connect.</em>
          </h2>

          <p>
            Open to junior software engineering,
            full-stack and backend opportunities.
          </p>

          <a
            className={styles.primary}
            href="mailto:rachad.bouhjar@hotmail.com"
          >
            Get in touch <span>↗</span>
          </a>
        </section>

        {/* Footer */}
        <footer className={styles.footer}>
          <span>© {new Date().getFullYear()} Rachad Bouhjar</span>

          <a
            href="https://github.com/s131576"
            target="_blank"
            rel="noopener noreferrer"
          >
            GitHub ↗
          </a>

          <a href="#hero-title">
            Back to top ↑
          </a>
        </footer>
      </div>
    </main>
  );
}
