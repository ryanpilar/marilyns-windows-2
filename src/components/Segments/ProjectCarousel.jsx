import { useMemo } from "react";
import { projects } from "../../content/gallery";
import { useShuffledEntries } from "../../utils/useShuffledEntries";
import EmblaCarousel from "../Common/EmblaCarousel";
import ProjectCard from "../Common/ProjectCard";

export default function ProjectCarousel({ excludedSlug }) {
  const candidates = useMemo(() => projects.filter(project => project.slug !== excludedSlug), [excludedSlug]);
  const selection = useShuffledEntries(candidates, 9);
  const related = Boolean(excludedSlug);
  const name = related ? "embla-related-projects" : "embla-latest-projects";
  const prefix = related ? "related-gallery" : "latest-projects";

  return (
    <EmblaCarousel
      ariaLabel={related ? "More gallery projects" : "Latest projects"}
      autoplay={{ delay: 5000, stopOnMouseEnter: true }}
      className={name}
      options={{ duration: 25, loop: true }}
      navigationClassName={name + "__navigation"}
      showNavigation
    >
      {selection.map((project, index) => (
        <div
          key={project.slug}
          className={`${project.filter} item fadingcol${related ? "" : " m-b20 add-box-shadow m-r15 p-a5"}`}
        >
          <ProjectCard
            project={project}
            variant={related ? "related" : "latest"}
            overlayId={`${prefix}-overlay-${project.slug}-${index}`}
          />
        </div>
      ))}
    </EmblaCarousel>
  );
}
