class Background {
    constructor(width, height) {
        this.width = width;
        this.height = height;
        this.bubbles = [];
        this.timer = 0;
        this.interval = 200;
    }

    update(deltaTime) {
        if (this.timer > this.interval) {
            this.addBubble();
            this.timer = 0;
        } else {
            this.timer += deltaTime * 1000;
        }

        this.bubbles.forEach(bubble => bubble.update(deltaTime));
        this.bubbles = this.bubbles.filter(b => !b.markedForDeletion);
    }

    draw(ctx) {
        this.bubbles.forEach(bubble => bubble.draw(ctx));
    }

    addBubble() {
        this.bubbles.push(new Bubble(this.width, this.height));
    }

    resize(w, h) {
        this.width = w;
        this.height = h;
    }
}

class Bubble {
    constructor(gameWidth, gameHeight) {
        this.gameHeight = gameHeight;
        this.x = Math.random() * gameWidth;
        this.y = gameHeight + Math.random() * 100;
        this.radius = Math.random() * 15 + 5;
        this.speed = Math.random() * 50 + 20;
        this.markedForDeletion = false;
        this.wobble = Math.random() * Math.PI * 2;
    }

    update(deltaTime) {
        this.y -= this.speed * deltaTime;
        this.x += Math.sin(this.wobble) * 0.5;
        this.wobble += deltaTime * 2;

        if (this.y < -this.radius) {
            this.markedForDeletion = true;
        }
    }

    draw(ctx) {
        ctx.save();
        ctx.globalAlpha = 0.3;
        ctx.strokeStyle = 'white';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.stroke();

        // Shine
        ctx.beginPath();
        ctx.arc(this.x - this.radius * 0.3, this.y - this.radius * 0.3, this.radius * 0.2, 0, Math.PI * 2);
        ctx.fillStyle = 'white';
        ctx.fill();

        ctx.restore();
    }
}
