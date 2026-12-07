import type { SiteContent } from "@/types";
import { SITE_SETTINGS } from "@/data/site";
import { FEATURED_PROJECT_ID, PROJECTS, PROJECTS_ADDED_IN_CODE, PROJECT_CATEGORIES } from "@/data/projects";
import { CORE_TOOLS, TOOL_GROUPS } from "@/data/tools";
import { CERTIFICATIONS } from "@/data/certifications";
import { ARTICLES } from "@/data/articles";
import { ABOUT_PHOTOS } from "@/data/about-photos";

/**
 * The content that ships with the code. Each key is used until the admin console saves that
 * section to the database for the first time; after that the saved version wins.
 */
export const DEFAULT_CONTENT: SiteContent = {
  site: SITE_SETTINGS,
  projects: { items: PROJECTS, categories: PROJECT_CATEGORIES, featuredId: FEATURED_PROJECT_ID },
  tools: { groups: TOOL_GROUPS, core: CORE_TOOLS },
  certifications: CERTIFICATIONS,
  articles: ARTICLES,
  about_photos: ABOUT_PHOTOS,
};

/** Sections saved in the database, laid over the defaults above. */
export function mergeContent(rows: { key: string; data: unknown }[]): SiteContent {
  const content: SiteContent = { ...DEFAULT_CONTENT };
  for (const row of rows) {
    if (!(row.key in DEFAULT_CONTENT) || row.data === null || typeof row.data !== "object") continue;
    const key = row.key as keyof SiteContent;
    // Ignore a saved value of the wrong shape (list vs. object) rather than crash the page on it.
    if (Array.isArray(row.data) === Array.isArray(DEFAULT_CONTENT[key])) {
      // Objects are merged over the default so a field added in code later still has a value.
      (content as unknown as Record<string, unknown>)[key] = Array.isArray(row.data)
        ? row.data
        : { ...DEFAULT_CONTENT[key], ...row.data };
    }
  }
  return { ...content, projects: withDefaultFields(withNewProjects(content.projects)) };
}

/**
 * Projects saved in the admin before a field existed (the "What it is" label, Motivation, Lessons
 * learned) don't have it; give them the one written in code for the same project id. A value set in
 * the admin always wins.
 */
const FILLED_FROM_CODE = ["kind", "motivation", "lessons"] as const;

function withDefaultFields(projects: SiteContent["projects"]): SiteContent["projects"] {
  const defaults = new Map(DEFAULT_CONTENT.projects.items.map((project) => [project.id, project]));
  return {
    ...projects,
    items: projects.items.map((project) => {
      const fallback = defaults.get(project.id);
      if (!fallback) return project;
      const filled = { ...project };
      for (const key of FILLED_FROM_CODE) {
        if (filled[key] === undefined && fallback[key] !== undefined) Object.assign(filled, { [key]: fallback[key] });
      }
      return filled;
    }),
  };
}

/** Adds projects listed in PROJECTS_ADDED_IN_CODE that a saved project list doesn't have yet. */
function withNewProjects(projects: SiteContent["projects"]): SiteContent["projects"] {
  const savedIds = new Set(projects.items.map((project) => project.id));
  const missing = PROJECTS.filter((project) => PROJECTS_ADDED_IN_CODE.includes(project.id) && !savedIds.has(project.id));
  if (missing.length === 0) return projects;

  const categories = projects.categories.map((category) => {
    const codeIds = PROJECT_CATEGORIES.find((c) => c.title === category.title)?.projectIds ?? [];
    let projectIds = category.projectIds;
    for (const project of missing) {
      const at = codeIds.indexOf(project.id);
      if (at === -1 || projectIds.includes(project.id)) continue;
      projectIds = [...projectIds.slice(0, at), project.id, ...projectIds.slice(at)];
    }
    return { ...category, projectIds };
  });
  return { ...projects, items: [...projects.items, ...missing], categories };
}
