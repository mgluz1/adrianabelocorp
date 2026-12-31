import { useRef, useState } from 'react';
import { WHATSAPP_URL, videos } from '../content';

type VideoItem = (typeof videos)[number];

// Players inline: o vídeo só carrega quando a pessoa aciona a reprodução.
// Ao começar um vídeo, os demais da seção são pausados.
export function VideoCard({ video }: { video: VideoItem }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [started, setStarted] = useState(false);
  const [failed, setFailed] = useState(false);

  const pauseOthers = () => {
    document.querySelectorAll<HTMLVideoElement>('video[data-video-group]').forEach((el) => {
      if (el !== videoRef.current && !el.paused) el.pause();
    });
  };

  const handlePlay = () => {
    setStarted(true);
    videoRef.current?.play().catch(() => {
      // Falhas de carregamento chegam pelo evento onError; abortos ao pausar são esperados.
    });
  };

  return (
    <figure className="video-card">
      <div className="video-frame">
        {failed ? (
          <div className="video-error" role="alert">
            <p>Não foi possível carregar este vídeo.</p>
            <a href={WHATSAPP_URL} target="_blank" rel="noreferrer">
              Fale com a Adriana pelo WhatsApp
            </a>
          </div>
        ) : (
          <>
            <video
              ref={videoRef}
              data-video-group
              src={video.src}
              poster={video.poster}
              preload="none"
              playsInline
              controls={started}
              aria-label={video.titulo}
              onPlay={pauseOthers}
              onEnded={() => setStarted(false)}
              onError={() => setFailed(true)}
            />
            {!started && (
              <button
                type="button"
                className="video-play"
                onClick={handlePlay}
                aria-label={`Reproduzir vídeo: ${video.titulo}`}
              >
                <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                  <path fill="currentColor" d="M8 5v14l11-7z" />
                </svg>
              </button>
            )}
          </>
        )}
      </div>
      <figcaption>
        <strong>{video.titulo}</strong>
        <span>{video.legenda}</span>
      </figcaption>
    </figure>
  );
}
