/* ==========================================================================
   Romantic Apology Mobile Animation (9:19 Ratio Target)
   Core Application Engine & 3D Canvas
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {

  // ==================== STATE MANAGEMENT ====================
  const state = {
    audioEnabled: false,
    audioCtx: null,
    currentScene: 1,
    currentSentenceIndex: 0,
    isTyping: false,
    sentences: [
      "เค้าขอโทษนะอ้วน... ที่ทำให้อ้วนต้องเสียใจและรู้สึกไม่ดี 🥺",
      "ไม่มีวันไหนเลยที่เค้าไม่รัก และไม่คิดถึงยิ้มหวานๆ ของอ้วน 💕",
      "ยกโทษให้เค้านะคะคนเก่ง... กลับมารักและยิ้มให้กันเหมือนเดิมนะ 🌸",
      "นี่คือความรู้สึกจุดๆทั้งหมดในหัวใจที่อยากมอบให้เธอ... ลองกดดูนะ ❤️"
    ]
  };

  // DOM Elements
  const audioToggle = document.getElementById('audio-toggle');
  const audioIcon = document.getElementById('audio-icon');
  const scene1 = document.getElementById('scene-1');
  const scene2 = document.getElementById('scene-2');
  const scene3 = document.getElementById('scene-3');
  const envelope = document.getElementById('envelope');
  const envelopeWrapper = document.getElementById('envelope-wrapper');
  const burstContainer = document.getElementById('burst-container');
  const cardStepIndicator = document.getElementById('card-step-indicator');
  const typingText = document.getElementById('typing-text');
  const typingCursor = document.getElementById('typing-cursor');
  const nextBtn = document.getElementById('next-btn');
  const btnText = document.getElementById('btn-text');
  const finalMessageContainer = document.getElementById('final-message-container');
  const replayBtn = document.getElementById('replay-btn');

  // ==================== WEB AUDIO SYNTHESIZER ====================
  function initAudio() {
    if (state.audioCtx) return;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      state.audioCtx = new AudioCtx();
    } catch (e) {
      console.log('AudioContext not supported');
    }
  }

  function playSynthChord() {
    if (!state.audioEnabled || !state.audioCtx) return;
    if (state.audioCtx.state === 'suspended') {
      state.audioCtx.resume();
    }

    const now = state.audioCtx.currentTime;
    const freqs = [261.63, 329.63, 392.00, 493.88]; // Cmaj7 warm pad
    
    freqs.forEach((freq, index) => {
      const osc = state.audioCtx.createOscillator();
      const gain = state.audioCtx.createGain();
      
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      
      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(0.04, now + 0.8 + index * 0.1);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 4.5);
      
      osc.connect(gain);
      gain.connect(state.audioCtx.destination);
      
      osc.start(now + index * 0.05);
      osc.stop(now + 4.6);
    });
  }

  function playChimeSFX() {
    if (!state.audioEnabled || !state.audioCtx) return;
    const now = state.audioCtx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
    
    notes.forEach((freq, idx) => {
      const osc = state.audioCtx.createOscillator();
      const gain = state.audioCtx.createGain();
      
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + idx * 0.08);
      
      gain.gain.setValueAtTime(0.08, now + idx * 0.08);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.08 + 1.2);
      
      osc.connect(gain);
      gain.connect(state.audioCtx.destination);
      
      osc.start(now + idx * 0.08);
      osc.stop(now + idx * 0.08 + 1.3);
    });
  }

  function playHeartBeatSFX() {
    if (!state.audioEnabled || !state.audioCtx) return;
    const now = state.audioCtx.currentTime;
    
    [0, 0.22].forEach(delay => {
      const osc = state.audioCtx.createOscillator();
      const gain = state.audioCtx.createGain();
      
      osc.type = 'sine';
      osc.frequency.setValueAtTime(60, now + delay);
      osc.frequency.exponentialRampToValueAtTime(30, now + delay + 0.18);
      
      gain.gain.setValueAtTime(0.15, now + delay);
      gain.gain.exponentialRampToValueAtTime(0.001, now + delay + 0.18);
      
      osc.connect(gain);
      gain.connect(state.audioCtx.destination);
      
      osc.start(now + delay);
      osc.stop(now + delay + 0.2);
    });
  }

  // Audio Toggle Button Event
  audioToggle.addEventListener('click', (e) => {
    e.stopPropagation();
    initAudio();
    state.audioEnabled = !state.audioEnabled;
    
    if (state.audioEnabled) {
      if (state.audioCtx.state === 'suspended') {
        state.audioCtx.resume();
      }
      audioToggle.classList.add('playing');
      audioIcon.textContent = '💖';
      playSynthChord();
    } else {
      audioToggle.classList.remove('playing');
      audioIcon.textContent = '🎵';
    }
  });

  // ==================== BACKGROUND AMBIENT CANVAS ====================
  const bgCanvas = document.getElementById('bg-canvas');
  const bgCtx = bgCanvas.getContext('2d');
  let bgParticles = [];

  function resizeBgCanvas() {
    const frame = document.querySelector('.mobile-frame');
    bgCanvas.width = frame.clientWidth;
    bgCanvas.height = frame.clientHeight;
  }
  resizeBgCanvas();
  window.addEventListener('resize', resizeBgCanvas);

  function createBgParticles() {
    bgParticles = [];
    const count = 40;
    for (let i = 0; i < count; i++) {
      bgParticles.push({
        x: Math.random() * bgCanvas.width,
        y: Math.random() * bgCanvas.height,
        size: Math.random() * 2.5 + 0.5,
        speedY: -(Math.random() * 0.5 + 0.2),
        speedX: (Math.random() - 0.5) * 0.3,
        opacity: Math.random() * 0.6 + 0.2,
        pulse: Math.random() * 0.02 + 0.005
      });
    }
  }
  createBgParticles();

  function animateBg() {
    bgCtx.clearRect(0, 0, bgCanvas.width, bgCanvas.height);
    bgParticles.forEach(p => {
      p.y += p.speedY;
      p.x += p.speedX;
      p.opacity += Math.sin(Date.now() * p.pulse) * 0.01;

      if (p.y < -10) p.y = bgCanvas.height + 10;
      if (p.x < -10) p.x = bgCanvas.width + 10;
      if (p.x > bgCanvas.width + 10) p.x = -10;

      bgCtx.fillStyle = `rgba(255, 182, 193, ${Math.max(0.1, Math.min(0.8, p.opacity))})`;
      bgCtx.beginPath();
      bgCtx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      bgCtx.fill();
    });
    requestAnimationFrame(animateBg);
  }
  animateBg();

  // ==================== SCENE 1: ENVELOPE & BURST WORDS ====================
  envelopeWrapper.addEventListener('click', () => {
    if (envelope.classList.contains('open')) return;
    
    initAudio();
    if (state.audioEnabled) {
      playChimeSFX();
      playSynthChord();
    }

    envelope.classList.add('open');

    // Trigger Bursting Words after flap starts opening
    setTimeout(() => {
      triggerBurstAnimation();
    }, 400);

    // Switch to Scene 2 after burst completes
    setTimeout(() => {
      switchScene(2);
    }, 2800);
  });

  function triggerBurstAnimation() {
    burstContainer.innerHTML = '';
    const words = ['i miss you', 'i love you', 'please be mine', 'i need you'];
    const angles = [-65, -25, 25, 65]; // Spread directions in degrees

    const rect = envelopeWrapper.getBoundingClientRect();
    const frameRect = document.querySelector('.mobile-frame').getBoundingClientRect();
    const centerX = rect.left + rect.width / 2 - frameRect.left;
    const centerY = rect.top + rect.height / 2 - frameRect.top - 20;

    words.forEach((word, idx) => {
      const el = document.createElement('div');
      el.className = 'burst-word';
      el.textContent = word;

      const angleRad = (angles[idx] * Math.PI) / 180;
      const distance = 160 + Math.random() * 50;
      const dx = Math.sin(angleRad) * distance;
      const dy = -Math.cos(angleRad) * distance;
      const rot = (Math.random() - 0.5) * 30;

      el.style.left = `${centerX}px`;
      el.style.top = `${centerY}px`;
      el.style.setProperty('--dx', `${dx}px`);
      el.style.setProperty('--dy', `${dy}px`);
      el.style.setProperty('--rot', `${rot}deg`);
      el.style.animationDelay = `${idx * 0.12}s`;

      burstContainer.appendChild(el);
    });

    // Spawn 35 mini flying particles (hearts/stars)
    for (let i = 0; i < 35; i++) {
      const p = document.createElement('div');
      p.className = 'flying-particle';
      p.textContent = Math.random() > 0.4 ? '❤️' : '✨';
      p.style.fontSize = `${Math.random() * 14 + 12}px`;

      const angleRad = Math.random() * Math.PI * 2;
      const dist = Math.random() * 180 + 70;
      const pdx = Math.cos(angleRad) * dist;
      const pdy = Math.sin(angleRad) * dist;

      p.style.left = `${centerX}px`;
      p.style.top = `${centerY}px`;
      p.style.setProperty('--p-dx', `${pdx}px`);
      p.style.setProperty('--p-dy', `${pdy}px`);
      p.style.animationDelay = `${Math.random() * 0.3}s`;

      burstContainer.appendChild(p);
    }
  }

  // ==================== SCENE 2: TYPEWRITER STORY CARDS ====================
  function startScene2() {
    state.currentSentenceIndex = 0;
    showSentence(0);
  }

  function showSentence(index) {
    state.isTyping = true;
    typingText.textContent = '';
    nextBtn.classList.add('hidden');
    cardStepIndicator.textContent = `${index + 1} / ${state.sentences.length}`;

    if (index === state.sentences.length - 1) {
      btnText.textContent = 'กดตรงนี้เพื่อดูความรู้สึกสุดท้าย 💖';
    } else {
      btnText.textContent = 'กดตรงนี้เพื่อไปต่อ 💕';
    }

    const currentText = state.sentences[index];
    let charIdx = 0;

    const interval = setInterval(() => {
      if (charIdx < currentText.length) {
        typingText.textContent += currentText.charAt(charIdx);
        charIdx++;
      } else {
        clearInterval(interval);
        state.isTyping = false;
        // Show Next Button
        setTimeout(() => {
          nextBtn.classList.remove('hidden');
        }, 300);
      }
    }, 45);
  }

  nextBtn.addEventListener('click', () => {
    if (state.isTyping) return;
    
    if (state.audioEnabled) {
      playChimeSFX();
    }

    if (state.currentSentenceIndex < state.sentences.length - 1) {
      state.currentSentenceIndex++;
      showSentence(state.currentSentenceIndex);
    } else {
      // Finished 4 sentences -> Switch to Scene 3
      switchScene(3);
    }
  });

  // ==================== SCENE SWITCHING LOGIC ====================
  function switchScene(sceneNum) {
    state.currentScene = sceneNum;
    [scene1, scene2, scene3].forEach(s => s.classList.remove('active'));

    if (sceneNum === 1) {
      scene1.classList.add('active');
      envelope.classList.remove('open');
      burstContainer.innerHTML = '';
    } else if (sceneNum === 2) {
      scene2.classList.add('active');
      startScene2();
    } else if (sceneNum === 3) {
      scene3.classList.add('active');
      start3DHeartEngine();
    }
  }

  // ==================== SCENE 3: 3D PARTICLE HEART ENGINE ====================
  const heartCanvas = document.getElementById('heart-canvas');
  const hCtx = heartCanvas.getContext('2d');
  let particles = [];
  let heartAnimId = null;
  let heartStartTime = 0;

  function resizeHeartCanvas() {
    const frame = document.querySelector('.mobile-frame');
    heartCanvas.width = frame.clientWidth;
    heartCanvas.height = frame.clientHeight;
  }
  resizeHeartCanvas();

  class Particle3D {
    constructor(tx, ty, tz, color, dir) {
      // 4-Direction Spawning (Top, Right, Bottom, Left)
      const w = heartCanvas.width || 390;
      const h = heartCanvas.height || 800;

      if (dir === 0) { // Top
        this.x = (Math.random() - 0.5) * w * 2.2;
        this.y = -h * 0.8 - Math.random() * 350;
      } else if (dir === 1) { // Right
        this.x = w * 0.8 + Math.random() * 350;
        this.y = (Math.random() - 0.5) * h * 2.2;
      } else if (dir === 2) { // Bottom
        this.x = (Math.random() - 0.5) * w * 2.2;
        this.y = h * 0.8 + Math.random() * 350;
      } else { // Left
        this.x = -w * 0.8 - Math.random() * 350;
        this.y = (Math.random() - 0.5) * h * 2.2;
      }
      this.z = (Math.random() - 0.5) * 600;

      // Target position on 3D Heart surface
      this.tx = tx;
      this.ty = ty;
      this.tz = tz;

      this.color = color;
      // Fixed 0.4px micro dust particle size as requested
      this.size = Math.random() * 0.15 + 0.35; // ~0.4px
      this.alpha = Math.random() * 0.65 + 0.25;
      
      // Interpolation & spiral swirl physics
      this.ease = Math.random() * 0.025 + 0.015;
      this.swirlSpeed = (Math.random() > 0.5 ? 1 : -1) * (Math.random() * 0.03 + 0.02);
    }

    update(time, rotY, rotX, pulse) {
      const targetX = this.tx * pulse;
      const targetY = this.ty * pulse;
      const targetZ = this.tz * pulse;

      const dx = targetX - this.x;
      const dy = targetY - this.y;
      const dz = targetZ - this.z;
      const dist = Math.sqrt(dx * dx + dy * dy);

      // Spiral swirl force while moving inwards from 4 directions
      if (dist > 8) {
        const swirlStrength = Math.min(dist * 0.0025, 0.4);
        const tangentX = -dy * this.swirlSpeed * swirlStrength;
        const tangentY = dx * this.swirlSpeed * swirlStrength;
        
        this.x += dx * this.ease + tangentX;
        this.y += dy * this.ease + tangentY;
      } else {
        this.x += dx * this.ease;
        this.y += dy * this.ease;
      }
      this.z += dz * this.ease;

      // 3D Rotation (around Y and X axes)
      let cosY = Math.cos(rotY);
      let sinY = Math.sin(rotY);
      let x1 = this.x * cosY - this.z * sinY;
      let z1 = this.z * cosY + this.x * sinY;

      let cosX = Math.cos(rotX);
      let sinX = Math.sin(rotX);
      let y1 = this.y * cosX - z1 * sinX;
      let z2 = z1 * cosX + this.y * sinX;

      // Perspective Projection
      const fov = 350;
      const perspective = fov / (fov + z2);

      this.projX = heartCanvas.width / 2 + x1 * perspective;
      this.projY = heartCanvas.height / 2 - 40 + y1 * perspective;
      this.projSize = Math.max(0.35, this.size * perspective);
      this.depthAlpha = Math.max(0.12, Math.min(1, (z2 + 400) / 800)) * this.alpha;
    }

    draw(ctx) {
      ctx.fillStyle = this.color;
      ctx.globalAlpha = this.depthAlpha;
      ctx.beginPath();
      ctx.arc(this.projX, this.projY, this.projSize, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function generate3DHeartParticles() {
    particles = [];
    const count = 10000; // Exactly 3,000 micro dust particles as requested
    const colors = ['#ff1f4b', '#ff4d8d', '#ff7597', '#ffa6c9', '#ffffff', '#ffe0b2'];

    for (let i = 0; i < count; i++) {
      // Parametric 3D Heart surface math
      const t = Math.random() * Math.PI * 2;
      const u = Math.random() * Math.PI - Math.PI / 2;

      // 2D Heart outline equations
      const heartX = 16 * Math.pow(Math.sin(t), 3);
      const heartY = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);

      // Scale for mobile frame ratio - invert Y so heart is right-side up in Canvas 2D
      const scale = 8.5;
      const tx = heartX * scale;
      const ty = -heartY * scale; // Inverted Y axis for correct heart orientation
      const tz = Math.sin(u) * 45; // Depth layer thickness

      const color = colors[Math.floor(Math.random() * colors.length)];
      const dir = i % 4; // 4 directions: Top(0), Right(1), Bottom(2), Left(3)
      particles.push(new Particle3D(tx, ty, tz, color, dir));
    }
  }

  function start3DHeartEngine() {
    resizeHeartCanvas();
    generate3DHeartParticles();
    finalMessageContainer.classList.add('hidden');
    heartStartTime = Date.now();

    if (heartAnimId) cancelAnimationFrame(heartAnimId);
    
    let beatTimer = 0;

    function renderHeart() {
      const elapsed = (Date.now() - heartStartTime) / 1000;
      
      // Clear with dark trail glow
      hCtx.fillStyle = 'rgba(5, 2, 10, 0.25)';
      hCtx.fillRect(0, 0, heartCanvas.width, heartCanvas.height);

      // Beating pulse equation
      const pulse = 1 + 0.06 * Math.pow(Math.sin(elapsed * 3.5), 4);
      const rotY = elapsed * 0.5;
      const rotX = Math.sin(elapsed * 0.6) * 0.12;

      // Heartbeat Sound Effect trigger periodically
      beatTimer += 0.016;
      if (beatTimer > 1.8 && state.currentScene === 3) {
        beatTimer = 0;
        playHeartBeatSFX();
      }

      // Sort by depth (Z-buffer approximation)
      particles.forEach(p => p.update(elapsed, rotY, rotX, pulse));
      particles.sort((a, b) => a.z - b.z);

      // Radial Center Glow
      const glowGrad = hCtx.createRadialGradient(
        heartCanvas.width / 2, heartCanvas.height / 2 - 40, 10,
        heartCanvas.width / 2, heartCanvas.height / 2 - 40, 160
      );
      glowGrad.addColorStop(0, 'rgba(255, 42, 85, 0.25)');
      glowGrad.addColorStop(0.5, 'rgba(255, 77, 141, 0.08)');
      glowGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      hCtx.fillStyle = glowGrad;
      hCtx.beginPath();
      hCtx.arc(heartCanvas.width / 2, heartCanvas.height / 2 - 40, 160, 0, Math.PI * 2);
      hCtx.fill();

      // Render 3D particles
      particles.forEach(p => p.draw(hCtx));

      // Reveal Final Message after 2.8 seconds
      if (elapsed > 2.8 && finalMessageContainer.classList.contains('hidden')) {
        finalMessageContainer.classList.remove('hidden');
      }

      heartAnimId = requestAnimationFrame(renderHeart);
    }

    renderHeart();
  }

  // Replay Button Listener
  replayBtn.addEventListener('click', () => {
    if (state.audioEnabled) {
      playChimeSFX();
    }
    switchScene(1);
  });

});
