class Entity {
    constructor(x, y, radius, speed) {
        this.x = x;
        this.y = y;
        this.radius = radius;
        this.speed = speed;
        this.vx = 0;
        this.vy = 0;
        this.markedForDeletion = false;
        this.flip = false; // true = facing left (if we draw them facing right by default)
        // Actually, let's standardize: 
        // procedural drawing usually faces RIGHT (0 radians). 
        // If moving LEFT (vx < 0), we flip.

        this.age = 0; // For animation (tail wagging)
        this.color = 'hsl(' + Math.random() * 360 + ', 70%, 50%)'; // Default color
    }

    update(deltaTime) {
        this.x += this.vx * deltaTime;
        this.y += this.vy * deltaTime;
        this.age += deltaTime * 10; // Animation speed

        // Determine flip state
        if (this.vx > 0) this.flip = false; // Moving right, face right
        if (this.vx < 0) this.flip = true;  // Moving left, face left (flip horizontally)
    }

    draw(ctx) {
        ctx.save();
        ctx.translate(this.x, this.y);

        // If we want to flip, we scale(-1, 1).
        // Since we draw facing RIGHT by default:
        if (this.flip) {
            ctx.scale(-1, 1);
        }

        this.drawBody(ctx);

        ctx.restore();

        // Debug collision circle (optional)
        // ctx.beginPath(); ctx.strokeStyle = 'white'; ctx.arc(this.x, this.y, this.radius, 0, Math.PI*2); ctx.stroke();
    }

    drawBody(ctx) {
        // Fallback or override me
        ctx.beginPath();
        ctx.fillStyle = this.color;
        ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
        ctx.fill();
    }
}
