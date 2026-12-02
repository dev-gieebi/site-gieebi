import { HUD } from "../../data/site";
import { LiveClock } from "./LiveClock";

/** Cadre HUD : 4 coins en équerre + étiquettes aux angles. */
export function HudFrame({ labels = true }: { labels?: boolean }) {
  return (
    <div className="hud" aria-hidden="true">
      <span className="hud__corner hud__corner--tl" />
      <span className="hud__corner hud__corner--tr" />
      <span className="hud__corner hud__corner--bl" />
      <span className="hud__corner hud__corner--br" />
      {labels && (
        <>
          <span className="hud__label hud__label--tl">
            <span className="live-dot" /> {HUD.topLeft}
          </span>
          <span className="hud__label hud__label--tr">{HUD.topRight}</span>
          <span className="hud__label hud__label--bl">
            {HUD.clockLabel} <LiveClock />
          </span>
          <span className="hud__label hud__label--br">{HUD.bottomRight}</span>
        </>
      )}
    </div>
  );
}
