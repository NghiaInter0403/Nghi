/* =========================================================
   SCRIPT.JS - THIỆP MỜI TỐT NGHIỆP NGUYỄN BÉ NGHI
   Interactive Features, Countdown, Audio System, Canvas Effects
   ========================================================= */

document.addEventListener('DOMContentLoaded', () => {
    
    // --- 1. SỰ KIỆN MỞ THIỆP (OPEN ENVELOPE SCREEN) ---
    const envelopeScreen = document.getElementById('envelope-screen');
    const mainContent = document.getElementById('main-content');
    const sealTrigger = document.getElementById('seal-trigger');
    const btnOpenCard = document.getElementById('btn-open-card');

    function openInvitation() {
        if (!envelopeScreen) return;
        
        // Hiệu ứng Fade Out màn hình thiệp đóng
        envelopeScreen.classList.add('fade-out');
        
        // Hiển thị giao diện Landing Page chính
        setTimeout(() => {
            envelopeScreen.style.display = 'none';
            mainContent.classList.remove('hidden');
            
            // Kích hoạt animation xuất hiện
            triggerScrollReveal();
        }, 700);

        // Phát nhạc nền
        playBackgroundMusic();

        // Bắt đầu hiệu ứng Cánh hoa rơi
        initPetalsCanvas();
    }

    if (sealTrigger) sealTrigger.addEventListener('click', openInvitation);
    if (btnOpenCard) btnOpenCard.addEventListener('click', openInvitation);

    // --- 2. HỆ THỐNG ÂM THANH (AUDIO SYSTEM ENGINE) ---
    let audioCtx = null;
    let isPlayingAudio = false;
    let audioBgm = null;
    const toggleAudioBtn = document.getElementById('toggle-audio-btn');

    // Khởi tạo file âm thanh hoặc Audio Synth Lofi nhẹ nhàng
    function initAudioEngine() {
        // Tạo HTML5 Audio element với link audio chill lofi lãng mạn đáng tin cậy
        audioBgm = new Audio('https://cdn.pixabay.com/download/audio/2022/05/27/audio_1808fbf07a.mp3?filename=sweet-lofi-chill-112191.mp3');
        audioBgm.loop = true;
        audioBgm.volume = 0.45;
    }

    function playBackgroundMusic() {
        if (!audioBgm) initAudioEngine();
        
        audioBgm.play().then(() => {
            isPlayingAudio = true;
            updateAudioUI(true);
        }).catch(err => {
            console.log('Audio autoplay prevented, using Web Audio Synth alternative:', err);
            startFallbackSynth();
        });
    }

    function toggleAudio() {
        if (!audioBgm && !audioCtx) initAudioEngine();

        if (isPlayingAudio) {
            if (audioBgm) audioBgm.pause();
            if (audioCtx && audioCtx.state === 'running') audioCtx.suspend();
            isPlayingAudio = false;
            updateAudioUI(false);
        } else {
            if (audioBgm) {
                audioBgm.play().catch(() => startFallbackSynth());
            } else if (audioCtx) {
                audioCtx.resume();
            }
            isPlayingAudio = true;
            updateAudioUI(true);
        }
    }

    function updateAudioUI(playing) {
        if (!toggleAudioBtn) return;
        if (playing) {
            toggleAudioBtn.classList.remove('paused');
        } else {
            toggleAudioBtn.classList.add('paused');
        }
    }

    if (toggleAudioBtn) {
        toggleAudioBtn.addEventListener('click', toggleAudio);
    }

    // Web Audio API Fallback Synthesizer nếu file MP3 không load được
    function startFallbackSynth() {
        try {
            const AudioContext = window.AudioContext || window.webkitAudioContext;
            if (!AudioContext) return;
            audioCtx = new AudioContext();
            
            // Lặp lại giai điệu Arpeggio nhẹ nhàng
            const notes = [261.63, 329.63, 392.00, 523.25, 440.00, 349.23];
            let noteIdx = 0;

            setInterval(() => {
                if (!isPlayingAudio || audioCtx.state !== 'running') return;
                
                const osc = audioCtx.createOscillator();
                const gain = audioCtx.createGain();
                
                osc.type = 'sine';
                osc.frequency.setValueAtTime(notes[noteIdx], audioCtx.currentTime);
                noteIdx = (noteIdx + 1) % notes.length;
                
                gain.gain.setValueAtTime(0.05, audioCtx.currentTime);
                gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 1.2);
                
                osc.connect(gain);
                gain.connect(audioCtx.destination);
                
                osc.start();
                osc.stop(audioCtx.currentTime + 1.2);
            }, 800);
            
            isPlayingAudio = true;
            updateAudioUI(true);
        } catch (e) {
            console.log('Web Audio failed', e);
        }
    }

    // --- 3. ĐỒNG HỒ ĐẾM NGƯỢC (COUNTDOWN TIMER) ---
    // Mốc thời gian tốt nghiệp: 28/08/2026 09:00:00
    const targetDate = new Date('2026-08-28T09:00:00+07:00').getTime();

    const daysEl = document.getElementById('days');
    const hoursEl = document.getElementById('hours');
    const minutesEl = document.getElementById('minutes');
    const secondsEl = document.getElementById('seconds');
    const timerDisplay = document.getElementById('timer-display');
    const passedMsg = document.getElementById('graduation-passed-msg');

    function updateCountdown() {
        const now = new Date().getTime();
        const difference = targetDate - now;

        if (difference <= 0) {
            if (timerDisplay) timerDisplay.classList.add('hidden');
            if (passedMsg) passedMsg.classList.remove('hidden');
            return;
        }

        const days = Math.floor(difference / (1000 * 60 * 60 * 24));
        const hours = Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((difference % (1000 * 60)) / 1000);

        if (daysEl) daysEl.textContent = String(days).padStart(2, '0');
        if (hoursEl) hoursEl.textContent = String(hours).padStart(2, '0');
        if (minutesEl) minutesEl.textContent = String(minutes).padStart(2, '0');
        if (secondsEl) secondsEl.textContent = String(seconds).padStart(2, '0');
    }

    // Chạy countdown ngay và lặp lại mỗi giây
    updateCountdown();
    setInterval(updateCountdown, 1000);

    // --- 4. HIỆU ỨNG CUỘN TRANG (SCROLL REVEAL OBSERVER) ---
    function triggerScrollReveal() {
        const revealElements = document.querySelectorAll('.reveal-up');

        const observerOptions = {
            threshold: 0.15,
            rootMargin: '0px 0px -50px 0px'
        };

        const observer = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('active');
                    observer.unobserve(entry.target);
                }
            });
        }, observerOptions);

        revealElements.forEach(el => observer.observe(el));
    }

    // --- 5. CANVAS HIỆU ỨNG CÁNH HOA ANH ĐÀO & SPARKLES ---
    function initPetalsCanvas() {
        const canvas = document.getElementById('petals-canvas');
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        let width = (canvas.width = window.innerWidth);
        let height = (canvas.height = window.innerHeight);

        window.addEventListener('resize', () => {
            width = canvas.width = window.innerWidth;
            height = canvas.height = window.innerHeight;
        });

        // Danh sách cánh hoa
        const petals = [];
        const petalCount = 28;

        class Petal {
            constructor() {
                this.reset();
            }

            reset() {
                this.x = Math.random() * width;
                this.y = Math.random() * -height;
                this.size = Math.random() * 8 + 6;
                this.speedY = Math.random() * 1.2 + 0.6;
                this.speedX = Math.random() * 0.8 - 0.4;
                this.rotation = Math.random() * 360;
                this.rotationSpeed = Math.random() * 2 - 1;
                this.opacity = Math.random() * 0.6 + 0.3;
                this.color = Math.random() > 0.3 ? '#f8c8d8' : '#e86f88';
            }

            update() {
                this.y += this.speedY;
                this.x += Math.sin(this.y * 0.01) + this.speedX;
                this.rotation += this.rotationSpeed;

                if (this.y > height + 20) {
                    this.reset();
                }
            }

            draw() {
                ctx.save();
                ctx.translate(this.x, this.y);
                ctx.rotate((this.rotation * Math.PI) / 180);
                ctx.globalAlpha = this.opacity;
                ctx.fillStyle = this.color;

                // Vẽ hình cánh hoa oval xinh xắn
                ctx.beginPath();
                ctx.ellipse(0, 0, this.size, this.size / 2, 0, 0, Math.PI * 2);
                ctx.fill();

                ctx.restore();
            }
        }

        for (let i = 0; i < petalCount; i++) {
            petals.push(new Petal());
        }

        function animatePetals() {
            ctx.clearRect(0, 0, width, height);
            petals.forEach(p => {
                p.update();
                p.draw();
            });
            requestAnimationFrame(animatePetals);
        }

        animatePetals();
    }
});
