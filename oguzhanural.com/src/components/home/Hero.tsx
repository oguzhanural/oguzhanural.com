import Link from "next/link";
import HeroOpeningController from "./HeroOpeningController";
import { profile } from "@/content/profile";
import { site } from "@/content/site";

/** Stills are 1672 × 941; the clip is 1920 × 1080. Both fill a 16:9 canvas. */
const STILL = { width: 1672, height: 941 };

/**
 * One painted layer of the stage. Plain <img> on purpose: no image
 * optimisation service is configured on the Cloudflare path, and the files in
 * /public/opening are already exported at their display size.
 */
function Still({
  name,
  alt = "",
  className,
  priority = false,
  ...data
}: {
  name: string;
  alt?: string;
  className: string;
  priority?: boolean;
  [key: `data-${string}`]: boolean;
}) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- see above
    <img
      {...data}
      className={`opening-layer ${className}`}
      src={`/opening/${name}.jpg`}
      alt={alt}
      width={STILL.width}
      height={STILL.height}
      fetchPriority={priority ? "high" : "low"}
      decoding={priority ? "auto" : "async"}
      draggable={false}
    />
  );
}

/**
 * Homepage opening. The server render is the complete static hero: the loom
 * poster with name, role and direct links. Where scripting and motion are
 * allowed, CSS pins the stage and HeroOpeningController scrubs it from the
 * loom, through the doorway clip, to the desk.
 */
export default function Hero() {
  const { resume } = site.links;

  return (
    <HeroOpeningController>
      <div data-opening-stage className="opening-stage">
        <div className="opening-frame">
          <div className="opening-canvas">
            <Still data-opening-doorway name="doorway" className="opening-doorway" />
            <video
              data-opening-video
              className="opening-layer opening-video"
              data-src="/opening/room-approach.mp4"
              preload="none"
              muted
              playsInline
              disablePictureInPicture
              disableRemotePlayback
              tabIndex={-1}
              aria-hidden="true"
            />
            <div data-opening-desk className="opening-desk-scene">
              <Still name="desk" className="opening-desk" />
              {/* Real links on the two displays. Inert until the seated scene
                  is on screen; the same destinations are in the copy below. */}
              <ul data-opening-screens className="opening-screens" inert>
                <li>
                  <a href="#work" className="opening-screen opening-screen--display">
                    Selected work <span aria-hidden="true">↓</span>
                  </a>
                </li>
                <li>
                  <Link href="/how-it-works" className="opening-screen opening-screen--laptop">
                    How it works <span aria-hidden="true">→</span>
                  </Link>
                </li>
              </ul>
            </div>
            <Still
              data-opening-loom
              name="loom"
              alt="Painting of a wooden loom in warm evening light, a half-woven cloth on its beam and a shuttle of rust thread resting on the warp."
              className="opening-loom"
              priority
            />
          </div>
          <div className="opening-scrim" aria-hidden="true" />
        </div>

        <div data-opening-copy className="opening-copy">
          <p className="opening-eyebrow">Portfolio · Software engineering</p>
          <h1 className="opening-name">
            {profile.name.split(" ").map((part, index) => (
              <span key={part}>
                {index > 0 ? " " : null}
                {part}
              </span>
            ))}
          </h1>
          <p className="opening-role">{profile.role}</p>
          <p className="opening-poem">{profile.poeticLine}</p>
          <ul className="opening-links">
            <li>
              <a href="#work" className="opening-link opening-link--primary">
                View work
              </a>
            </li>
            <li>
              <Link href="/how-it-works" className="opening-link">
                How it works
              </Link>
            </li>
            <li>
              <a href={resume.href} className="opening-link">
                {resume.label}
              </a>
            </li>
          </ul>
        </div>
      </div>
    </HeroOpeningController>
  );
}
