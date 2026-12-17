export function startLandingSlides() {
    const heroImages = Array.from(document.querySelectorAll<HTMLImageElement>(".landing-hero-image"));
    const heroMessage = document.querySelector<HTMLElement>("[data-hero-message]");
    if (!heroMessage || heroImages.length < 2) return;
    const heroSlides = [
      { image: "/assets/images/hero-landing.webp", alt: "Two smiling people reflected in a car’s rearview mirror", message: "New smiles<br>start with NU" },
      { image: "/assets/images/hero2.webp", alt: "Four friends sharing a happy moment through a car window", message: "Every journey<br>brings us closer" },
      { image: "/assets/images/hero3.webp", alt: "A dog enjoying the breeze from a red car on a tree-lined road", message: "Bring everyone<br>along for the ride" },
    ];
    heroSlides.slice(2).forEach(slide => { const preload = new Image(); preload.src = slide.image; });
    const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
    let activeHeroSlide = 0;
    let activeHeroImage = 0;
    let frame = 0;
    let messageTimer = 0;
    const heroTimer = window.setInterval(() => {
      if (document.hidden || reducedMotion.matches) return;
      activeHeroSlide = (activeHeroSlide + 1) % heroSlides.length;
      activeHeroImage = 1 - activeHeroImage;
      const slide = heroSlides[activeHeroSlide];
      const incomingImage = heroImages[activeHeroImage];
      const outgoingImage = heroImages[1 - activeHeroImage];
      incomingImage.classList.remove("is-active");
      incomingImage.src = slide.image;
      incomingImage.alt = slide.alt;
      heroMessage.style.opacity = "0";
      frame = requestAnimationFrame(() => {
        incomingImage.classList.add("is-active");
        outgoingImage.classList.remove("is-active");
        messageTimer = window.setTimeout(() => {
          heroMessage.innerHTML = slide.message;
          heroMessage.style.opacity = "1";
        }, 250);
      });
    }, 3000);
    const testimonialTrack = document.querySelector<HTMLElement>(".testimonial-track");
    const mobileTestimonials = window.matchMedia("(max-width: 767px)");
    let browsingStories = false;
    const stopAutoplay = () => { browsingStories = true; };
    for (const event of ["pointerdown", "touchstart", "wheel", "focusin"]) {
      testimonialTrack?.addEventListener(event, stopAutoplay, { once: true, passive: true });
    }
    const storyTimer = window.setInterval(() => {
      if (!testimonialTrack || !mobileTestimonials.matches || browsingStories || document.hidden || reducedMotion.matches) return;
      const cards = testimonialTrack.querySelectorAll<HTMLElement>(":scope > article");
      if (cards.length < 2) return;
      const step = cards[1].offsetLeft - cards[0].offsetLeft;
      const next = (Math.round(testimonialTrack.scrollLeft / step) + 1) % cards.length;
      testimonialTrack.scrollTo({ left: next * step, behavior: "smooth" });
    }, 3500);
    return () => {
      window.clearInterval(heroTimer);
      window.clearInterval(storyTimer);
      window.clearTimeout(messageTimer);
      window.cancelAnimationFrame(frame);
      for (const event of ["pointerdown", "touchstart", "wheel", "focusin"]) {
        testimonialTrack?.removeEventListener(event, stopAutoplay);
      }
    };
}
