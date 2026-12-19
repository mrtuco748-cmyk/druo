import React from 'react';
import { ActivityId, HUB_CARDS } from './hub/hubCards';
import { HubReactionBar } from './reactions/ReactionBar';
import { ReactionControls } from './reactions/types';

export type { ActivityId };

interface Props {
  myName: string;
  peerName?: string;
  hasMovieLoaded: boolean;
  movieTitle?: string;
  onSelectActivity: (act: ActivityId) => void;
  reactions: ReactionControls;
}

export const CuteHub: React.FC<Props> = ({ hasMovieLoaded, onSelectActivity, reactions }) => {
  return (
    <main className="cinema-stage cute-hub-stage">
      <div className="screen-bezel cute-hub-bezel kawaii-pastel-hub">
        <div className="kawaii-hub-inner">
          <HubReactionBar controls={reactions} />

          <div className="kawaii-cards-grid">
            {HUB_CARDS.map((c) => (
              <button
                key={c.id}
                type="button"
                className="kawaii-hub-card"
                style={{ background: c.pastelBg, borderColor: c.pastelBorder, color: c.iconColor }}
                onClick={() => onSelectActivity(c.id)}
                aria-label={c.id}
              >
                <div className="kawaii-card-icon-wrap">{c.renderIcon()}</div>
                {c.id === 'cinema' && hasMovieLoaded && <span className="kawaii-active-dot" />}
              </button>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
};
