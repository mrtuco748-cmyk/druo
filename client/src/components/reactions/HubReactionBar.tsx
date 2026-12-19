import React, { useEffect, useState } from 'react';
import { IconSliders } from '../KawaiiIcons';
import { ReactionPickerPanel } from './ReactionPickerPanel';
import { ReactionControls } from './types';

/** Variante para el hub: círculos grandes estilo kawaii, misma lógica de armado. */
export const HubReactionBar: React.FC<{ controls: ReactionControls }> = ({ controls }) => {
  const { bar, armedEmoji, armEmoji, disarm } = controls;
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);

  return (
    <div className="kawaii-hub-reacts reaction-bar reaction-bar-hub" data-reaction-ignore>
      {bar.map((em) => (
        <button
          key={em} type="button"
          className={`kawaii-react-circle reaction-hub-circle ${armedEmoji === em ? 'armed' : ''}`}
          onClick={() => armEmoji(em)} aria-pressed={armedEmoji === em}
          aria-label={armedEmoji === em ? `Cancelar reacción ${em}` : `Elegir reacción ${em}`}
          title={armedEmoji === em ? 'Cancelar (Esc)' : 'Elegí dónde soltar este emoji'}
        >
          <span className="reaction-emoji-glyph">{em}</span>
        </button>
      ))}
      <button
        type="button"
        className={`kawaii-react-circle reaction-hub-circle reaction-hub-edit ${open ? 'active' : ''}`}
        onClick={() => { disarm(); setOpen((v) => !v); }}
        aria-label="Personalizar reacciones" aria-expanded={open} title="Personalizar reacciones"
      >
        <IconSliders size={18} />
      </button>
      {open && <ReactionPickerPanel controls={controls} className="is-hub" onClose={() => setOpen(false)} />}
    </div>
  );
};
