document.addEventListener("DOMContentLoaded", () => {
  const sliders = document.querySelectorAll(".slider-wrapper");

  sliders.forEach((wrapper) => {
    const track = wrapper.querySelector(".slider-track");
    const slides = track ? track.querySelectorAll("img") : [];
    const prevBtn = wrapper.querySelector(".slider-btn.prev");
    const nextBtn = wrapper.querySelector(".slider-btn.next");

    if (!track || slides.length === 0) return;

    let currentIndex = 0;
    const totalSlides = slides.length;

    // Buat container dots otomatis di bawah slider
    const dotsContainer = document.createElement("div");
    dotsContainer.className = "slider-dots";

    const dots = [];
    for (let i = 0; i < totalSlides; i++) {
      const dot = document.createElement("button");
      dot.className = `slider-dot ${i === 0 ? "active" : ""}`;
      dot.setAttribute("aria-label", `Slide ${i + 1}`);
      dot.addEventListener("click", () => goToSlide(i));
      dotsContainer.appendChild(dot);
      dots.push(dot);
    }

    // Sisipkan dots tepat setelah .slider-wrapper
    wrapper.insertAdjacentElement("afterend", dotsContainer);

    function updateSlider() {
      track.style.transform = `translateX(-${currentIndex * 100}%)`;
      dots.forEach((dot, idx) => {
        dot.classList.toggle("active", idx === currentIndex);
      });
    }

    function goToSlide(index) {
      currentIndex = (index + totalSlides) % totalSlides;
      updateSlider();
    }

    if (prevBtn) {
      prevBtn.addEventListener("click", () => goToSlide(currentIndex - 1));
    }

    if (nextBtn) {
      nextBtn.addEventListener("click", () => goToSlide(currentIndex + 1));
    }

    // Dukungan swipe (geser jari) untuk pengguna HP
    let startX = 0;
    let endX = 0;

    track.addEventListener("touchstart", (e) => {
      startX = e.touches[0].clientX;
    }, { passive: true });

    track.addEventListener("touchend", (e) => {
      endX = e.changedTouches[0].clientX;
      const diff = startX - endX;
      if (Math.abs(diff) > 40) {
        if (diff > 0) goToSlide(currentIndex + 1); // Geser kiri -> Next
        else goToSlide(currentIndex - 1);          // Geser kanan -> Prev
      }
    }, { passive: true });
  });
});