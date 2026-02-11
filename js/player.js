class Player extends Entity {
    constructor(x, y) {
        super(x, y, 15, 200);
        this.targetX = x;
        this.targetY = y;
        this.color = '#ff9800'; // Orange
        this.color2 = '#ffffff'; // White stripes
        this.color3 = '#000000'; // Black outlines

        this.powerUps = {}; // { TYPE: timeRemaining }
        // Default radius to revert to after Overgrow
        this.originalRadius = this.radius;
    }

    activatePowerUp(type) {
        let duration = 0;
        switch (type) {
            case 'INVINCIBLE': duration = 7000; break;
            case 'SPEED': duration = 5000; break;
            case 'BLOODLUST': duration = 3000; break;
            case 'OVERGROW': duration = 8000; break;
            case 'VORTEX': duration = 5000; break;
        }
        this.powerUps[type] = duration;

        // Immediate effects
        if (type === 'OVERGROW') {
            this.originalRadius = this.radius; // Store current size
            this.radius *= 1.2; // Grow 20%
        }
    }

    update(deltaTime, input, keys) {
        // PowerUp Updates
        for (const type in this.powerUps) {
            this.powerUps[type] -= deltaTime * 1000;
            if (this.powerUps[type] <= 0) {
                // End effect logic
                if (type === 'OVERGROW') {
                    // Lose 15% after duration. 
                    this.radius *= 0.85;
                }
                delete this.powerUps[type];
            }
        }

        // Apply Speed Buff
        let currentSpeed = this.speed;
        if (this.powerUps['SPEED']) currentSpeed *= 3;

        // Keyboard control overrides mouse follow if any key is pressed
        if (keys && (keys.up || keys.down || keys.left || keys.right)) {
            this.vx = 0;
            this.vy = 0;
            if (keys.up) this.vy -= currentSpeed;
            if (keys.down) this.vy += currentSpeed;
            if (keys.left) this.vx -= currentSpeed;
            if (keys.right) this.vx += currentSpeed;

            // Update target to current position so mouse doesn't snap back immediately
            this.targetX = this.x;
            this.targetY = this.y;
            input.x = this.x;
            input.y = this.y;

            // Normalize diagonal speed
            if (this.vx !== 0 && this.vy !== 0) {
                this.vx *= 0.7071;
                this.vy *= 0.7071;
            }
        } else {
            // Mouse/Touch follow
            const dx = input.x - this.x;
            const dy = input.y - this.y;
            const dist = Math.sqrt(dx * dx + dy * dy);

            if (dist > 5) { // Increased threshold slightly to stop jitter
                this.vx = (dx / dist) * currentSpeed;
                this.vy = (dy / dist) * currentSpeed;
            } else {
                this.vx = 0;
                this.vy = 0;
            }
        }

        super.update(deltaTime);
    }

    grow(amount) {
        this.radius += amount;
    }

    drawBody(ctx) {
        // Draw Aura for PowerUps
        ctx.save();

        if (this.powerUps['INVINCIBLE']) {
            ctx.shadowBlur = 20;
            ctx.shadowColor = 'gold'; // Yellow
            ctx.strokeStyle = 'gold';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(0, 0, this.radius + 5, 0, Math.PI * 2);
            ctx.stroke();
        }

        if (this.powerUps['SPEED']) {
            ctx.shadowBlur = 20;
            ctx.shadowColor = '#9c27b0'; // Purple
            ctx.strokeStyle = '#9c27b0';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(0, 0, this.radius + 8, 0, Math.PI * 2);
            ctx.stroke();
        }

        if (this.powerUps['BLOODLUST']) {
            ctx.shadowBlur = 20;
            ctx.shadowColor = 'red';
            ctx.strokeStyle = 'red';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(0, 0, this.radius + 11, 0, Math.PI * 2);
            ctx.stroke();
        }

        if (this.powerUps['OVERGROW']) {
            ctx.shadowBlur = 20;
            ctx.shadowColor = '#4caf50'; // Green
            ctx.strokeStyle = '#4caf50';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(0, 0, this.radius + 14, 0, Math.PI * 2);
            ctx.stroke();
        }

        if (this.powerUps['VORTEX']) {
            ctx.shadowBlur = 20;
            ctx.shadowColor = '#03a9f4'; // Blue
            ctx.strokeStyle = '#03a9f4';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(0, 0, this.radius + 17, 0, Math.PI * 2);
            ctx.stroke();
        }

        ctx.restore();

        const tailWag = Math.sin(this.age * 15) * 5;
        const finWag = Math.sin(this.age * 20) * 0.2;

        // Draw Clownfish

        // Body (Orange)
        ctx.fillStyle = this.color;

        // Visual tweak: if Bloodlust, maybe turn red?
        if (this.powerUps['BLOODLUST']) ctx.fillStyle = '#ff5252';

        ctx.beginPath();
        // Ellipse body
        ctx.ellipse(0, 0, this.radius, this.radius * 0.6, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = this.color3;
        ctx.stroke();

        // White Stripes (Vertical Clipping)
        ctx.save();
        ctx.beginPath();
        ctx.ellipse(0, 0, this.radius, this.radius * 0.6, 0, 0, Math.PI * 2);
        ctx.clip();

        ctx.fillStyle = this.color2;
        // Stripe 1 (Head)
        ctx.beginPath();
        ctx.rect(this.radius * 0.3, -this.radius, this.radius * 0.3, this.radius * 2);
        ctx.fill();
        ctx.stroke();

        // Stripe 2 (Tail)
        ctx.beginPath();
        ctx.rect(-this.radius * 0.5, -this.radius, this.radius * 0.3, this.radius * 2);
        ctx.fill();
        ctx.stroke();

        ctx.restore();

        // Tail
        ctx.fillStyle = this.color;
        if (this.powerUps['BLOODLUST']) ctx.fillStyle = '#ff5252';

        ctx.beginPath();
        ctx.moveTo(-this.radius * 0.8, 0);
        ctx.lineTo(-this.radius * 1.3, -this.radius * 0.4 + tailWag);
        ctx.lineTo(-this.radius * 1.3, this.radius * 0.4 + tailWag);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Side Fin
        ctx.save();
        ctx.rotate(finWag);
        ctx.fillStyle = this.color;
        if (this.powerUps['BLOODLUST']) ctx.fillStyle = '#ff5252';

        ctx.beginPath();
        ctx.ellipse(0, 5, this.radius * 0.3, this.radius * 0.15, Math.PI / 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();

        // Eye
        ctx.fillStyle = 'white';
        ctx.beginPath();
        ctx.arc(this.radius * 0.5, -this.radius * 0.1, this.radius * 0.15, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = 'black';
        ctx.beginPath();
        ctx.arc(this.radius * 0.55, -this.radius * 0.1, this.radius * 0.07, 0, Math.PI * 2);
        ctx.fill();
    }
}
