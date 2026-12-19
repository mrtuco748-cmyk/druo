import React from 'react';
import { ActivityId } from '../CuteHub';
import {
  IconBrush, IconCinema, IconCoffee, IconGamepad,
  IconHome, IconMicOff, IconMicOn, IconSliders, IconWheel,
} from '../KawaiiIcons';
import { ReactionBar } from '../reactions/ReactionBar';
import { ReactionControls } from '../reactions/types';

interface Props {
  activeActivity: ActivityId;
  wsOnline: boolean;
  hasOtherPeer: boolean;
  micOn: boolean;
  showMenu: boolean;
  reactions: ReactionControls;
  compactReactions?: boolean;
  onSelectActivity: (act: ActivityId) => void;
  onToggleMic: () => void;
  onToggleMenu: () => void;
}

const TABS: { id: ActivityId; render: () => React.ReactNode }[] = [
  { id: 'hub', render: () => <IconHome size={19} /> },
  { id: 'cinema', render: () => <IconCinema size={19} /> },
  { id: 'draw', render: () => <IconBrush size={19} /> },
  { id: 'games', render: () => <IconGamepad size={19} /> },
  { id: 'wheel', render: () => <IconWheel size={19} /> },
  { id: 'relax', render: () => <IconCoffee size={19} /> },
];

export const TopBar: React.FC<Props> = ({
  activeActivity, wsOnline, hasOtherPeer, micOn, showMenu,
  reactions, compactReactions = false, onSelectActivity, onToggleMic, onToggleMenu,
}) => (
  <header className="theater-topbar kawaii-topbar">
    <div className="brand-cluster">
      <div className="topbar-activity-tabs kawaii-nav-pills">
        {TABS.map((tab) => (
          <button
            key={tab.id} type="button"
            className={`topbar-act-btn ${activeActivity === tab.id ? 'active' : ''}`}
            onClick={() => onSelectActivity(tab.id)} aria-label={tab.id}
          >
            {tab.render()}
          </button>
        ))}
      </div>
      <span className={`kawaii-status-dot ${wsOnline ? (hasOtherPeer ? 'both' : 'wait') : 'off'}`} />
    </div>

    <div className="action-cluster">
      <ReactionBar controls={reactions} compact={compactReactions} />
      <button type="button" className={`top-btn quick-mic-btn ${micOn ? '' : 'is-off'}`} onClick={onToggleMic} aria-label="Microphone">
        {micOn ? <IconMicOn size={19} /> : <IconMicOff size={19} />}
      </button>
      <button type="button" className={`top-btn menu-toggle-btn ${showMenu ? 'accent' : ''}`} onClick={onToggleMenu} aria-label="Menu">
        <IconSliders size={19} />
      </button>
    </div>
  </header>
);
