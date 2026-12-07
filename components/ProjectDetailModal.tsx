import Image from "next/image";
import type { Project } from "@/types";
import { TechTag } from "@/components/TechTag";
import { RichText } from "@/components/RichText";
import { CloseIcon, GithubIcon, GlobeIcon, PlayIcon } from "@/components/icons";

export function ProjectDetailModal({
  project,
  onClose,
}: {
  project: Project;
  onClose: () => void;
}) {
  // The short Motivation / Lessons learned write-up replaces the long description when it's filled in.
  const lessons = (project.lessons ?? []).filter((lesson) => lesson.trim());
  const hasStory = Boolean(project.motivation?.trim()) || lessons.length > 0;

  return (
    <div className="project-modal-overlay" onClick={onClose} role="presentation">
      <div
        className="project-detail-modal"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label={`${project.title} details`}
      >
        <button type="button" className="project-detail-close" aria-label="Close details" onClick={onClose}>
          <CloseIcon />
        </button>

        {project.detailImage ? (
          <div className="project-detail-image" style={{ aspectRatio: "auto" }}>
            <Image
              src={project.detailImage.src}
              alt={`${project.title} preview`}
              width={project.detailImage.width}
              height={project.detailImage.height}
              sizes="(max-width: 640px) 100vw, 600px"
              quality={90}
              style={{ display: "block", width: "100%", height: "auto" }}
            />
          </div>
        ) : project.image && (
          <div className="project-detail-image">
            <Image
              src={project.image}
              alt={`${project.title} preview`}
              fill
              sizes="(max-width: 640px) 100vw, 600px"
              quality={90}
              style={{
                objectFit: project.imageFit ?? "cover",
                objectPosition: project.imagePosition ?? "top",
              }}
            />
          </div>
        )}

        <div className="project-detail-body">
          <h3 className="project-detail-title">{project.title}</h3>
          {project.date && <p className="project-date">{project.date}</p>}

          {/* Links first, so someone scanning can jump straight to the site or code. */}
          <div className="project-links project-detail-links">
            {project.href && (
              <a href={project.href} target="_blank" rel="noopener noreferrer" className="project-link">
                <GlobeIcon />
                {project.linkLabel}
              </a>
            )}
            {project.videoUrl && (
              <a href={project.videoUrl} target="_blank" rel="noopener noreferrer" className="project-link">
                <PlayIcon />
                {project.videoLabel ?? "Watch Demo"}
              </a>
            )}
            {project.repos?.map((repo) => (
              <a key={repo.href} href={repo.href} target="_blank" rel="noopener noreferrer" className="project-link">
                <GithubIcon />
                {repo.label}
              </a>
            ))}
          </div>
          {project.note && <p className="project-note">{project.note}</p>}

          {hasStory ? (
            <>
              {project.motivation && (
                <div className="project-detail-section">
                  <h4 className="project-detail-subheading">Motivation</h4>
                  <p className="project-detail-description"><RichText text={project.motivation} /></p>
                </div>
              )}
              {lessons.length > 0 && (
                <div className="project-detail-section">
                  <h4 className="project-detail-subheading">Lessons learned</h4>
                  <ul className="project-detail-lessons">
                    {lessons.map((lesson, i) => (
                      <li key={i}><RichText text={lesson} /></li>
                    ))}
                  </ul>
                </div>
              )}
            </>
          ) : Array.isArray(project.description) ? (
            project.description.map((section) => (
              <div key={section.heading} className="project-detail-section">
                <h4 className="project-detail-subheading">{section.heading}</h4>
                <p className="project-detail-description"><RichText text={section.body} /></p>
              </div>
            ))
          ) : (
            project.description.split("\n\n").map((paragraph, i) => (
              <p key={i} className="project-detail-description">
                <RichText text={paragraph} />
              </p>
            ))
          )}

          <div className="tech-stack">
            {project.techStack.map((t) => (
              <TechTag key={t} label={t} />
            ))}
          </div>

        </div>
      </div>
    </div>
  );
}
