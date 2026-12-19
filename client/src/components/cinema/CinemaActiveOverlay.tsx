import React from 'react';
import { CinemaGallery } from './gallery/CinemaGallery';
import { RoomSource } from './types';

interface Props {
  source: RoomSource;
  showGallery: boolean;
  setShowGallery: (show: boolean) => void;
  onClearSource?: () => void;
  onSelectSource?: (src: RoomSource) => void;
  onOpenSources: () => void;
}

export const CinemaActiveOverlay: React.FC<Props> = ({
  source: _source, showGallery, setShowGallery, onClearSource, onSelectSource, onOpenSources,
}) => (
  <>
    <button
      type="button"
      className="cinema-popcorn-fab"
      onClick={(e) => { e.stopPropagation(); setShowGallery(true); }}
      title="Cartelera de películas"
      aria-label="Cartelera"
    >
      🍿
    </button>

    {showGallery && (
      <div className="cinema-gallery-overlay" role="dialog" aria-modal="true" onClick={() => setShowGallery(false)}>
        <div className="cinema-gallery-dialog" role="document" onClick={(e) => e.stopPropagation()}>
          <div className="cinema-gallery-header">
            <span className="cinema-gallery-header-title">🍿 Cartelera de Películas</span>
            <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
              {onClearSource && (
                <button
                  type="button"
                  className="cinema-gallery-close-btn"
                  style={{ background: 'rgba(232, 69, 91, 0.25)', color: '#ffb3c0' }}
                  onClick={() => { setShowGallery(false); onClearSource(); }}
                  title="Quitar película actual"
                >
                  ⏹ Cerrar película
                </button>
              )}
              <button type="button" className="cinema-gallery-close-btn" onClick={() => setShowGallery(false)}>
                ✕ Volver a la película
              </button>
            </div>
          </div>
          <div className="cinema-gallery-scroll">
            <CinemaGallery
              onSelectSource={(s) => { setShowGallery(false); onSelectSource?.(s); }}
              onOpenSources={() => { setShowGallery(false); onOpenSources(); }}
            />
          </div>
        </div>
      </div>
    )}
  </>
);
