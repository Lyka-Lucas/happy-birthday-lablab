(() => {
  'use strict';

  const scenes = {
    1: document.getElementById('scene-1'),
    2: document.getElementById('scene-2'),
    3: document.getElementById('scene-3'),
    5: document.getElementById('scene-5'),
    6: document.getElementById('scene-6'),
    8: document.getElementById('scene-8'),
  };

  const btnLaunch = document.getElementById('btn-launch');
  const loadingBar = document.getElementById('loading-bar');
  const loadingProgressbar = document.getElementById('loading-progressbar');
  const loadingStatus = document.getElementById('loading-status');

  const giftBoxBtn = document.getElementById('gift-box-btn');
  const giftHeadline = document.getElementById('gift-headline');
  const giftInstruction = document.getElementById('gift-instruction');
  const tapDots = document.querySelectorAll('.tap-dot');
  const tapFeedback = document.getElementById('tap-feedback');
  const celebrationBanner = document.getElementById('celebration-banner');
  const balloonsStage = document.getElementById('balloons-stage');

  const videoEl = document.getElementById('birthday-video');
  const videoOverlay = document.getElementById('video-play-overlay');
  const btnPlayVideo = document.getElementById('btn-play-video');
  const btnReplayVideo = document.getElementById('btn-replay-video');
  const videoMissingFallback = document.getElementById('video-missing-fallback');
  const btnSkipMissingVideo = document.getElementById('btn-skip-missing-video');

  const photoCards = document.querySelectorAll('.photo-card');

  const audioEl = document.getElementById('birthday-audio');
  const introAudio = document.getElementById('intro-audio');
  const btnPlaySongPrompt = document.getElementById('btn-play-song-prompt');
  const musicActiveControls = document.getElementById('music-active-controls');
  const btnToggleAudio = document.getElementById('btn-toggle-audio');
  const audioVolume = document.getElementById('audio-volume');
  const musicDisc = document.getElementById('music-disc');

  const ambientLayer = document.getElementById('ambient-layer');
  const confettiCanvas = document.getElementById('confetti-canvas');
  const confettiCtx = confettiCanvas.getContext('2d');

  let currentScene = 1;
  let giftTapCount = 0;
  let giftOpened = false;
  let confettiParticles = [];
  let confettiAnimId = null;
  let audioInitialized = false;

  function initAmbientParticles() {
    const glyphs = ['♥', '✨', '♡', '✦'];
    const colors = ['#e87a90', '#e2a856', '#f4a2b8', '#cdb4db'];
    for (let i = 0; i < 16; i++) {
      const el = document.createElement('span');
      el.className = 'ambient-particle';
      el.textContent = glyphs[i % glyphs.length];
      el.style.left = `${Math.random() * 96 + 2}%`;
      el.style.fontSize = `${Math.random() * 12 + 12}px`;
      el.style.color = colors[i % colors.length];
      el.style.setProperty('--dur', `${Math.random() * 5 + 8}s`);
      el.style.setProperty('--drift', `${(Math.random() - 0.5) * 60}px`);
      el.style.animationDelay = `${Math.random() * 7}s`;
      ambientLayer.appendChild(el);
    }
  }

  function showScene(targetKey) {
    Object.entries(scenes).forEach(([key, el]) => {
      if (!el) return;
      if (Number(key) === targetKey) {
        el.hidden = false;
        void el.offsetWidth;
        el.classList.add('scene--active');
      } else {
        el.classList.remove('scene--active');
        el.hidden = true;
      }
    });
    currentScene = targetKey;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function stopIntroAudio() {
    if (!introAudio || introAudio.paused) return;
    const fade = setInterval(() => {
      if (introAudio.volume > 0.08) {
        introAudio.volume = Math.max(0, introAudio.volume - 0.08);
      } else {
        clearInterval(fade);
        introAudio.pause();
        introAudio.currentTime = 0;
        introAudio.volume = 0.5;
      }
    }, 80);
  }

  function startLoadingSequence() {
    showScene(2);
    const steps = [
      { pct: 25, text: 'Tying the pastel ribbons...' },
      { pct: 55, text: 'Inflating 28 birthday balloons...' },
      { pct: 85, text: 'Packing your favorite memories...' },
      { pct: 100, text: 'Delivery ready!' },
    ];
    let stepIndex = 0;
    const interval = setInterval(() => {
      const step = steps[stepIndex];
      if (!step) {
        clearInterval(interval);
        setTimeout(() => showScene(3), 450);
        return;
      }
      loadingBar.style.width = `${step.pct}%`;
      loadingProgressbar.setAttribute('aria-valuenow', String(step.pct));
      loadingStatus.textContent = step.text;
      stepIndex += 1;
    }, 650);
  }

  btnLaunch.addEventListener('click', startLoadingSequence);

  function triggerShake() {
    giftBoxBtn.classList.remove('is-shaking');
    void giftBoxBtn.offsetWidth;
    giftBoxBtn.classList.add('is-shaking');
  }

  function release28Balloons() {
    balloonsStage.innerHTML = '';
    const palette = [
      '#FF8FA3', '#FFD166', '#8ECAE6', '#CDB4DB',
      '#95D5B2', '#FFAFCC', '#F4A261', '#A8DADC',
    ];
    for (let i = 0; i < 28; i++) {
      const wrapper = document.createElement('div');
      wrapper.className = 'floating-balloon';
      wrapper.style.left = `${4 + Math.random() * 90}%`;
      wrapper.style.setProperty('--b-size', `${Math.round(36 + Math.random() * 20)}px`);
      wrapper.style.setProperty('--b-color', palette[i % palette.length]);
      wrapper.style.setProperty('--rise-dur', `${(4.2 + Math.random() * 2.0).toFixed(2)}s`);
      wrapper.style.setProperty('--sway-x', `${Math.round((Math.random() - 0.5) * 70)}px`);
      wrapper.style.setProperty('--tilt', `${Math.round((Math.random() - 0.5) * 16)}deg`);
      wrapper.style.animationDelay = `${(i * 0.08 + Math.random() * 0.12).toFixed(2)}s`;

      const body = document.createElement('div');
      body.className = 'floating-balloon__body';
      const stringEl = document.createElement('div');
      stringEl.className = 'floating-balloon__string';
      wrapper.appendChild(body);
      wrapper.appendChild(stringEl);
      balloonsStage.appendChild(wrapper);
    }
  }

  function launchConfetti() {
    confettiCanvas.width = window.innerWidth;
    confettiCanvas.height = window.innerHeight;
    const colors = ['#FF8FA3', '#FFD166', '#8ECAE6', '#CDB4DB', '#95D5B2', '#E87A90'];
    confettiParticles = Array.from({ length: 90 }, () => ({
      x: confettiCanvas.width / 2 + (Math.random() - 0.5) * 140,
      y: confettiCanvas.height * 0.48,
      vx: (Math.random() - 0.5) * 11,
      vy: -(Math.random() * 10 + 4),
      size: Math.random() * 7 + 5,
      color: colors[Math.floor(Math.random() * colors.length)],
      rotation: Math.random() * Math.PI * 2,
      vr: (Math.random() - 0.5) * 0.2,
      life: 1,
    }));

    if (confettiAnimId) cancelAnimationFrame(confettiAnimId);

    function tick() {
      confettiCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
      confettiParticles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.24;
        p.rotation += p.vr;
        p.life -= 0.008;
        if (p.life > 0) {
          confettiCtx.save();
          confettiCtx.globalAlpha = Math.max(p.life, 0);
          confettiCtx.translate(p.x, p.y);
          confettiCtx.rotate(p.rotation);
          confettiCtx.fillStyle = p.color;
          confettiCtx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.65);
          confettiCtx.restore();
        }
      });
      confettiParticles = confettiParticles.filter((p) => p.life > 0);
      if (confettiParticles.length > 0) {
        confettiAnimId = requestAnimationFrame(tick);
      } else {
        confettiCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
      }
    }
    confettiAnimId = requestAnimationFrame(tick);
  }

  giftBoxBtn.addEventListener('click', () => {
    if (giftOpened) return;
    giftTapCount += 1;
    if (giftTapCount <= 3) tapDots[giftTapCount - 1].classList.add('is-filled');

    if (giftTapCount === 1) {
      triggerShake();
      tapFeedback.textContent = 'Ooh, it moved! Tap again (2 of 3)';
    } else if (giftTapCount === 2) {
      triggerShake();
      giftBoxBtn.classList.add('is-loosened');
      tapFeedback.textContent = 'The ribbon is loosening! One last tap!';
    } else if (giftTapCount >= 3) {
      giftOpened = true;
      giftBoxBtn.classList.add('is-opened');
      giftHeadline.textContent = 'Surprise!! 🎉';
      giftInstruction.textContent = 'Happy 28th Birthday, Lablab!';
      tapFeedback.textContent = 'Unwrapped with love!';
      celebrationBanner.hidden = false;

      // Starts happy-birthday.mp3 on the 3rd tap
      if (introAudio) {
        introAudio.volume = 0.5;
        introAudio.play().catch(() => {});
      }

      launchConfetti();
      release28Balloons();

      // After 28 balloons, go to Pictures first
      setTimeout(() => {
        balloonsStage.innerHTML = '';
        enterPhotoGalleryScene();
      }, 5200);
    }
  });

  let videoHasError = false;
  videoEl.addEventListener('error', () => {
    videoHasError = true;
    if (currentScene === 5) {
      videoMissingFallback.hidden = false;
      videoOverlay.hidden = true;
    }
  }, true);

  function enterVideoScene() {
    showScene(5);
    stopIntroAudio(); // Fades out happy-birthday.mp3 before the video plays
    videoOverlay.hidden = true;
    videoMissingFallback.hidden = true;

    if (videoHasError || videoEl.networkState === HTMLMediaElement.NETWORK_NO_SOURCE) {
      videoMissingFallback.hidden = false;
      return;
    }

    videoEl.currentTime = 0;
    const playPromise = videoEl.play();
    if (playPromise !== undefined) {
      playPromise.catch(() => { videoOverlay.hidden = false; });
    }
  }

  btnPlayVideo.addEventListener('click', () => {
    videoOverlay.hidden = true;
    videoEl.muted = false;
    videoEl.play().catch(() => { videoOverlay.hidden = false; });
  });

  btnReplayVideo.addEventListener('click', () => {
    if (videoHasError) return;
    videoOverlay.hidden = true;
    videoEl.currentTime = 0;
    videoEl.play().catch(() => { videoOverlay.hidden = false; });
  });

  // After video finishes (or if skipped), go to Song + Letter
  videoEl.addEventListener('ended', () => enterSongAndLetterScene());
  btnSkipMissingVideo.addEventListener('click', () => enterSongAndLetterScene());

  photoCards.forEach((card) => {
    const img = card.querySelector('img');
    const placeholder = card.querySelector('.photo-placeholder');
    img.addEventListener('error', () => {
      img.hidden = true;
      placeholder.hidden = false;
    });
  });

  function enterPhotoGalleryScene() {
    showScene(6);
    photoCards.forEach((card) => card.classList.remove('is-visible'));
    photoCards.forEach((card, idx) => {
      setTimeout(() => card.classList.add('is-visible'), 350 + idx * 550);
    });

    // 2s fade-in + 5s visible = 7000ms (change to 10000 for 8s or 17000 for 15s)
    setTimeout(() => enterVideoScene(), 7000);
  }

  function updateAudioUI(isPlaying) {
    btnToggleAudio.textContent = isPlaying ? '❚❚' : '▶';
    musicDisc.classList.toggle('is-spinning', isPlaying);
  }

  function enterSongAndLetterScene() {
    showScene(8);
    if (!audioInitialized) {
      audioInitialized = true;
      audioEl.volume = Number(audioVolume.value);
      const audioPromise = audioEl.play();
      if (audioPromise !== undefined) {
        audioPromise
          .then(() => {
            btnPlaySongPrompt.hidden = true;
            musicActiveControls.hidden = false;
            updateAudioUI(true);
          })
          .catch(() => {
            btnPlaySongPrompt.hidden = false;
            musicActiveControls.hidden = true;
            updateAudioUI(false);
          });
      }
    }
  }

  btnPlaySongPrompt.addEventListener('click', () => {
    audioEl.play()
      .then(() => {
        btnPlaySongPrompt.hidden = true;
        musicActiveControls.hidden = false;
        updateAudioUI(true);
      })
      .catch(() => updateAudioUI(false));
  });

  btnToggleAudio.addEventListener('click', () => {
    if (audioEl.paused) {
      audioEl.play().then(() => updateAudioUI(true)).catch(() => {});
    } else {
      audioEl.pause();
      updateAudioUI(false);
    }
  });

  audioVolume.addEventListener('input', (e) => {
    audioEl.volume = Number(e.target.value);
  });

  initAmbientParticles();
})();
