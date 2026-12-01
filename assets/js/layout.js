document.addEventListener("DOMContentLoaded", () => {
  // Deteksi nama file halaman saat ini (default ke index.html jika di root)
  const currentPath = window.location.pathname.split("/").pop() || "index.html";

  const navItems = [
    { name: "Laman Utama", href: "index.html" },
    { name: "CP", href: "cp.html" },
    { name: "TP", href: "tp.html" },
    { name: "Iklan", href: "iklan.html" },
    { name: "Slogan", href: "slogan.html" },
    { name: "Poster", href: "poster.html" },
    { name: "Tentang BISPOS", href: "tentang.html" },
  ];

  // Generate list menu dengan status .active otomatis
  const navLinksHTML = navItems
    .map((item) => {
      const isActive = currentPath === item.href ? "active" : "";
      return `<li><a href="${item.href}" class="${isActive}">${item.name}</a></li>`;
    })
    .join("");

  // 1. Template Navbar
  const navbarHTML = `
    <header class="navbar">
      <div class="navbar-container">
        <a href="index.html" class="brand">
          <img src="assets/media/LOGO-scaled.webp" alt="Logo BISPOS">
          <div class="brand-text">
            <h1>BISPOS</h1>
            <p>Belajar Iklan Slogan Poster</p>
          </div>
        </a>

        <button class="menu-toggle" id="menuToggle" aria-label="Buka Menu">
          <span></span>
          <span></span>
          <span></span>
        </button>

        <ul class="nav-links" id="navLinks">
          ${navLinksHTML}
        </ul>
      </div>
    </header>
  `;

  // 2. Template Running Text (Marquee)
  const marqueeContent = `
    <span class="marquee-item">
      <img src="assets/media/LOGO-300x300.webp" alt=""> BISPOS
    </span>
    <span class="marquee-item">✦</span>
    <span class="marquee-item">Belajar Iklan Slogan Poster</span>
    <span class="marquee-item">✦</span>
  `;

  const marqueeHTML = `
    <div class="marquee-bar" aria-label="Running Text BISPOS">
      <div class="marquee-track">
        ${marqueeContent.repeat(6)}
      </div>
    </div>
  `;

  // Suntikkan Navbar di paling atas <body> dan Marquee di paling bawah <body>
  document.body.insertAdjacentHTML("afterbegin", navbarHTML);
  document.body.insertAdjacentHTML("beforeend", marqueeHTML);

  // Event Listener untuk tombol Hamburger di tampilan Mobile
  const menuToggle = document.getElementById("menuToggle");
  const navLinks = document.getElementById("navLinks");

  if (menuToggle && navLinks) {
    menuToggle.addEventListener("click", () => {
      navLinks.classList.toggle("open");
    });
  }
});