import React, { useEffect, useState } from 'react';
import { IconSliders } from '../KawaiiIcons';
import { ReactionPickerPanel } from './ReactionPickerPanel';
import { ReactionControls } from './types';

export { HubReactionBar } from './HubReactionBar';

interface Props {
  controls: ReactionControls;
  /** En móvil el topbar no tiene lugar: se colapsa a un botón que abre el selector. */
  compact?: boolean;
}

export const ReactionBar: React.FC<Props> = ({ controls, compact = false }) => {
  const { bar, armedEmoji, armEmoji, disarm } = controls;
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);

  if (compact) {
    const visibleEmoji = armedEmoji || bar[0] || '♥';
    return (
      <div className="reaction-bar reaction-bar-compact" data-reaction-ignore>
        <button
          type="button" className={`react-btn reaction-compact-btn ${armedEmoji ? 'armed' : ''}`}
          onClick={() => setOpen((v) => !v)}
          aria-label={armedEmoji ? `Reacción activa: ${armedEmoji}` : 'Elegir reacción'} aria-expanded={open}
        >
          <span className="reaction-compact-emoji">{visibleEmoji}</span>
          {armedEmoji && <span className="reaction-compact-ping" aria-hidden />}
        </button>
        {open && <ReactionPickerPanel controls={controls} compact className="is-compact" onClose={() => setOpen(false)} />}
      </div>
    );
  }

  return (
    <div className="reaction-bar reaction-bar-inline react-bar kawaii-react-bar" data-reaction-ignore>
      {bar.map((em) => (
        <button
          key={em} type="button"
          className={`react-btn reaction-emoji-btn ${armedEmoji === em ? 'armed' : ''}`}
          onClick={() => armEmoji(em)} aria-pressed={armedEmoji === em}
          aria-label={armedEmoji === em ? `Cancelar reacción ${em}` : `Elegir reacción ${em}`}
          title={armedEmoji === em ? 'Cancelar (Esc)' : 'Elegí dónde soltar este emoji'}
        >
          <span className="reaction-emoji-glyph">{em}</span>
        </button>
      ))}
      <button
        type="button" className={`react-btn reaction-edit-btn ${open ? 'active' : ''}`}
        onClick={() => { disarm(); setOpen((v) => !v); }}
        aria-label="Personalizar reacciones" aria-expanded={open} title="Personalizar reacciones"
      >
        <IconSliders size={15} />
      </button>
      {open && <ReactionPickerPanel controls={controls} onClose={() => setOpen(false)} />}
    </div>
  );
};
