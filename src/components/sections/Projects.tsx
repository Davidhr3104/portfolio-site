import fs from "node:fs";
import path from "node:path";
import { projects } from "@/data/projects";
import { ProjectsGrid } from "@/components/ProjectsGrid";

function projectImageExists(filename: string) {
  return fs.existsSync(
    path.join(process.cwd(), "public", "projects", filename)
  );
}

export function Projects() {
  const items = projects.map((project) => ({
    ...project,
    hasImage: projectImageExists(project.image),
    // Drop gallery entries whose file isn't actually on disk yet, so a project can list
    // future media (e.g. an upcoming video) without breaking the modal in the meantime.
    gallery: project.gallery?.filter((item) => projectImageExists(item.src)),
  }));

  return (
    <section
      id="projects"
      className="relative overflow-hidden border-t border-border"
    >
      <div className="relative mx-auto max-w-6xl px-6 py-24 sm:py-32">
        {/* No <Reveal> here: its 15% intersection threshold can never be met by a
            grid this tall on mobile, which would leave it invisible. */}
        <ProjectsGrid projects={items} />
      </div>
    </section>
  );
}
