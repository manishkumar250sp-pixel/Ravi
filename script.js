let currentSlide = 1;

function goToSlide(slideIndex) {
    const current = document.getElementById(`slide-${currentSlide}`);
    current.classList.remove('active-slide');
    current.classList.add('leaving');

    currentSlide = slideIndex;
    const next = document.getElementById(`slide-${currentSlide}`);
    
    setTimeout(() => {
        current.classList.remove('leaving');
    }, 800);

    next.classList.add('active-slide');
}

document.addEventListener('DOMContentLoaded', () => {
    // Inject motion classes to elements
    document.querySelector('.real-cake-wrapper').classList.add('continuous-float');
    document.querySelectorAll('.glass-card').forEach((el, index) => {
        el.classList.add(index % 2 === 0 ? 'gentle-wobble-1' : 'gentle-wobble-2');
    });

    // ==========================================
    // 1. DYNAMIC NETWORK PARTICLE BACKGROUND
    // ==========================================
    const canvas = document.getElementById('bg-canvas');
    const ctx = canvas.getContext('2d');
    let width, height;

    function resize() {
        width = canvas.width = window.innerWidth;
        height = canvas.height = window.innerHeight;
    }
    window.addEventListener('resize', resize);
    resize();

    // Create glowing networked particles
    const particles = [];
    const numParticles = 70;
    
    for(let i = 0; i < numParticles; i++) {
        particles.push({
            x: Math.random() * width,
            y: Math.random() * height,
            radius: Math.random() * 2 + 1,
            vx: (Math.random() - 0.5) * 1.5,
            vy: (Math.random() - 0.5) * 1.5,
            color: Math.random() > 0.5 ? '#00e5ff' : '#ff007f' // Cyan or Pink
        });
    }

    // Shooting Stars array
    const shootingStars = [];

    function animateBg() {
        ctx.clearRect(0, 0, width, height);
        
        // 1. Draw Network lines
        for (let i = 0; i < numParticles; i++) {
            let p1 = particles[i];
            for (let j = i + 1; j < numParticles; j++) {
                let p2 = particles[j];
                let dx = p1.x - p2.x;
                let dy = p1.y - p2.y;
                let dist = Math.sqrt(dx*dx + dy*dy);
                
                if (dist < 120) {
                    ctx.beginPath();
                    // opacity based on distance
                    ctx.strokeStyle = `rgba(255, 255, 255, ${0.15 - dist / 120 * 0.15})`;
                    ctx.lineWidth = 1;
                    ctx.moveTo(p1.x, p1.y);
                    ctx.lineTo(p2.x, p2.y);
                    ctx.stroke();
                }
            }
        }

        // 2. Draw & Move Particles
        particles.forEach(p => {
            p.x += p.vx;
            p.y += p.vy;
            
            // Bounce off edges smoothly
            if (p.x < 0 || p.x > width) p.vx *= -1;
            if (p.y < 0 || p.y > height) p.vy *= -1;

            ctx.beginPath();
            ctx.arc(p.x, p.y, p.radius, 0, Math.PI*2);
            ctx.fillStyle = p.color;
            ctx.shadowBlur = 10;
            ctx.shadowColor = p.color;
            ctx.fill();
            ctx.shadowBlur = 0;
        });

        // 3. Random Shooting Stars
        if(Math.random() < 0.01) {
            shootingStars.push({
                x: Math.random() * width,
                y: 0, // start at top
                length: Math.random() * 80 + 20,
                speed: Math.random() * 10 + 10,
                vx: (Math.random() - 0.5) * 5, // slight angle
                active: true
            });
        }

        shootingStars.forEach((star, index) => {
            if(!star.active) return;
            ctx.beginPath();
            let grad = ctx.createLinearGradient(star.x, star.y, star.x - star.vx*2, star.y - star.speed*2);
            grad.addColorStop(0, '#ffffff');
            grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
            
            ctx.strokeStyle = grad;
            ctx.lineWidth = 2;
            ctx.moveTo(star.x, star.y);
            
            star.x += star.vx;
            star.y += star.speed; // move fast down
            
            ctx.lineTo(star.x, star.y);
            ctx.stroke();

            // Destroy out of bounds
            if(star.y > height) {
                star.active = false;
            }
        });

        requestAnimationFrame(animateBg);
    }
    animateBg();

    // ==========================================
    // 2. CAKE CUTTING LOGIC
    // ==========================================
    const cutCakeBtn = document.getElementById('cut-cake-btn');
    const wishMessage = document.getElementById('wish-message');
    const cakeLeft = document.getElementById('cake-left');
    const cakeRight = document.getElementById('cake-right');
    const cakeWrapper = document.querySelector('.real-cake-wrapper');
    
    let isCut = false;

    cutCakeBtn.addEventListener('click', () => {
        if (isCut) return;
        
        // Disable floating animation so halves pull apart reliably
        cakeWrapper.classList.remove('continuous-float');

        // Separate halves
        cakeLeft.classList.add('slice-left-anim');
        cakeRight.classList.add('slice-right-anim');
        
        fireExplosion();
        
        cutCakeBtn.style.display = 'none'; 
        isCut = true;

        setTimeout(() => {
            wishMessage.classList.add('show');
        }, 800);
    });

    function fireExplosion() {
        var duration = 4 * 1000;
        var animationEnd = Date.now() + duration;
        var defaults = { 
            startVelocity: 60, 
            spread: 360, 
            ticks: 120, 
            zIndex: 100,
            colors: ['#00e5ff', '#ff007f', '#ffffff', '#f9d423']
        };

        var interval = setInterval(function() {
            var timeLeft = animationEnd - Date.now();
            if (timeLeft <= 0) return clearInterval(interval);

            var particleCount = 80 * (timeLeft / duration);
            confetti(Object.assign({}, defaults, { 
                particleCount,
                origin: { x: 0.5, y: 0.5 }
            }));
        }, 150);
    }
});
