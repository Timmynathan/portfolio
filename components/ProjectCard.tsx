import Image from "next/image";
import type { Project } from "@/types";
import { TechTag } from "@/components/TechTag";
import { RichText } from "@/components/RichText";
import { GithubIcon, GlobeIcon, PlayIcon } from "@/components/icons";

export function ProjectCard({
  project,
  onOpenDetails,
}: {
  project: Project;
  onOpenDetails: (project: Project) => void;
}) {
  const description = project.shortDescription ?? (Array.isArray(project.description) ? project.description[0]?.body ?? "" : project.description);

  // Grid cards stay small: image, title, a few lines of text and a "date · tech" line.
  // Tags and links live in the detail view the card opens.
  if (!project.featured) {
    const meta = [project.date, project.techStack.slice(0, 2).join(", ")].filter(Boolean).join(" · ");
    return (
      <article
        className={["project-card", "project-card-compact", project.secondary ? "project-card-secondary" : ""].filter(Boolean).join(" ")}
        onClick={() => onOpenDetails(project)}
      >
        {project.image && (
          <div className="project-image-frame">
            <Image
              src={project.image}
              alt={`${project.title} preview`}
              fill
              sizes="(max-width: 520px) 100vw, (max-width: 760px) 50vw, 300px"
              style={{
                objectFit: project.imageFit ?? "cover",
                objectPosition: project.imagePosition ?? "center",
                transform: project.imageScale ? `scale(${project.imageScale})` : undefined,
              }}
            />
          </div>
        )}
        <div className="project-content">
          {project.badge && (
            <div className={["project-badge", project.secondary ? "project-badge-secondary" : ""].filter(Boolean).join(" ")}>
              {project.badge}
            </div>
          )}
          <h3 className="project-title">{project.title}</h3>
          <p className="project-description">
            <RichText text={description} links={false} />
          </p>
          {meta && <p className="project-meta">{meta}</p>}
        </div>
      </article>
    );
  }

  return (
    <article
      className={[
        "project-card",
        "project-card-featured",
        project.secondary ? "project-card-secondary" : "",
      ]
        .filter(Boolean)
        .join(" ")}
      onClick={() => onOpenDetails(project)}
    >
      {project.image && (
        <div className="project-image">
          <div className="project-image-frame">
            <Image
              src={project.image}
              alt={`${project.title} preview`}
              fill
              sizes="(max-width: 760px) 100vw, 540px"
              style={{
                objectFit: project.imageFit ?? "cover",
                objectPosition: project.imagePosition ?? "center",
                transform: project.imageScale ? `scale(${project.imageScale})` : undefined,
              }}
            />
          </div>
        </div>
      )}
      <div className="project-content">
        {project.badge && (
          <div className={["project-badge", project.secondary ? "project-badge-secondary" : ""].filter(Boolean).join(" ")}>
            {project.badge}
          </div>
        )}
        <h3 className="project-title">{project.title}</h3>
        {project.date && <p className="project-date">{project.date}</p>}
        <p className="project-description">
          <RichText text={description} links={false} />
        </p>
        <div className="tech-stack">
          {project.techStack.map((t) => (
            <TechTag key={t} label={t} />
          ))}
        </div>
        <div className="project-links" onClick={(e) => e.stopPropagation()}>
          {project.videoUrl && (
            <a href={project.videoUrl} target="_blank" rel="noopener noreferrer" className="project-link">
              <PlayIcon />
              {project.videoLabel ?? "Watch Demo"}
            </a>
          )}
          {project.href && (
            <a href={project.href} target="_blank" rel="noopener noreferrer" className="project-link">
              <GlobeIcon />
              {project.linkLabel}
            </a>
          )}
          {project.repos?.map((repo) => (
            <a key={repo.href} href={repo.href} target="_blank" rel="noopener noreferrer" className="project-link">
              <GithubIcon />
              {repo.label}
            </a>
          ))}
        </div>
      </div>
    </article>
  );
}
