import { useId } from "react";
import "./sonny-icon.css";

const heights = { keys: 164, compass: 83, camera: 96, "magnifying-glass": 296 };
type SonnyObject = keyof typeof heights;

// Coordinates belong to the original 144px-wide artwork. The SVG scales all
// layers together, so the hinge, needle and reflections stay on their objects.
export function SonnyIcon({
  name,
  className,
}: {
  name: SonnyObject;
  className?: string;
}) {
  const id = useId().replace(/:/g, "");
  const asset = id + "-art";
  const cut = (part: string) => `url(#${id}-${part})`;
  const height = heights[name];
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      className={`sonny-icon ${className ?? ""}`}
      viewBox={`0 0 144 ${height}`}
    >
      <defs>
        <image
          id={asset}
          href={`/objects/${name}.webp`}
          width="144"
          height={height}
        />
        {name === "keys" && (
          <>
            <clipPath id={id + "-tag"}>
              <path d="M84 37 102 34 144 92V164H87L91 113 76 83Z" />
            </clipPath>
            <clipPath id={id + "-keys"}>
              <path d="M0 0H144V92L102 34 84 37 76 83 91 113 87 164H0Z" />
            </clipPath>
          </>
        )}
        {name === "compass" && (
          <>
            <clipPath id={id + "-lid"}>
              <path d="M0 0H54L51 30 52 36 48 55 52 68 0 72Z" />
            </clipPath>
            <clipPath id={id + "-case"}>
              <path d="M54 0H144V83H0V72L52 68 48 55 52 36 51 30Z" />
            </clipPath>
            <clipPath id={id + "-hand"}>
              <path d="M101 31 90 46Q90 51 85 51L71 61 81 47Q80 42 85 42Z" />
            </clipPath>
          </>
        )}
        {name === "magnifying-glass" && (
          <>
            <clipPath id={id + "-lens"}>
              <ellipse
                cx="69"
                cy="74"
                rx="53"
                ry="60"
                transform="rotate(-12 69 74)"
              />
            </clipPath>
            <linearGradient id={id + "-shine"}>
              <stop stopColor="white" stopOpacity="0" />
              <stop offset=".55" stopColor="white" stopOpacity=".9" />
              <stop offset="1" stopColor="white" stopOpacity="0" />
            </linearGradient>
          </>
        )}
      </defs>
      {name === "keys" ? (
        <g className="sonny-ring">
          <g className="sonny-tag">
            <use href={"#" + asset} clipPath={cut("tag")} />
          </g>
          <use href={"#" + asset} clipPath={cut("keys")} />
        </g>
      ) : name === "compass" ? (
        <>
          <use href={"#" + asset} clipPath={cut("case")} />
          <g clipPath={cut("hand")}>
            <use href={"#" + asset} transform="rotate(85 86 46.5)" />
          </g>
          <g className="sonny-needle">
            <use href={"#" + asset} clipPath={cut("hand")} />
          </g>
          <g className="sonny-lid">
            <use href={"#" + asset} clipPath={cut("lid")} />
          </g>
        </>
      ) : (
        <>
          <use href={"#" + asset} />
          {name === "camera" ? (
            <g className="sonny-flash">
              <ellipse
                cx="117"
                cy="22"
                rx="14"
                ry="10"
                fill="#fff6cf"
                opacity=".55"
              />
              <path
                d="m117 2 3 15 14-3-11 9 9 10-13-6-4 15-2-16-13 3 11-9-8-9 12 6Z"
                fill="#fffdf1"
              />
            </g>
          ) : (
            <g clipPath={cut("lens")}>
              <g className="sonny-glint">
                <path d="M-112 148 -44 0H-12L-80 148Z" fill={cut("shine")} />
              </g>
            </g>
          )}
        </>
      )}
    </svg>
  );
}
