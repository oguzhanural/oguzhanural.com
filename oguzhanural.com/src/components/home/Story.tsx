import Chapter from "@/components/Chapter";
import JourneySegment from "@/components/JourneySegment";
import Reveal from "@/components/Reveal";
import { profile } from "@/content/profile";

export default function Story() {
  const { label, heading, blocks } = profile.story;

  return (
    <Chapter
      id="becoming"
      number="01"
      label={label}
      heading={heading}
      journey={
        <JourneySegment
          d="M 45 0 L 45 10 C 45 30, 66 36, 64 58 C 62 80, 30 80, 30 100"
          nodes={[{ x: 45, y: 0 }]}
        />
      }
    >
      <Reveal>
        <div className="max-w-prose space-y-6">
          {blocks.map((block, i) => (
            <p key={i} className="text-base leading-[1.8] text-ink-soft md:text-lg">
              {block.text}
            </p>
          ))}
        </div>
      </Reveal>
    </Chapter>
  );
}
