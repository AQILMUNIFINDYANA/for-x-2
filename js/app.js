(() => {
  const config = window.SITE_CONFIG || {};

  const homeEl = document.getElementById("home");
  const mainEl = document.getElementById("main");
  const envEl = document.getElementById("envelope");
  const openBtn = document.getElementById("openBtn");
  const openHintEl = document.getElementById("openHint");
  const typedEl = document.getElementById("typed");
  const replayBtn = document.getElementById("replayBtn");
  const closeLetterBtns = document.querySelectorAll(".js-close-letter");
  const letterSubtitleEl = document.getElementById("letterSubtitle");

  const galleryEl = document.getElementById("gallery");

  const modalEl = document.getElementById("modal");
  const modalImgEl = document.getElementById("modalImg");
  const modalCaptionEl = document.getElementById("modalCaption");
  const closeModalBtn = document.getElementById("closeModal");
  const prevModalBtn = document.getElementById("prevModal");
  const nextModalBtn = document.getElementById("nextModal");

  const audioEl = document.getElementById("audio");
  const playBtn = document.getElementById("playBtn");
  const discEl = document.getElementById("disc");
  const songNameEl = document.getElementById("songName");
  const songInfoEl = document.getElementById("songInfo");
  const seekBar = document.getElementById("seekBar");
  const progressWrap = document.getElementById("progressWrap");
  const currentTimeEl = document.getElementById("currentTime");
  const totalTimeEl = document.getElementById("totalTime");

  const miniMusicBtn = document.getElementById("miniMusicBtn");
  const miniDiscEl = document.getElementById("miniDisc");
  const miniMusicLabel = document.getElementById("miniMusicLabel");

  let typingTimer = null;
  let openTimer = null;
  let letterOpened = false;
  let modalItems = [];
  let modalIndex = -1;

  // Sparkles background
  const sparklesEl = document.getElementById("sparkles");
  const symbols = ["♡", "✦", "✿", "♥"];
  for (let i = 0; i < 18; i++) {
    const span = document.createElement("span");
    span.className = "float";
    span.textContent = symbols[i % symbols.length];
    span.style.left = `${Math.random() * 100}%`;
    span.style.animationDuration = `${12 + Math.random() * 16}s`;
    span.style.animationDelay = `${-Math.random() * 25}s`;
    span.style.fontSize = `${12 + Math.random() * 18}px`;
    sparklesEl.append(span);
  }

  // Letter typing animation
  if (config.letterSubtitle && letterSubtitleEl) {
    letterSubtitleEl.textContent = config.letterSubtitle;
  }

  function typeMessage() {
    clearInterval(typingTimer);
    const message = config.letterMessage || "";
    typedEl.textContent = "";
    typedEl.classList.add("cursor");

    let index = 0;
    typingTimer = setInterval(() => {
      typedEl.textContent = message.slice(0, index++);
      if (index > message.length) {
        clearInterval(typingTimer);
        typedEl.classList.remove("cursor");
      }
    }, 12);
  }

  async function tryAutoPlayAudio() {
    if (!audioEl.src) return;
    if (!audioEl.paused) return;
    try {
      await audioEl.play();
      updatePlayUI(true);
    } catch {
      // Browser blocked autoplay or audio not ready yet; user can press Play manually.
    }
  }

  function openLetter() {
    if (letterOpened) return;
    letterOpened = true;
    clearTimeout(openTimer);

    envEl.classList.add("open");
    envEl.setAttribute("aria-label", "Tutup surat");
    openBtn.textContent = "Tutup surat ✉";
    if (openHintEl) openHintEl.textContent = "sentuh amplopnya untuk menutup surat";
    tryAutoPlayAudio();

    openTimer = setTimeout(() => {
      mainEl.classList.remove("hidden");
      if (audioEl.src) {
        miniMusicBtn.classList.remove("hidden");
      }
      mainEl.scrollIntoView({ behavior: "smooth" });
      typeMessage();
    }, 450);
  }

  function closeLetter() {
    if (!letterOpened) return;
    letterOpened = false;
    clearTimeout(openTimer);
    clearInterval(typingTimer);

    envEl.classList.remove("open");
    envEl.setAttribute("aria-label", "Buka surat");
    openBtn.textContent = "Buka surat ✉";
    if (openHintEl) openHintEl.textContent = "sentuh amplopnya untuk membuka surat";

    mainEl.classList.add("hidden");
    miniMusicBtn.classList.add("hidden");

    if (!audioEl.paused) {
      audioEl.pause();
    }
    audioEl.currentTime = 0;

    if (homeEl) {
      homeEl.scrollIntoView({ behavior: "smooth" });
    }
  }

  function toggleLetter() {
    if (letterOpened) {
      closeLetter();
    } else {
      openLetter();
    }
  }

  openBtn.addEventListener("click", toggleLetter);
  envEl.addEventListener("click", toggleLetter);
  envEl.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      toggleLetter();
    }
  });
  closeLetterBtns.forEach((btn) => btn.addEventListener("click", closeLetter));
  replayBtn.addEventListener("click", typeMessage);

  // Gallery rendering & lightbox
  function openModal(index) {
    if (index < 0 || index >= modalItems.length) return;
    modalIndex = index;
    const item = modalItems[modalIndex];
    modalImgEl.src = item.src;
    modalImgEl.alt = item.caption || "Foto kenangan X-2";
    modalCaptionEl.textContent = item.caption || "";

    const hasMultiple = modalItems.length > 1;
    prevModalBtn.classList.toggle("hidden", !hasMultiple);
    nextModalBtn.classList.toggle("hidden", !hasMultiple);
    modalEl.classList.remove("hidden");
  }

  function closeModal() {
    modalEl.classList.add("hidden");
  }

  function stepModal(delta) {
    if (!modalItems.length) return;
    const nextIndex = (modalIndex + delta + modalItems.length) % modalItems.length;
    openModal(nextIndex);
  }

  function createPhotoCard({ src, caption, rot, editable = false }) {
    const card = document.createElement("div");
    card.className = "polaroid";
    card.style.setProperty("--rot", rot || `${(Math.random() * 6 - 3).toFixed(1)}deg`);

    const photoWrap = document.createElement("div");
    photoWrap.className = "photo";
    const img = document.createElement("img");
    img.src = src;
    img.alt = caption || "Foto kenangan X-2";
    img.loading = "lazy";
    photoWrap.append(img);

    const cap = document.createElement("div");
    cap.className = "caption";
    cap.textContent = caption || "Kenangan X-2";
    if (editable) {
      cap.contentEditable = "true";
    }

    const itemIndex = modalItems.push({ src, caption: cap.textContent }) - 1;
    if (editable) {
      cap.addEventListener("input", () => {
        modalItems[itemIndex].caption = cap.textContent;
      });
    }

    card.append(photoWrap, cap);
    card.addEventListener("click", (event) => {
      if (event.target === cap && editable) return;
      openModal(itemIndex);
    });

    galleryEl.append(card);
  }

  function renderInitialGallery() {
    const photos = Array.isArray(config.photos) ? config.photos : [];
    if (photos.length > 0) {
      photos.forEach((item, idx) => {
        const defaultRot = idx % 2 === 0 ? "-2deg" : "2deg";
        createPhotoCard({
          src: item.src,
          caption: item.caption,
          rot: item.rot || defaultRot
        });
      });
      return;
    }

    // Fallback placeholders when no photos are configured yet
    const placeholders = [
      { icon: "♡", caption: "Momen yang sederhana", rot: "-3deg" },
      { icon: "✿", caption: "Tawa yang dirindukan", rot: "2deg" },
      { icon: "☼", caption: "Cerita kita", rot: "-1deg" }
    ];
    placeholders.forEach(({ icon, caption, rot }) => {
      const card = document.createElement("div");
      card.className = "polaroid";
      card.style.setProperty("--rot", rot);
      card.innerHTML = `<div class="photo">${icon}</div><div class="caption">${caption}</div>`;
      galleryEl.append(card);
    });
  }

  renderInitialGallery();

  closeModalBtn.addEventListener("click", closeModal);
  prevModalBtn.addEventListener("click", () => stepModal(-1));
  nextModalBtn.addEventListener("click", () => stepModal(1));
  modalEl.addEventListener("click", (event) => {
    if (event.target === modalEl) closeModal();
  });
  document.addEventListener("keydown", (event) => {
    if (modalEl.classList.contains("hidden")) return;
    if (event.key === "Escape") closeModal();
    if (event.key === "ArrowLeft") stepModal(-1);
    if (event.key === "ArrowRight") stepModal(1);
  });

  // Music player
  function formatTime(seconds) {
    if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  }

  function updatePlayUI(isPlaying) {
    playBtn.textContent = isPlaying ? "Ⅱ Pause" : "▶ Play";
    discEl.classList.toggle("playing", isPlaying);
    miniDiscEl.classList.toggle("playing", isPlaying);
    miniMusicLabel.textContent = isPlaying ? "Jeda Lagu" : "Putar Lagu";
  }

  function setAudioSource(src, title, info) {
    if (!src) return;
    audioEl.src = src;
    songNameEl.textContent = title || "Lagu pilihan kita";
    songInfoEl.textContent = info || "Siap diputar";
    if (progressWrap) progressWrap.classList.remove("hidden");
    updatePlayUI(false);
    if (letterOpened) {
      miniMusicBtn.classList.remove("hidden");
    }
  }

  if (config.audio && config.audio.src) {
    setAudioSource(config.audio.src, config.audio.title, config.audio.artist);
  } else {
    if (progressWrap) progressWrap.classList.add("hidden");
    if (config.audio?.title) songNameEl.textContent = config.audio.title;
    if (config.audio?.artist) songInfoEl.textContent = config.audio.artist;
  }

  async function togglePlay() {
    if (!audioEl.src) {
      songInfoEl.textContent = "Pilih file lagu terlebih dahulu";
      return;
    }

    if (audioEl.paused) {
      try {
        await audioEl.play();
        updatePlayUI(true);
      } catch {
        songInfoEl.textContent = "Browser tidak dapat memutar file ini";
      }
    } else {
      audioEl.pause();
      updatePlayUI(false);
    }
  }

  playBtn.addEventListener("click", togglePlay);
  miniMusicBtn.addEventListener("click", togglePlay);

  audioEl.addEventListener("loadedmetadata", () => {
    totalTimeEl.textContent = formatTime(audioEl.duration);
  });

  audioEl.addEventListener("timeupdate", () => {
    currentTimeEl.textContent = formatTime(audioEl.currentTime);
    if (audioEl.duration) {
      seekBar.value = String((audioEl.currentTime / audioEl.duration) * 100);
    }
  });

  seekBar.addEventListener("input", () => {
    if (!audioEl.duration) return;
    audioEl.currentTime = (Number(seekBar.value) / 100) * audioEl.duration;
  });

  audioEl.addEventListener("play", () => updatePlayUI(true));
  audioEl.addEventListener("pause", () => updatePlayUI(false));
  audioEl.addEventListener("ended", () => updatePlayUI(false));
})();
