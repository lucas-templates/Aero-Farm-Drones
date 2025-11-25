// Drone Swarm Animation
class Drone {
    constructor(container) {
        this.container = container;
        this.x = Math.random() * (container.offsetWidth - 40);
        this.y = Math.random() * (container.offsetHeight - 40);
        this.vx = (Math.random() - 0.5) * 2;
        this.vy = (Math.random() - 0.5) * 2;
        this.rotation = Math.random() * 360;
        this.rotationSpeed = (Math.random() - 0.5) * 5;
        this.element = this.createDroneElement();
        container.appendChild(this.element);
    }

    createDroneElement() {
        const drone = document.createElement('div');
        drone.className = 'drone';
        drone.innerHTML = `
            <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
                <!-- Drone body -->
                <circle cx="50" cy="50" r="20" fill="#FF9800" opacity="0.9"/>
                <circle cx="50" cy="50" r="12" fill="#9C27B0"/>
                <!-- Propellers -->
                <circle cx="30" cy="30" r="8" fill="#87CEEB" opacity="0.7"/>
                <circle cx="70" cy="30" r="8" fill="#87CEEB" opacity="0.7"/>
                <circle cx="30" cy="70" r="8" fill="#87CEEB" opacity="0.7"/>
                <circle cx="70" cy="70" r="8" fill="#87CEEB" opacity="0.7"/>
                <!-- Seedling -->
                <path d="M 50 60 L 45 75 L 50 70 L 55 75 Z" fill="#388E3C"/>
                <line x1="50" y1="60" x2="50" y2="75" stroke="#388E3C" stroke-width="2"/>
            </svg>
        `;
        return drone;
    }

    update() {
        // Update position
        this.x += this.vx;
        this.y += this.vy;
        this.rotation += this.rotationSpeed;

        // Bounce off walls
        if (this.x <= 0 || this.x >= this.container.offsetWidth - 40) {
            this.vx *= -1;
        }
        if (this.y <= 0 || this.y >= this.container.offsetHeight - 40) {
            this.vy *= -1;
        }

        // Keep within bounds
        this.x = Math.max(0, Math.min(this.container.offsetWidth - 40, this.x));
        this.y = Math.max(0, Math.min(this.container.offsetHeight - 40, this.y));

        // Apply rotation based on movement direction
        const angle = Math.atan2(this.vy, this.vx) * (180 / Math.PI);
        this.element.style.transform = `translate(${this.x}px, ${this.y}px) rotate(${angle + 90}deg)`;
    }
}

// Initialize drone swarm
function initDroneSwarm() {
    const container = document.getElementById('droneSwarm');
    if (!container) return;

    const drones = [];
    const droneCount = 8;

    for (let i = 0; i < droneCount; i++) {
        drones.push(new Drone(container));
    }

    // Animation loop
    function animate() {
        drones.forEach(drone => drone.update());
        requestAnimationFrame(animate);
    }

    animate();

    // Handle window resize
    window.addEventListener('resize', () => {
        drones.forEach(drone => {
            drone.x = Math.min(drone.x, container.offsetWidth - 40);
            drone.y = Math.min(drone.y, container.offsetHeight - 40);
        });
    });
}

// Field Simulation Canvas
class FieldSimulation {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        if (!this.canvas) return;

        this.ctx = this.canvas.getContext('2d');
        this.setupCanvas();
        this.crops = [];
        this.drones = [];
        this.initCrops();
        this.initDrones();
        this.animate();
    }

    setupCanvas() {
        const container = this.canvas.parentElement;
        this.canvas.width = container.offsetWidth;
        this.canvas.height = 400;
    }

    initCrops() {
        const rows = 8;
        const cols = 12;
        const spacingX = this.canvas.width / (cols + 1);
        const spacingY = this.canvas.height / (rows + 1);

        for (let row = 0; row < rows; row++) {
            for (let col = 0; col < cols; col++) {
                this.crops.push({
                    x: spacingX * (col + 1),
                    y: spacingY * (row + 1),
                    growth: Math.random() * 0.5 + 0.3,
                    health: 0.7 + Math.random() * 0.3
                });
            }
        }
    }

    initDrones() {
        for (let i = 0; i < 3; i++) {
            this.drones.push({
                x: Math.random() * this.canvas.width,
                y: Math.random() * this.canvas.height,
                vx: (Math.random() - 0.5) * 2,
                vy: (Math.random() - 0.5) * 2,
                angle: Math.random() * Math.PI * 2,
                targetCrop: Math.floor(Math.random() * this.crops.length)
            });
        }
    }

    drawCrop(x, y, growth, health) {
        const size = 8 + growth * 12;
        const greenIntensity = Math.floor(56 + health * 100);
        const color = `rgb(56, ${greenIntensity}, 60)`;

        // Stem
        this.ctx.fillStyle = color;
        this.ctx.fillRect(x - 2, y, 4, size);

        // Leaves
        this.ctx.beginPath();
        this.ctx.arc(x - 5, y + size * 0.3, size * 0.4, 0, Math.PI * 2);
        this.ctx.fill();
        this.ctx.beginPath();
        this.ctx.arc(x + 5, y + size * 0.3, size * 0.4, 0, Math.PI * 2);
        this.ctx.fill();
        this.ctx.beginPath();
        this.ctx.arc(x, y + size * 0.6, size * 0.5, 0, Math.PI * 2);
        this.ctx.fill();
    }

    drawDrone(x, y, angle) {
        this.ctx.save();
        this.ctx.translate(x, y);
        this.ctx.rotate(angle);

        // Body
        this.ctx.fillStyle = '#FF9800';
        this.ctx.beginPath();
        this.ctx.arc(0, 0, 12, 0, Math.PI * 2);
        this.ctx.fill();

        // Center
        this.ctx.fillStyle = '#9C27B0';
        this.ctx.beginPath();
        this.ctx.arc(0, 0, 6, 0, Math.PI * 2);
        this.ctx.fill();

        // Propellers
        this.ctx.fillStyle = '#87CEEB';
        this.ctx.globalAlpha = 0.7;
        this.ctx.beginPath();
        this.ctx.arc(-15, -15, 5, 0, Math.PI * 2);
        this.ctx.fill();
        this.ctx.beginPath();
        this.ctx.arc(15, -15, 5, 0, Math.PI * 2);
        this.ctx.fill();
        this.ctx.beginPath();
        this.ctx.arc(-15, 15, 5, 0, Math.PI * 2);
        this.ctx.fill();
        this.ctx.beginPath();
        this.ctx.arc(15, 15, 5, 0, Math.PI * 2);
        this.ctx.fill();
        this.ctx.globalAlpha = 1.0;

        this.ctx.restore();
    }

    drawField() {
        // Draw field background
        const gradient = this.ctx.createLinearGradient(0, 0, 0, this.canvas.height);
        gradient.addColorStop(0, 'rgba(135, 206, 235, 0.4)');
        gradient.addColorStop(1, 'rgba(56, 142, 60, 0.3)');
        this.ctx.fillStyle = gradient;
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        // Draw grid lines
        this.ctx.strokeStyle = 'rgba(56, 142, 60, 0.2)';
        this.ctx.lineWidth = 1;
        const rows = 8;
        const cols = 12;
        const spacingX = this.canvas.width / (cols + 1);
        const spacingY = this.canvas.height / (rows + 1);

        for (let i = 1; i <= cols; i++) {
            this.ctx.beginPath();
            this.ctx.moveTo(spacingX * i, 0);
            this.ctx.lineTo(spacingX * i, this.canvas.height);
            this.ctx.stroke();
        }

        for (let i = 1; i <= rows; i++) {
            this.ctx.beginPath();
            this.ctx.moveTo(0, spacingY * i);
            this.ctx.lineTo(this.canvas.width, spacingY * i);
            this.ctx.stroke();
        }
    }

    animate() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        this.drawField();

        // Update and draw crops
        this.crops.forEach(crop => {
            crop.growth = Math.min(1, crop.growth + 0.001);
            crop.health = Math.min(1, crop.health + 0.0005);
            this.drawCrop(crop.x, crop.y, crop.growth, crop.health);
        });

        // Update and draw drones
        this.drones.forEach((drone, index) => {
            // Move towards target crop
            const target = this.crops[drone.targetCrop];
            const dx = target.x - drone.x;
            const dy = target.y - drone.y;
            const distance = Math.sqrt(dx * dx + dy * dy);

            if (distance > 5) {
                drone.vx = (dx / distance) * 1.5;
                drone.vy = (dy / distance) * 1.5;
            } else {
                // Reached target, pick new one
                drone.targetCrop = Math.floor(Math.random() * this.crops.length);
                // Improve crop health when drone visits
                target.health = Math.min(1, target.health + 0.1);
            }

            drone.x += drone.vx;
            drone.y += drone.vy;
            drone.angle = Math.atan2(drone.vy, drone.vx);

            // Keep drones in bounds
            drone.x = Math.max(20, Math.min(this.canvas.width - 20, drone.x));
            drone.y = Math.max(20, Math.min(this.canvas.height - 20, drone.y));

            this.drawDrone(drone.x, drone.y, drone.angle);
        });

        requestAnimationFrame(() => this.animate());
    }
}

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    initDroneSwarm();
    new FieldSimulation('fieldCanvas');

    // Smooth scroll for navigation links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });

    // Handle window resize for canvas
    window.addEventListener('resize', () => {
        const simulation = window.fieldSimulation;
        if (simulation) {
            simulation.setupCanvas();
        }
    });
});

