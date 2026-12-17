const fallbackImage = '/assets/images/image-unavailable.webp';

export function imageSource(src?: string | null) {
  return src?.trim() || fallbackImage;
}

export function installImageFallback() {
  function replaceImage(image: HTMLImageElement) {
    if (image.getAttribute('src') === fallbackImage && !image.hasAttribute('srcset')) return;
    image.removeAttribute('srcset');
    image.src = fallbackImage;
  }

  function handleError(event: Event) {
    if (event.target instanceof HTMLImageElement) replaceImage(event.target);
  }

  document.addEventListener('error', handleError, true);
  // Server-rendered images can finish loading before React mounts.
  for (const image of Array.from(document.images)) {
    if (image.complete && image.naturalWidth === 0) replaceImage(image);
  }
  return () => document.removeEventListener('error', handleError, true);
}
