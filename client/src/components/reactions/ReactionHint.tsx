import React from 'react';

interface Props {
  emoji: string;
  onCancel: () => void;
}

export const ReactionHint: React.FC<Props> = ({ emoji, onCancel }) => (
  <div className="reaction-hint" role="status" aria-live="polite">
    <span className="reaction-hint-emoji" aria-hidden>{emoji}</span>
    <span className="reaction-hint-text">
      Tocá donde quieras soltar <strong>{emoji}</strong>
    </span>
    <button type="button" className="reaction-hint-cancel" onClick={onCancel}>
      Cancelar <kbd>Esc</kbd>
    </button>
  </div>
);
