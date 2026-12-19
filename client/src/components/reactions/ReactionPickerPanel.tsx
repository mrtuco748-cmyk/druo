import React, { useState } from 'react';
import { IconClose, IconPlus } from '../KawaiiIcons';
import { MAX_REACTION_BAR, MIN_REACTION_BAR, REACTION_PRESETS, ReactionControls } from './types';

interface Props {
  controls: ReactionControls;
  compact?: boolean;
  className?: string;
  onClose: () => void;
}

export const ReactionPickerPanel: React.FC<Props> = ({ controls, compact = false, className = '', onClose }) => {
  const { bar, armedEmoji, armEmoji, toggleInBar, addToBar } = controls;
  const [customInput, setCustomInput] = useState('');
  const full = bar.length >= MAX_REACTION_BAR;
  const onlyOne = bar.length <= MIN_REACTION_BAR;

  const submitCustom = (e: React.FormEvent) => {
    e.preventDefault();
    if (addToBar(customInput)) setCustomInput('');
  };

  return (
    <div className={`reaction-picker-panel ${className}`.trim()} role="dialog" aria-label={compact ? 'Reacciones' : 'Personalizar reacciones'}>
      <div className="reaction-picker-head">
        <span className="reaction-picker-title">{compact ? 'Reacciones' : 'Personalizar reacciones'}</span>
        <button type="button" className="kawaii-opt-close" onClick={onClose} aria-label="Cerrar"><IconClose size={14} /></button>
      </div>
      {compact && (
        <>
          <p className="reaction-picker-help">Tocá una para activarla y después tocá donde quieras soltarla.</p>
          <div className="reaction-quick-row">
            {bar.map((em) => (
              <button
                key={em} type="button"
                className={`reaction-quick-btn ${armedEmoji === em ? 'active' : ''}`}
                onClick={() => { armEmoji(em); onClose(); }} aria-pressed={armedEmoji === em}
              >{em}</button>
            ))}
          </div>
        </>
      )}
      <p className="reaction-picker-help">
        {compact
          ? `Elegí hasta ${MAX_REACTION_BAR} para tu barra (${bar.length}/${MAX_REACTION_BAR}).`
          : `Tocá para sumar o quitar de tu barra (${bar.length}/${MAX_REACTION_BAR}).`}
      </p>
      <div className="reaction-picker-grid">
        {REACTION_PRESETS.map((em) => {
          const active = bar.includes(em);
          const disabled = (!active && full) || (active && onlyOne);
          return (
            <button
              key={em} type="button"
              className={`reaction-picker-cell ${active ? 'active' : ''}`}
              disabled={disabled} onClick={() => toggleInBar(em)}
              aria-pressed={active} title={active ? 'Quitar de la barra' : 'Agregar a la barra'}
            >{em}</button>
          );
        })}
      </div>
      <form className="reaction-custom-form" onSubmit={submitCustom}>
        <input
          type="text" value={customInput} maxLength={12} placeholder="Otro emoji…"
          aria-label="Agregar otro emoji" onChange={(e) => setCustomInput(e.target.value)}
        />
        <button type="submit" className="reaction-custom-add" disabled={!customInput.trim() || full} aria-label="Agregar emoji">
          <IconPlus size={16} />
        </button>
      </form>
    </div>
  );
};
