(()=>{
    const heroImages = [...document.querySelectorAll(".landing-hero-image")];
    const heroMessage = document.querySelector("[data-hero-message]");
    const heroSlides = [
      { image: "/assets/images/hero-landing.webp", alt: "Two smiling people reflected in a car’s rearview mirror", message: "New smiles<br>start with NU" },
      { image: "/assets/images/hero2.webp", alt: "Four friends sharing a happy moment through a car window", message: "Every journey<br>brings us closer" },
      { image: "/assets/images/hero3.webp", alt: "A dog enjoying the breeze from a red car on a tree-lined road", message: "Bring everyone<br>along for the ride" },
    ];
    heroSlides.slice(2).forEach(slide => { const preload = new Image(); preload.src = slide.image; });
    const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
    let activeHeroSlide = 0;
    let activeHeroImage = 0;
    window.setInterval(() => {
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
      requestAnimationFrame(() => {
        incomingImage.classList.add("is-active");
        outgoingImage.classList.remove("is-active");
        window.setTimeout(() => {
          heroMessage.innerHTML = slide.message;
          heroMessage.style.opacity = "1";
        }, 250);
      });
    }, 3000);
    const testimonialTrack = document.querySelector(".testimonial-track");
    const mobileTestimonials = window.matchMedia("(max-width: 767px)");
    let browsingStories = false;
    for (const event of ["pointerdown", "touchstart", "wheel", "focusin"]) {
      testimonialTrack?.addEventListener(event, () => { browsingStories = true; }, { once: true, passive: true });
    }
    window.setInterval(() => {
      if (!testimonialTrack || !mobileTestimonials.matches || browsingStories || document.hidden || reducedMotion.matches) return;
      const cards = testimonialTrack.children;
      if (cards.length < 2) return;
      const step = cards[1].offsetLeft - cards[0].offsetLeft;
      const next = (Math.round(testimonialTrack.scrollLeft / step) + 1) % cards.length;
      testimonialTrack.scrollTo({ left: next * step, behavior: "smooth" });
    }, 3500);
    const bodyStyleOptions = document.querySelectorAll(".body-style-option");
    if (bodyStyleOptions.length) {
      bodyStyleOptions[0].setAttribute("aria-pressed", "true");
      document.querySelector("#body-style-cta").textContent = `Explore ${bodyStyleOptions[0].querySelector(".font-label").textContent}`;
    }
    bodyStyleOptions.forEach(option => {
      option.addEventListener("click", () => {
        const isSelected = option.getAttribute("aria-pressed") !== "true";
        document.querySelector("#body-style-cta").href = isSelected ? "/used-cars?bodyType="+option.dataset.bodyStyle : "/used-cars";
        document.querySelectorAll(".body-style-option").forEach(item => item.setAttribute("aria-pressed", String(item === option && isSelected)));
        document.querySelector("#body-style-cta").textContent = isSelected ? `Explore ${option.querySelector(".font-label").textContent}` : "Explore cars";
      });
    });
})();
