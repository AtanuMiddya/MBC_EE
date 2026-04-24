const filterButtons = Array.from(document.querySelectorAll(".filter-button"));
const photoCards = Array.from(document.querySelectorAll(".photo-card"));
const lightbox = document.querySelector("#lightbox");
const lightboxImage = document.querySelector("#lightbox-image");
const lightboxTitle = document.querySelector("#lightbox-title");
const lightboxCaption = document.querySelector("#lightbox-caption");
const lightboxCount = document.querySelector("#lightbox-count");
const closeButton = document.querySelector(".lightbox-close");
const prevButton = document.querySelector(".lightbox-prev");
const nextButton = document.querySelector(".lightbox-next");
const backgroundMusic = document.querySelector("#background-music");
const musicToggle = document.querySelector("#music-toggle");
const musicLabel = document.querySelector("#music-label");

let activeFilter = "all";
let activeIndex = 0;
let musicWanted = true;

function getVisibleCards() {
  return photoCards.filter((card) => !card.hidden);
}

function setFilter(filter) {
  activeFilter = filter;

  filterButtons.forEach((button) => {
    const isActive = button.dataset.filter === filter;
    button.classList.toggle("active", isActive);
    button.setAttribute("aria-pressed", String(isActive));
  });

  photoCards.forEach((card) => {
    const categories = card.dataset.category.split(" ");
    card.hidden = filter !== "all" && !categories.includes(filter);
  });

  closeLightbox();
}

function readCard(card) {
  const image = card.querySelector("img");
  return {
    src: card.dataset.full,
    alt: image.alt,
    title: card.querySelector(".photo-meta strong").textContent,
    subtitle: card.querySelector(".photo-meta small").textContent,
    caption: card.querySelector(".photo-caption").textContent,
  };
}

function updateLightbox() {
  const visibleCards = getVisibleCards();
  const card = visibleCards[activeIndex];

  if (!card) {
    closeLightbox();
    return;
  }

  const photo = readCard(card);
  lightboxImage.src = photo.src;
  lightboxImage.alt = photo.alt;
  lightboxTitle.textContent = photo.title;
  lightboxCaption.textContent = `${photo.subtitle}. ${photo.caption}`;
  lightboxCount.textContent = `${activeIndex + 1} of ${visibleCards.length}`;
}

function openLightbox(card) {
  const visibleCards = getVisibleCards();
  activeIndex = visibleCards.indexOf(card);

  if (activeIndex < 0) {
    return;
  }

  updateLightbox();
  lightbox.hidden = false;
  document.body.classList.add("lightbox-open");
  closeButton.focus();
}

function closeLightbox() {
  if (!lightbox || lightbox.hidden) {
    return;
  }

  lightbox.hidden = true;
  lightboxImage.src = "";
  document.body.classList.remove("lightbox-open");
}

function moveLightbox(direction) {
  if (lightbox.hidden) {
    return;
  }

  const visibleCards = getVisibleCards();
  activeIndex = (activeIndex + direction + visibleCards.length) % visibleCards.length;
  updateLightbox();
}

function updateMusicButton() {
  if (!backgroundMusic || !musicToggle || !musicLabel) {
    return;
  }

  const isPlaying = !backgroundMusic.paused;
  musicToggle.classList.toggle("is-playing", isPlaying);
  musicToggle.setAttribute("aria-pressed", String(isPlaying));
  musicLabel.textContent = isPlaying ? "Music On" : "Play Music";
}

async function playMusic() {
  if (!backgroundMusic) {
    return;
  }

  try {
    backgroundMusic.volume = 0.42;
    await backgroundMusic.play();
  } catch (error) {
    musicWanted = true;
  } finally {
    updateMusicButton();
  }
}

function pauseMusic() {
  if (!backgroundMusic) {
    return;
  }

  backgroundMusic.pause();
  updateMusicButton();
}

filterButtons.forEach((button) => {
  button.addEventListener("click", () => setFilter(button.dataset.filter));
});

photoCards.forEach((card) => {
  card.addEventListener("click", () => openLightbox(card));
});

closeButton.addEventListener("click", closeLightbox);
prevButton.addEventListener("click", () => moveLightbox(-1));
nextButton.addEventListener("click", () => moveLightbox(1));

lightbox.addEventListener("click", (event) => {
  if (event.target === lightbox) {
    closeLightbox();
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    closeLightbox();
  }

  if (event.key === "ArrowLeft") {
    moveLightbox(-1);
  }

  if (event.key === "ArrowRight") {
    moveLightbox(1);
  }
});

if (musicToggle && backgroundMusic) {
  musicToggle.addEventListener("click", async () => {
    if (backgroundMusic.paused) {
      musicWanted = true;
      await playMusic();
      return;
    }

    musicWanted = false;
    pauseMusic();
  });

  backgroundMusic.addEventListener("play", updateMusicButton);
  backgroundMusic.addEventListener("pause", updateMusicButton);
  window.addEventListener("load", playMusic);

  ["pointerdown", "keydown", "touchstart"].forEach((eventName) => {
    document.addEventListener(
      eventName,
      (event) => {
        if (event.target.closest?.("#music-toggle")) {
          return;
        }

        if (musicWanted && backgroundMusic.paused) {
          playMusic();
        }
      },
      { once: true }
    );
  });

  updateMusicButton();
}

setFilter(activeFilter);
