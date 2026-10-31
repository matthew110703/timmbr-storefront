import * as React from "react";
import { cn } from "@timmbr/utils";

export interface ScallopEdgeSvgProps {
  className?: string;
}

/** Nine circular punches on the ticket right edge (Figma ticket-body 246:666). */
const PUNCH_COUNT = 9;
/** Vertical spacing between punch centers (~10.3px in Figma at 76px ticket height). */
const PUNCH_STEP_PX = 10.25;
const PUNCH_OFFSET_Y_PX = -3.5;

/**
 * Right-edge ticket perforation: stacked circular cutouts revealing page background.
 */
export const ScallopEdgeSvg: React.FC<ScallopEdgeSvgProps> = ({
  className,
}) => (
  <div
    className={cn(
      "pointer-events-none absolute right-0 top-0.5 h-full w-2",
      className,
    )}
    aria-hidden="true"
  >
    {Array.from({ length: PUNCH_COUNT }, (_, index) => (
      <span
        key={index}
        className="absolute right-0 size-2 rounded-full bg-bg-1"
        style={{ top: `${PUNCH_OFFSET_Y_PX + index * PUNCH_STEP_PX}px` }}
      />
    ))}
  </div>
);

export default ScallopEdgeSvg;
