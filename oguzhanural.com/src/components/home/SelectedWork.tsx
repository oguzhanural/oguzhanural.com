import Chapter from "@/components/Chapter";
import JourneySegment from "@/components/JourneySegment";
import ProjectStudy from "@/components/home/ProjectStudy";
import { projects } from "@/content/projects";

export default function SelectedWork() {
  return (
    <Chapter
      id="work"
      number="02"
      label="Selected work"
      heading="Systems I have built, and the decisions behind them."
      journey={
        <JourneySegment
          d="M 30 0 C 30 22, 58 28, 58 52 C 58 76, 48 78, 48 100"
          nodes={[{ x: 30, y: 0 }]}
        />
      }
    >
      <div>
        {projects.map((project) => (
          <ProjectStudy key={project.slug} project={project} />
        ))}
      </div>
    </Chapter>
  );
}
