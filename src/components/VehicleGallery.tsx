import {useRef, useState, type SyntheticEvent} from 'react';

type Photo = {src: string; caption: string};

function fallback(event: SyntheticEvent<HTMLImageElement>) {
  event.currentTarget.style.visibility = 'hidden';
}

export function VehicleGallery({photos, title, assured}: {photos: Photo[]; title: string; assured?: boolean}) {
  const [index, setIndex] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null);
  const photo = photos[index];
  const multiple = photos.length > 1;
  const counter = (index + 1) + ' / ' + photos.length;
  function open(at: number) {
    setIndex(at);
    dialog.current?.showModal();
  }
  function move(step: number) {
    setIndex(current => (current + step + photos.length) % photos.length);
  }
  function arrow(step: number) {
    return <button type="button" className={step < 0 ? 'prev' : 'next'} aria-label={step < 0 ? 'Previous photo' : 'Next photo'} onClick={() => move(step)}>{step < 0 ? '‹' : '›'}</button>;
  }
  if (!photo) return <section className="gallery panel" aria-label="No vehicle photos available"/>;
  return <section className="gallery panel" aria-label="Vehicle photos">
    <div className="hero-photo">
      <button type="button" className="open-photo" aria-label={'Enlarge photo: ' + photo.caption} aria-haspopup="dialog" onClick={() => open(index)}>
        <img key={photo.src} src={photo.src} alt={title + ' · ' + photo.caption} onError={fallback}/>
      </button>
      {assured && <b className="assured">✓ Nippon Assured</b>}
      {multiple && <>{arrow(-1)}{arrow(1)}</>}
      <div className="captions"><span>{photo.caption}</span><span>{counter}</span></div>
    </div>
    {multiple && <div className="thumbs">{photos.map((p, i) =>
      <button type="button" key={i} aria-haspopup="dialog" aria-label={'Enlarge photo ' + (i + 1) + ': ' + p.caption} aria-pressed={i === index} onClick={() => open(i)}>
        <img src={p.src} alt="" onError={fallback}/>
      </button>
    )}</div>}
    <dialog className="photo-viewer" ref={dialog} aria-label={title + ' photo gallery'} onKeyDown={event => {
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        event.preventDefault();
        move(event.key === 'ArrowLeft' ? -1 : 1);
      }
    }}>
      <button type="button" className="close-viewer" aria-label="Close gallery" onClick={() => dialog.current?.close()}>×</button>
      <img className="enlarged-photo" key={photo.src} src={photo.src} alt={title + ' · ' + photo.caption} onError={fallback}/>
      <div className="viewer-controls">
        {multiple && arrow(-1)}
        <p aria-live="polite">{photo.caption} <small>{counter}</small></p>
        {multiple && arrow(1)}
      </div>
    </dialog>
  </section>;
}
