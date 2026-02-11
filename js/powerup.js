class PowerUp extends Entity {
    constructor(gameWidth, gameHeight) {
        const radius = 15;
        const x = Utils.random(radius, gameWidth - radius);
        const y = Utils.random(radius, gameHeight - radius);
        super(x, y, radius, 0); // Stationary (speed 0)

        this.types = ['INVINCIBLE', 'SPEED', 'BLOODLUST', 'OVERGROW', 'VORTEX'];
        this.type = this.types[Math.floor(Math.random() * this.types.length)];

        // Visual properties
        this.pulse = 0;

        switch (this.type) {
            case 'INVINCIBLE':
                this.color = '#ffd700'; // Gold
                this.symbol = '★';
                break;
            case 'SPEED':
                this.color = '#9c27b0'; // Purple
                this.symbol = '⚡';
                break;
            case 'BLOODLUST':
                this.color = '#f44336'; // Red
                this.symbol = '⚔'; // Swords? Or Skull? Let's use Skull or Drop
                this.symbol = '☠';
                break;
            case 'OVERGROW':
                this.color = '#4caf50'; // Green
                this.symbol = '▲';
                break;
            case 'VORTEX':
                this.color = '#03a9f4'; // Light Blue
                this.symbol = '◎';
                break;
        }

        // Timer for despawn (optional, e.g., 10 seconds lifespan)
        this.lifespan = 10000;
        this.lifeTimer = 0;
    }

    update(deltaTime) {
        // Pulse animation
        this.pulse += deltaTime * 5;

        // Despawn logic
        this.lifeTimer += deltaTime * 1000;
        if (this.lifeTimer > this.lifespan) {
            this.markedForDeletion = true;
        }
    }

    drawBody(ctx) {
        // Glowing Orb
        const glow = Math.sin(this.pulse) * 5 + 10;

        ctx.save();
        ctx.shadowBlur = glow;
        ctx.shadowColor = this.color;

        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
        ctx.fill();

        // Symbol
        ctx.shadowBlur = 0; // Reset for text
        ctx.fillStyle = 'white';
        ctx.font = '20px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(this.symbol, 0, 2); // Slight offset for vertically centering

        ctx.restore();

        // Ring
        ctx.strokeStyle = 'white';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, this.radius + 2 + Math.sin(this.pulse) * 2, 0, Math.PI * 2);
        ctx.stroke();
    }
}
