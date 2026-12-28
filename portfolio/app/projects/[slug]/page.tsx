import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { obsidianProjects } from "../../data/obsidian-projects";
import { SystemDiagram } from "../../PortfolioHome";
import styles from "../../PortfolioHome.module.css";

type Props = { params: { slug: string } };

export function generateStaticParams() {
  return obsidianProjects.map(({slug})=>({slug}));
}

export function generateMetadata({params}: Props): Metadata {
  const project=obsidianProjects.find(p=>p.slug===params.slug);
  return project ? {title: `${project.title} | Rachad Bouhjar`, description:project.summary} : {};
}

export default function ProjectPage({params}: Props) {
  const project=obsidianProjects.find(p=>p.slug===params.slug);
  if(!project) notFound();
  return <main className={`${styles.portfolio} ${styles.casePage}`}>
    <header className={styles.header}><nav className={styles.nav}><Link href="/portfolio" className={styles.brand}>RB<span>.</span></Link><Link href="/portfolio#work" className={styles.navContact}>← All projects</Link></nav></header>
    <div className={styles.caseShell}>
      <p className={styles.kicker}>CASE STUDY / {project.number} / {project.category}</p>
      <h1>{project.title}</h1><span className={styles.projectStatus}>{project.status}</span><p className={styles.lead}>{project.summary}</p><div className={styles.tags}>{project.stack.map(t=><span key={t}>{t}</span>)}</div>
      {project.slug==="pharma-capa" && <div className={styles.caseDiagram}><SystemDiagram/></div>}
      <section><p className={styles.kicker}>01 / THE PROBLEM</p><h2>Challenge.</h2><p>{project.challenge}</p></section>
      <section><p className={styles.kicker}>02 / THE SYSTEM</p><h2>Architecture.</h2><p>{project.design}</p></section>
      <section><p className={styles.kicker}>03 / ENGINEERING</p><h2>Design decisions.</h2><ul>{project.decisions.map(d=><li key={d}>{d}</li>)}</ul></section>
      <section><p className={styles.kicker}>04 / PROJECT STATUS</p><h2>Evidence &amp; availability.</h2><p>{project.evidence}</p>{project.demo && <a className={styles.primary} href={project.demo} target="_blank" rel="noopener noreferrer">Visit website ↗</a>}</section>
      <Link href="/portfolio#work" className={styles.secondary}>← Back to work</Link>
    </div>
  </main>;
}
