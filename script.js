const header = document.querySelector("[data-header]");
const menu = document.querySelector("[data-menu]");
const menuButton = document.querySelector("[data-menu-button]");
const heroVideo = document.querySelector("[data-hero-video]");
const notesForm = document.querySelector(".notes-form");
const intro = document.querySelector("[data-intro]");
const frameFilm = document.querySelector("[data-frame-film]");
const frameCanvas = document.querySelector("[data-frame-canvas]");

const syncHeader = () => {
  header.classList.toggle("is-scrolled", window.scrollY > 20);
};

const closeMenu = () => {
  document.body.classList.remove("menu-open");
  menu.classList.remove("is-open");
  menu.setAttribute("aria-hidden", "true");
  menuButton.setAttribute("aria-expanded", "false");
};

menuButton.addEventListener("click", () => {
  const isOpen = menu.classList.toggle("is-open");
  document.body.classList.toggle("menu-open", isOpen);
  menu.setAttribute("aria-hidden", String(!isOpen));
  menuButton.setAttribute("aria-expanded", String(isOpen));
});

menu.addEventListener("click", (event) => {
  if (event.target === menu || event.target.matches("a")) {
    closeMenu();
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    closeMenu();
  }
});

if (heroVideo) {
  heroVideo.addEventListener("error", () => {
    heroVideo.style.display = "none";
  });
}

if (notesForm) {
  notesForm.addEventListener("submit", (event) => {
    event.preventDefault();
  });
}

const initFrameFilm = () => {
  if (!frameFilm || !frameCanvas) {
    return;
  }

  const frameCount = 134;
  const framePath = (index) => {
    const frameNumber = String(index + 1).padStart(3, "0");
    return `assets/ww-frames/ezgif-frame-${frameNumber}.jpg`;
  };
  const context = frameCanvas.getContext("2d");
  const images = Array.from({ length: frameCount }, (_, index) => {
    const image = new Image();
    image.decoding = "async";
    image.src = framePath(index);
    return image;
  });

  let currentFrame = -1;
  let ticking = false;

  const sizeCanvas = () => {
    const ratio = window.devicePixelRatio || 1;
    const width = Math.round(frameCanvas.clientWidth * ratio);
    const height = Math.round(frameCanvas.clientHeight * ratio);

    if (frameCanvas.width !== width || frameCanvas.height !== height) {
      frameCanvas.width = width;
      frameCanvas.height = height;
    }
  };

  const drawCover = (image) => {
    if (!image.complete || !image.naturalWidth) {
      return;
    }

    sizeCanvas();
    const canvasRatio = frameCanvas.width / frameCanvas.height;
    const imageRatio = image.naturalWidth / image.naturalHeight;
    let drawWidth = frameCanvas.width;
    let drawHeight = frameCanvas.height;
    let offsetX = 0;
    let offsetY = 0;

    if (imageRatio > canvasRatio) {
      drawHeight = frameCanvas.height;
      drawWidth = drawHeight * imageRatio;
      offsetX = (frameCanvas.width - drawWidth) / 2;
    } else {
      drawWidth = frameCanvas.width;
      drawHeight = drawWidth / imageRatio;
      offsetY = (frameCanvas.height - drawHeight) / 2;
    }

    context.clearRect(0, 0, frameCanvas.width, frameCanvas.height);
    context.drawImage(image, offsetX, offsetY, drawWidth, drawHeight);
  };

  const render = () => {
    const rect = frameFilm.getBoundingClientRect();
    const scrollable = frameFilm.offsetHeight - window.innerHeight;
    const progress = Math.min(Math.max(-rect.top / scrollable, 0), 1);
    const frameIndex = Math.min(frameCount - 1, Math.floor(progress * (frameCount - 1)));

    if (frameIndex !== currentFrame) {
      currentFrame = frameIndex;
      drawCover(images[frameIndex]);
    }

    ticking = false;
  };

  const requestRender = () => {
    if (!ticking) {
      window.requestAnimationFrame(render);
      ticking = true;
    }
  };

  images[0].addEventListener("load", () => drawCover(images[0]), { once: true });
  images.forEach((image) => image.addEventListener("load", requestRender, { once: true }));

  window.addEventListener("scroll", requestRender, { passive: true });
  window.addEventListener("resize", () => {
    currentFrame = -1;
    requestRender();
  });

  requestRender();
};

document.body.classList.add("intro-active");

window.addEventListener("load", () => {
  window.setTimeout(() => {
    header.classList.add("is-ready");
  }, 1450);

  window.setTimeout(() => {
    document.body.classList.remove("intro-active");
    intro?.remove();
  }, 2600);
});

initFrameFilm();
syncHeader();
window.addEventListener("scroll", syncHeader, { passive: true });
