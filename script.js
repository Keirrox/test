/**
 * Keirrox Portfolio — Vanilla JS
 * Handles:
 * 1. Dynamic copyright year
 * 2. Subtle viewport reveal animations
 * 3. Live MP4 video previews (IntersectionObserver autoplay/pause, mute/unmute, fallback)
 * 4. Expanded Custom HTML5 Video Player (preserves preview mute state)
 */

(() => {
  document.documentElement.classList.add("js-enabled");

  /* =========================================================
     1. DYNAMIC COPYRIGHT YEAR
     ========================================================= */
  const yearEl = document.getElementById("current-year");
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  /* =========================================================
     2. SUBTLE VIEWPORT REVEAL
     ========================================================= */
  const revealItems = document.querySelectorAll(".reveal");
  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  if (prefersReducedMotion || !("IntersectionObserver" in window)) {
    revealItems.forEach((el) => el.classList.add("is-visible"));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: "0px 0px -30px 0px" }
    );
    revealItems.forEach((el) => revealObserver.observe(el));
  }

  /* =========================================================
     3. LIVE VIDEO PREVIEWS (INTERSECTION OBSERVER)
     ========================================================= */
  const projectCards = document.querySelectorAll(".project-card");
  const modal = document.getElementById("video-modal");
  const visiblePreviews = new Set();

  function updatePreviewAudioUI(videoEl, audioBtn) {
    const isUnmuted = !videoEl.muted;
    audioBtn.classList.toggle("is-unmuted", isUnmuted);
    audioBtn.setAttribute("aria-pressed", String(isUnmuted));
    audioBtn.setAttribute(
      "aria-label",
      isUnmuted ? "Mute preview audio" : "Unmute preview audio"
    );
    audioBtn.title = isUnmuted ? "Mute preview" : "Unmute preview";
  }

  function attemptPreviewPlay(card) {
    if (!modal.hidden) return;
    const media = card.querySelector(".project-media");
    const videoEl = card.querySelector(".preview-video");
    const fallbackBtn = card.querySelector(".preview-play-fallback");

    if (!videoEl || media.classList.contains("is-missing")) return;

    const playPromise = videoEl.play();
    if (playPromise && typeof playPromise.then === "function") {
      playPromise
        .then(() => {
          if (fallbackBtn) fallbackBtn.hidden = true;
        })
        .catch(() => {
          // Browser blocked autoplay — show poster and subtle play button
          if (fallbackBtn && !media.classList.contains("is-missing")) {
            fallbackBtn.hidden = false;
          }
        });
    }
  }

  function pauseAllPreviews() {
    projectCards.forEach((card) => {
      const videoEl = card.querySelector(".preview-video");
      if (videoEl && !videoEl.paused) {
        videoEl.pause();
      }
    });
  }

  function resumeVisiblePreviews() {
    if (!modal.hidden) return;
    visiblePreviews.forEach((card) => attemptPreviewPlay(card));
  }

  // Initialize each preview card
  projectCards.forEach((card) => {
    const media = card.querySelector(".project-media");
    const videoEl = card.querySelector(".preview-video");
    const audioBtn = card.querySelector(".preview-audio-btn");
    const fallbackBtn = card.querySelector(".preview-play-fallback");

    if (!media || !videoEl) return;

    // Enforce preview attributes programmatically
    videoEl.controls = false;
    videoEl.muted = true;
    videoEl.loop = true;
    videoEl.playsInline = true;

    // Graceful missing-file handling
    videoEl.addEventListener("error", () => {
      media.classList.add("is-missing");
      if (fallbackBtn) fallbackBtn.hidden = true;
    });

    videoEl.addEventListener("loadeddata", () => {
      media.classList.remove("is-missing");
    });

    // Subtle mute/unmute toggle on the preview card
    if (audioBtn) {
      updatePreviewAudioUI(videoEl, audioBtn);

      audioBtn.addEventListener("click", (event) => {
        event.stopPropagation();

        const willUnmute = videoEl.muted;

        // If unmuting this preview, mute all other previews to prevent audio overlap
        if (willUnmute) {
          projectCards.forEach((otherCard) => {
            if (otherCard === card) return;
            const otherVideo = otherCard.querySelector(".preview-video");
            const otherBtn = otherCard.querySelector(".preview-audio-btn");
            if (otherVideo && otherBtn && !otherVideo.muted) {
              otherVideo.muted = true;
              updatePreviewAudioUI(otherVideo, otherBtn);
            }
          });
        }

        videoEl.muted = !willUnmute;
        updatePreviewAudioUI(videoEl, audioBtn);

        if (videoEl.paused && !media.classList.contains("is-missing")) {
          attemptPreviewPlay(card);
        }
      });
    }

    // Fallback play button if autoplay was blocked
    if (fallbackBtn) {
      fallbackBtn.addEventListener("click", (event) => {
        event.stopPropagation();
        attemptPreviewPlay(card);
      });
    }

    // Clicking or pressing Enter/Space on the preview opens the expanded player
    media.addEventListener("click", () => openModal(card));
    media.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        openModal(card);
      }
    });
  });

  // Manage preview playback with IntersectionObserver
  if ("IntersectionObserver" in window) {
    const previewObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const card = entry.target;
          const videoEl = card.querySelector(".preview-video");
          if (!videoEl) return;

          if (entry.isIntersecting) {
            visiblePreviews.add(card);
            attemptPreviewPlay(card);
          } else {
            visiblePreviews.delete(card);
            if (!videoEl.paused) {
              videoEl.pause();
            }
          }
        });
      },
      { threshold: 0.25 }
    );

    projectCards.forEach((card) => previewObserver.observe(card));
  } else {
    // Fallback for very old browsers
    projectCards.forEach((card) => {
      visiblePreviews.add(card);
      attemptPreviewPlay(card);
    });
  }

  // Pause previews when browser tab is hidden to save battery/CPU
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      pauseAllPreviews();
    } else if (modal.hidden) {
      resumeVisiblePreviews();
    }
  });

  /* =========================================================
     4. EXPANDED CUSTOM VIDEO PLAYER & LIGHTBOX MODAL
     ========================================================= */
  const modalTitle = document.getElementById("modal-title");
  const closeTriggers = document.querySelectorAll("[data-close-modal]");

  const player = document.getElementById("custom-player");
  const video = document.getElementById("kvp-video");
  const centerPlayBtn = document.getElementById("kvp-center-play");
  const playBtn = document.getElementById("kvp-play-btn");
  const muteBtn = document.getElementById("kvp-mute-btn");
  const volumeSlider = document.getElementById("kvp-volume");
  const currentTimeEl = document.getElementById("kvp-current-time");
  const durationEl = document.getElementById("kvp-duration");
  const timeline = document.getElementById("kvp-timeline");
  const bufferedBar = document.getElementById("kvp-buffered");
  const progressBar = document.getElementById("kvp-progress");
  const thumbEl = document.getElementById("kvp-thumb");
  const speedBtn = document.getElementById("kvp-speed-btn");
  const speedMenu = document.getElementById("kvp-speed-menu");
  const speedOptions = document.querySelectorAll(".kvp-speed-option");
  const fullscreenBtn = document.getElementById("kvp-fullscreen-btn");
  const errorOverlay = document.getElementById("kvp-error");
  const errorPathEl = document.getElementById("kvp-error-path");

  // Native controls are strictly disabled
  video.controls = false;

  let lastFocusedElement = null;
  let hideControlsTimer = null;
  let isSeeking = false;
  let lastVolume = 1;
  let currentSrc = "";

  function formatTime(seconds) {
    if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs < 10 ? "0" : ""}${secs}`;
  }

  function setControlsVisible(visible) {
    if (visible) {
      player.classList.remove("controls-hidden");
    } else if (!video.paused && !isSeeking && speedMenu.hidden) {
      player.classList.add("controls-hidden");
    }
  }

  function resetHideTimer() {
    clearTimeout(hideControlsTimer);
    setControlsVisible(true);
    if (!video.paused) {
      hideControlsTimer = setTimeout(() => {
        setControlsVisible(false);
      }, 2400);
    }
  }

  function updatePlayState() {
    const paused = video.paused || video.ended;
    player.classList.toggle("is-paused", paused);
    playBtn.setAttribute("aria-label", paused ? "Play" : "Pause");
    centerPlayBtn.setAttribute(
      "aria-label",
      paused ? "Play video" : "Pause video"
    );

    if (paused) {
      clearTimeout(hideControlsTimer);
      setControlsVisible(true);
    } else {
      resetHideTimer();
    }
  }

  function togglePlay() {
    if (player.classList.contains("has-error")) return;
    if (video.paused || video.ended) {
      const playPromise = video.play();
      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch(() => {});
      }
    } else {
      video.pause();
    }
  }

  function updateTimeUI() {
    const duration = video.duration || 0;
    const current = video.currentTime || 0;
    const percent = duration > 0 ? (current / duration) * 100 : 0;

    currentTimeEl.textContent = formatTime(current);
    durationEl.textContent = formatTime(duration);
    progressBar.style.width = `${percent}%`;
    thumbEl.style.left = `${percent}%`;
    timeline.setAttribute("aria-valuenow", Math.round(percent));
  }

  function updateBufferedUI() {
    const duration = video.duration;
    if (!duration || video.buffered.length === 0) {
      bufferedBar.style.width = "0%";
      return;
    }
    const bufferedEnd = video.buffered.end(video.buffered.length - 1);
    const percent = Math.min(100, (bufferedEnd / duration) * 100);
    bufferedBar.style.width = `${percent}%`;
  }

  function seekToClientX(clientX) {
    const rect = timeline.getBoundingClientRect();
    if (!rect.width || !Number.isFinite(video.duration)) return;
    const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
    video.currentTime = ratio * video.duration;
    updateTimeUI();
  }

  function seekBy(deltaSeconds) {
    if (!Number.isFinite(video.duration)) return;
    video.currentTime = Math.min(
      video.duration,
      Math.max(0, video.currentTime + deltaSeconds)
    );
    updateTimeUI();
    resetHideTimer();
  }

  function updateVolumeUI() {
    const isMuted = video.muted || video.volume === 0;
    player.classList.toggle("is-muted", isMuted);
    muteBtn.setAttribute("aria-label", isMuted ? "Unmute" : "Mute");
    volumeSlider.value = isMuted ? 0 : video.volume;
  }

  function toggleMute() {
    if (video.muted || video.volume === 0) {
      video.muted = false;
      video.volume = lastVolume > 0 ? lastVolume : 1;
    } else {
      lastVolume = video.volume;
      video.muted = true;
    }
    updateVolumeUI();
    resetHideTimer();
  }

  function setSpeed(speed) {
    video.playbackRate = speed;
    speedBtn.textContent = `${speed}x`;
    speedOptions.forEach((opt) => {
      const isSelected = Number(opt.dataset.speed) === speed;
      opt.classList.toggle("is-active", isSelected);
      opt.setAttribute("aria-checked", String(isSelected));
    });
    closeSpeedMenu();
  }

  function closeSpeedMenu() {
    speedMenu.hidden = true;
    speedBtn.setAttribute("aria-expanded", "false");
  }

  function toggleSpeedMenu() {
    const willOpen = speedMenu.hidden;
    speedMenu.hidden = !willOpen;
    speedBtn.setAttribute("aria-expanded", String(willOpen));
    if (willOpen) {
      clearTimeout(hideControlsTimer);
      setControlsVisible(true);
    } else {
      resetHideTimer();
    }
  }

  function toggleFullscreen() {
    const fsElement =
      document.fullscreenElement || document.webkitFullscreenElement;

    if (!fsElement) {
      if (player.requestFullscreen) {
        player.requestFullscreen().catch(() => {});
      } else if (player.webkitRequestFullscreen) {
        player.webkitRequestFullscreen();
      } else if (video.webkitEnterFullscreen) {
        video.webkitEnterFullscreen();
      }
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen().catch(() => {});
      } else if (document.webkitExitFullscreen) {
        document.webkitExitFullscreen();
      }
    }
  }

  function updateFullscreenUI() {
    const isFs = Boolean(
      document.fullscreenElement || document.webkitFullscreenElement
    );
    player.classList.toggle("is-fullscreen", isFs);
    fullscreenBtn.setAttribute(
      "aria-label",
      isFs ? "Exit fullscreen" : "Enter fullscreen"
    );
  }

  /* --- Video Engine Events --- */
  video.addEventListener("loadstart", () => {
    player.classList.add("is-loading");
    player.classList.remove("has-error");
    errorOverlay.hidden = true;
  });

  video.addEventListener("loadedmetadata", () => {
    updateTimeUI();
    updateBufferedUI();
  });

  video.addEventListener("canplay", () => {
    player.classList.remove("is-loading");
  });

  video.addEventListener("waiting", () => {
    player.classList.add("is-loading");
  });

  video.addEventListener("playing", () => {
    player.classList.remove("is-loading");
    updatePlayState();
  });

  video.addEventListener("play", updatePlayState);
  video.addEventListener("pause", updatePlayState);
  video.addEventListener("ended", updatePlayState);
  video.addEventListener("timeupdate", () => {
    if (!isSeeking) updateTimeUI();
  });
  video.addEventListener("progress", updateBufferedUI);
  video.addEventListener("volumechange", updateVolumeUI);

  video.addEventListener("error", () => {
    if (!currentSrc) return;
    player.classList.remove("is-loading");
    player.classList.add("has-error");
    errorPathEl.textContent = currentSrc;
    errorOverlay.hidden = false;
  });

  /* --- Control Interactions --- */
  video.addEventListener("click", () => {
    closeSpeedMenu();
    togglePlay();
  });

  centerPlayBtn.addEventListener("click", togglePlay);
  playBtn.addEventListener("click", togglePlay);
  muteBtn.addEventListener("click", toggleMute);

  volumeSlider.addEventListener("input", () => {
    const val = parseFloat(volumeSlider.value);
    video.volume = val;
    video.muted = val === 0;
    if (val > 0) lastVolume = val;
    updateVolumeUI();
    resetHideTimer();
  });

  timeline.addEventListener("pointerdown", (e) => {
    isSeeking = true;
    timeline.classList.add("is-seeking");
    timeline.setPointerCapture(e.pointerId);
    seekToClientX(e.clientX);
    clearTimeout(hideControlsTimer);
  });

  timeline.addEventListener("pointermove", (e) => {
    if (!isSeeking) return;
    seekToClientX(e.clientX);
  });

  const endSeek = () => {
    if (!isSeeking) return;
    isSeeking = false;
    timeline.classList.remove("is-seeking");
    resetHideTimer();
  };

  timeline.addEventListener("pointerup", endSeek);
  timeline.addEventListener("pointercancel", endSeek);

  speedBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    toggleSpeedMenu();
  });

  speedOptions.forEach((opt) => {
    opt.addEventListener("click", () => {
      setSpeed(Number(opt.dataset.speed));
      resetHideTimer();
    });
  });

  document.addEventListener("click", (e) => {
    if (!speedMenu.hidden && !e.target.closest(".kvp-speed-wrapper")) {
      closeSpeedMenu();
    }
  });

  fullscreenBtn.addEventListener("click", toggleFullscreen);
  document.addEventListener("fullscreenchange", updateFullscreenUI);
  document.addEventListener("webkitfullscreenchange", updateFullscreenUI);

  player.addEventListener("mousemove", resetHideTimer);
  player.addEventListener("touchstart", resetHideTimer, { passive: true });
  player.addEventListener("mouseleave", () => {
    if (!video.paused && !isSeeking && speedMenu.hidden) {
      clearTimeout(hideControlsTimer);
      setControlsVisible(false);
    }
  });

  /* --- Open & Close Lightbox --- */
  function openModal(card) {
    const src = card.dataset.videoSrc || "";
    const poster = card.dataset.videoPoster || "";
    const title = card.dataset.videoTitle || "Project Video";
    const previewVideo = card.querySelector(".preview-video");
    const previewWasMuted = previewVideo ? previewVideo.muted : true;

    lastFocusedElement = card.querySelector(".project-media") || card;
    currentSrc = src;

    // Pause all background preview videos while modal is open
    pauseAllPreviews();

    modalTitle.textContent = title;

    // Reset player UI state
    player.classList.remove("has-error", "controls-hidden");
    player.classList.add("is-paused");
    errorOverlay.hidden = true;
    closeSpeedMenu();
    setSpeed(1);

    progressBar.style.width = "0%";
    bufferedBar.style.width = "0%";
    thumbEl.style.left = "0%";
    currentTimeEl.textContent = "0:00";
    durationEl.textContent = "0:00";

    if (poster) {
      video.setAttribute("poster", poster);
    } else {
      video.removeAttribute("poster");
    }

    // Preserve the preview card's mute state
    video.muted = previewWasMuted;
    if (!previewWasMuted && video.volume === 0) {
      video.volume = lastVolume > 0 ? lastVolume : 1;
    }

    video.src = src;
    video.load();
    updateVolumeUI();

    modal.hidden = false;
    document.body.classList.add("modal-open");
    player.focus();

    const playPromise = video.play();
    if (playPromise && typeof playPromise.catch === "function") {
      playPromise.catch(() => {
        updatePlayState();
      });
    }
  }

  function closeModal() {
    if (modal.hidden) return;

    if (document.fullscreenElement || document.webkitFullscreenElement) {
      if (document.exitFullscreen) {
        document.exitFullscreen().catch(() => {});
      } else if (document.webkitExitFullscreen) {
        document.webkitExitFullscreen();
      }
    }

    clearTimeout(hideControlsTimer);
    closeSpeedMenu();

    currentSrc = "";
    video.pause();
    video.removeAttribute("src");
    video.load();

    modal.hidden = true;
    document.body.classList.remove("modal-open");

    // Resume visible grid previews
    resumeVisiblePreviews();

    if (lastFocusedElement) {
      lastFocusedElement.focus();
      lastFocusedElement = null;
    }
  }

  closeTriggers.forEach((trigger) => {
    trigger.addEventListener("click", closeModal);
  });

  /* --- Keyboard Shortcuts (active when modal is open) --- */
  document.addEventListener("keydown", (event) => {
    if (modal.hidden) return;

    const key = event.key;

    if (key === "Escape") {
      if (!speedMenu.hidden) {
        closeSpeedMenu();
        return;
      }
      if (!document.fullscreenElement && !document.webkitFullscreenElement) {
        closeModal();
      }
      return;
    }

    if (key === " " || event.code === "Space") {
      event.preventDefault();
      togglePlay();
      return;
    }

    if (key === "ArrowLeft") {
      event.preventDefault();
      seekBy(-5);
      return;
    }

    if (key === "ArrowRight") {
      event.preventDefault();
      seekBy(5);
      return;
    }

    if (key === "m" || key === "M") {
      event.preventDefault();
      toggleMute();
      return;
    }

    if (key === "f" || key === "F") {
      event.preventDefault();
      toggleFullscreen();
    }
  });
})();
