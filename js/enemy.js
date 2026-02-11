
class Enemy extends Entity {
    constructor(gameWidth, gameHeight, playerSize) {
        // 1. Randomize Type
        const types = ['standard', 'spiky', 'round', 'long'];
        const type = types[Math.floor(Math.random() * types.length)];

        // 2. Size & Position
        // Size depends on player size to ensure playable mix
        // We want some smaller (edible), some bigger (dangerous)
        const sizeRatio = Utils.random(0.3, 1.5);
        const radius = Math.max(10, playerSize * sizeRatio);

        // 3. Speed & Direction
        const isLeft = Math.random() > 0.5;
        let x, vx;
        // Variable speed based on type and random factor
        let baseSpeed = Utils.random(50, 150);

        if (type === 'fast') baseSpeed *= 1.5; // If we had a fast type
        if (type === 'round') baseSpeed *= 0.7; // Tanky/Slow
        if (type === 'long') baseSpeed *= 1.3; // Slinky/Fast

        if (isLeft) {
            x = -radius - 10;
            vx = baseSpeed;
        } else {
            x = gameWidth + radius + 10;
            vx = -baseSpeed;
        }

        const y = Utils.random(radius, gameHeight - radius);

        super(x, y, radius, baseSpeed);
        this.vx = vx;
        this.type = type;

        // 4. Visual Properties (Procedural)
        this.hue = Math.random() * 360;
        this.saturation = Utils.random(60, 100);
        this.lightness = Utils.random(40, 60);
        this.color = `hsl(${this.hue}, ${this.saturation}%, ${this.lightness}%)`;

        // Secondary color for details
        this.color2 = `hsl(${this.hue}, ${this.saturation}%, ${this.lightness - 20}%)`;
        this.finColor = `hsl(${this.hue}, ${this.saturation - 20}%, ${this.lightness + 10}%)`;
    }

    update(deltaTime, gameWidth) {
        super.update(deltaTime);

        // Remove if off screen
        if ((this.vx > 0 && this.x > gameWidth + this.radius) ||
            (this.vx < 0 && this.x < -this.radius)) {
            this.markedForDeletion = true;
        }
    }

    drawBody(ctx) {
        // Common oscillation for animation
        const tailWag = Math.sin(this.age * 5) * 5;
        const finWag = Math.sin(this.age * 10) * 0.1;

        ctx.fillStyle = this.color;
        ctx.strokeStyle = this.color2;
        ctx.lineWidth = 2;

        switch (this.type) {
            case 'standard':
                this.drawStandardFish(ctx, tailWag, finWag);
                break;
            case 'spiky':
                this.drawSpikyFish(ctx, tailWag, finWag);
                break;
            case 'round':
                this.drawRoundFish(ctx, tailWag, finWag);
                break;
            case 'long':
                this.drawLongFish(ctx, tailWag, finWag);
                break;
            default:
                this.drawStandardFish(ctx, tailWag, finWag);
        }
    }

    drawStandardFish(ctx, tailWag, finWag) {
        // Body (Oval-ish)
        ctx.beginPath();
        ctx.ellipse(0, 0, this.radius, this.radius * 0.6, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Tail
        ctx.beginPath();
        ctx.moveTo(-this.radius + 5, 0);
        ctx.lineTo(-this.radius - 10, -10 + tailWag);
        ctx.lineTo(-this.radius - 10, 10 + tailWag);
        ctx.closePath();
        ctx.fillStyle = this.finColor;
        ctx.fill();
        ctx.stroke();

        // Side Fin
        ctx.beginPath();
        ctx.save();
        ctx.rotate(finWag);
        ctx.ellipse(0, 5, this.radius * 0.3, this.radius * 0.15, Math.PI / 4, 0, Math.PI * 2);
        ctx.restore();
        ctx.fillStyle = this.finColor;
        ctx.fill();
        ctx.stroke();

        // Eye
        this.drawEye(ctx, this.radius * 0.4, -this.radius * 0.2, this.radius * 0.15);
    }

    drawSpikyFish(ctx, tailWag, finWag) {
        // Body (Diamond/Rhombus shape)
        ctx.beginPath();
        ctx.moveTo(this.radius, 0); // Nose
        ctx.lineTo(0, -this.radius * 0.7); // Top
        ctx.lineTo(-this.radius * 0.8, 0); // Tail start
        ctx.lineTo(0, this.radius * 0.7); // Bottom
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Spikes (Top)
        ctx.beginPath();
        ctx.moveTo(0, -this.radius * 0.7);
        ctx.lineTo(-10, -this.radius * 1.2);
        ctx.lineTo(-20, -this.radius * 0.5);
        ctx.fillStyle = this.finColor;
        ctx.fill();
        ctx.stroke();

        // Tail (Forked)
        ctx.beginPath();
        ctx.moveTo(-this.radius * 0.8, 0);
        ctx.lineTo(-this.radius * 1.4, -this.radius * 0.5 + tailWag);
        ctx.lineTo(-this.radius * 1.2, 0 + tailWag);
        ctx.lineTo(-this.radius * 1.4, this.radius * 0.5 + tailWag);
        ctx.closePath();
        ctx.fillStyle = this.finColor;
        ctx.fill();
        ctx.stroke();

        // Eye (Aggressive)
        this.drawEye(ctx, this.radius * 0.3, -this.radius * 0.1, this.radius * 0.12);

        // Teeth/Mouth
        ctx.beginPath();
        ctx.moveTo(this.radius * 0.5, 0);
        ctx.lineTo(this.radius, 0);
        ctx.stroke();
    }

    drawRoundFish(ctx, tailWag, finWag) {
        // Body (Perfect circle, puffer-like)
        ctx.beginPath();
        ctx.arc(0, 0, this.radius * 0.9, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Spikes/Pimples on body
        ctx.fillStyle = this.color2;
        for (let i = 0; i < 8; i++) {
            const angle = (i / 8) * Math.PI * 2;
            const r = this.radius * 0.7;
            ctx.beginPath();
            ctx.arc(Math.cos(angle) * r, Math.sin(angle) * r, 3, 0, Math.PI * 2);
            ctx.fill();
        }

        // Small fins
        const finOffset = Math.sin(this.age * 15) * 5;
        // Top
        ctx.beginPath();
        ctx.moveTo(-10, -this.radius * 0.8);
        ctx.quadraticCurveTo(0, -this.radius * 1.2, 10, -this.radius * 0.8);
        ctx.fillStyle = this.finColor;
        ctx.fill();
        ctx.stroke();

        // Tail (Stubby)
        ctx.beginPath();
        ctx.moveTo(-this.radius * 0.9, 0);
        ctx.quadraticCurveTo(-this.radius * 1.3, -10 + tailWag, -this.radius * 1.3, 10 + tailWag);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Eye (Big cute or dull)
        this.drawEye(ctx, this.radius * 0.3, -this.radius * 0.1, this.radius * 0.2);
    }

    drawLongFish(ctx, tailWag, finWag) {
        // Body (Elongated capsule)
        // Simulate wavy movement for whole body if possible, or just draw ellipse

        // Let's make it wiggle a bit along current path? 
        // Simple scale stretching
        ctx.beginPath();
        ctx.ellipse(0, 0, this.radius * 1.5, this.radius * 0.4, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Dorsal Fin (Long)
        ctx.beginPath();
        ctx.moveTo(this.radius * 0.5, -this.radius * 0.4);
        ctx.lineTo(-this.radius * 0.8, -this.radius * 0.4);
        ctx.lineTo(-this.radius * 1.0, -this.radius * 0.1);
        ctx.fillStyle = this.finColor;
        ctx.fill();
        ctx.stroke();

        // Tail (Eel like)
        ctx.beginPath();
        ctx.moveTo(-this.radius * 1.5, 0);
        ctx.lineTo(-this.radius * 2.0, -5 + tailWag);
        ctx.lineTo(-this.radius * 2.0, 5 + tailWag);
        ctx.closePath();
        ctx.fillStyle = this.finColor;
        ctx.fill();
        ctx.stroke();

        // Eye
        this.drawEye(ctx, this.radius * 1.0, -this.radius * 0.1, this.radius * 0.1);
    }

    drawEye(ctx, x, y, size) {
        ctx.fillStyle = 'white';
        ctx.beginPath();
        ctx.arc(x, y, size, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = 'black';
        ctx.beginPath();
        ctx.arc(x + size * 0.3, y, size * 0.4, 0, Math.PI * 2);
        ctx.fill();

        // Shine
        ctx.fillStyle = 'white';
        ctx.beginPath();
        ctx.arc(x + size * 0.4, y - size * 0.2, size * 0.15, 0, Math.PI * 2);
        ctx.fill();
    }
}
