import Image from "next/image";
import type { Project } from "@/types";
import { RichText } from "@/components/RichText";
import { GithubIcon, GlobeIcon, PlayIcon } from "@/components/icons";

/** The card's small line: the year and what the project is, e.g. "2026 · Multimodal RAG". */
function cardLabel(project: Project): string {
  // Year only: "Aug 2026" → "2026", "Jul 2026 – Present" → "2026 – Present".
  const year = project.date?.replace(/\b[A-Za-z]+\.?\s+(?=\d{4})/g, "");
  const kind = project.kind ?? project.meta?.split("·")[1]?.trim();
  return [year, kind].filter(Boolean).join(" · ");
}

export function ProjectCard({
  project,
  onOpenDetails,
}: {
  project: Project;
  onOpenDetails: (project: Project) => void;
}) {
  const description = project.shortDescription ?? (Array.isArray(project.description) ? project.description[0]?.body ?? "" : project.description);

  const label = cardLabel(project);
  // Zoomed images (imageScale) show a smaller part of a bigger picture, so ask for a bigger file.
  const zoom = project.imageScale ?? 1;

  // Grid cards stay small: image, title, a few lines of text and the year · kind line.
  // Tech tags and links live in the detail view the card opens.
  if (!project.featured) {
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
              sizes={`(max-width: 520px) ${Math.round(100 * zoom)}vw, (max-width: 980px) ${Math.round(50 * zoom)}vw, ${Math.round(440 * zoom)}px`}
              quality={90}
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
          {label && <p className="project-meta">{label}</p>}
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
              quality={90}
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
        {label && <p className="project-date">{label}</p>}
        <p className="project-description">
          <RichText text={description} links={false} />
        </p>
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
