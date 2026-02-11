

class Game {
    constructor(canvasWidth, canvasHeight) {
        this.width = canvasWidth;
        this.height = canvasHeight;
        this.player = null;
        this.enemies = [];
        this.powerUps = [];
        this.score = 0;
        this.gameOver = false;
        this.won = false;
        this.winningSize = 300; // Increased to 300

        this.enemyTimer = 0;
        this.enemyInterval = 1500;

        this.powerUpTimer = 0;
        this.powerUpInterval = 10000; // spawn every 10s

        this.input = { x: this.width / 2, y: this.height / 2 };
        this.keys = {
            up: false,
            down: false,
            left: false,
            right: false
        };

        this.ui = {
            score: document.getElementById('score'),
            size: document.getElementById('size'),
            finalScore: document.getElementById('final-score'),
            winScore: document.getElementById('win-score'),
            start: document.getElementById('start-screen'),
            gameOver: document.getElementById('game-over-screen'),
            win: document.getElementById('win-screen'),
            hud: document.getElementById('hud')
        };

        this.state = 'MENU'; // MENU, PLAYING, GAME_OVER, WIN
        this.background = new Background(this.width, this.height);
    }

    start() {
        this.player = new Player(this.width / 2, this.height / 2);
        this.enemies = [];
        this.powerUps = [];
        this.score = 0;
        this.gameOver = false;
        this.won = false;
        this.state = 'PLAYING';
        this.enemyInterval = 1500;
        this.powerUpTimer = 0;

        // Hide screens, show HUD
        this.ui.start.classList.add('hidden');
        this.ui.start.classList.remove('active');
        this.ui.gameOver.classList.add('hidden');
        this.ui.gameOver.classList.remove('active');
        this.ui.win.classList.add('hidden');
        this.ui.win.classList.remove('active');
        this.ui.hud.classList.remove('hidden');

        this.updateUI();

        window.addEventListener('keydown', e => {
            if (this.state !== 'PLAYING') return;
            switch (e.key) {
                case 'ArrowUp': case 'w': case 'W': this.keys.up = true; break;
                case 'ArrowDown': case 's': case 'S': this.keys.down = true; break;
                case 'ArrowLeft': case 'a': case 'A': this.keys.left = true; break;
                case 'ArrowRight': case 'd': case 'D': this.keys.right = true; break;
            }
        });

        window.addEventListener('keyup', e => {
            switch (e.key) {
                case 'ArrowUp': case 'w': case 'W': this.keys.up = false; break;
                case 'ArrowDown': case 's': case 'S': this.keys.down = false; break;
                case 'ArrowLeft': case 'a': case 'A': this.keys.left = false; break;
                case 'ArrowRight': case 'd': case 'D': this.keys.right = false; break;
            }
        });
    }

    update(deltaTime) {
        this.background.update(deltaTime);
        if (this.state !== 'PLAYING') return;

        // Update Player
        this.player.update(deltaTime, this.input, this.keys);

        // Vortex Effect
        if (this.player.powerUps['VORTEX']) {
            const vortexRadius = 300;
            const vortexForce = 200;
            this.enemies.forEach(enemy => {
                const dx = this.player.x - enemy.x;
                const dy = this.player.y - enemy.y;
                const dist = Math.sqrt(dx * dx + dy * dy);

                if (dist < vortexRadius) {
                    if (enemy.radius < this.player.radius) {
                        // Pull In
                        enemy.x += (dx / dist) * vortexForce * deltaTime;
                        enemy.y += (dy / dist) * vortexForce * deltaTime;
                    } else {
                        // Push Away
                        enemy.x -= (dx / dist) * (vortexForce * 0.5) * deltaTime;
                        enemy.y -= (dy / dist) * (vortexForce * 0.5) * deltaTime;
                    }
                }
            });
        }

        // Spawn Enemies
        if (this.enemyTimer > this.enemyInterval) {
            this.enemies.push(new Enemy(this.width, this.height, this.player.radius));
            this.enemyTimer = 0;
            if (this.enemyInterval > 400) this.enemyInterval -= 10;
        } else {
            this.enemyTimer += deltaTime * 1000;
        }

        // Spawn PowerUps
        if (this.powerUpTimer > this.powerUpInterval) {
            this.powerUps.push(new PowerUp(this.width, this.height));
            this.powerUpTimer = 0;
        } else {
            this.powerUpTimer += deltaTime * 1000;
        }

        // Update Enemies
        this.enemies.forEach(enemy => {
            enemy.update(deltaTime, this.width);
        });

        // Update PowerUps
        this.powerUps.forEach(p => p.update(deltaTime));

        // Cleanup
        this.enemies = this.enemies.filter(e => !e.markedForDeletion);
        this.powerUps = this.powerUps.filter(p => !p.markedForDeletion);

        // Collision
        this.checkCollisions();

        // Win Condition
        if (this.player.radius >= this.winningSize) {
            this.gameWin();
        }
    }

    draw(ctx) {
        this.background.draw(ctx);
        if (this.state === 'MENU') return;

        // Draw PowerUps (behind things?)
        this.powerUps.forEach(p => p.draw(ctx));

        this.enemies.forEach(enemy => enemy.draw(ctx));
        this.player.draw(ctx);
    }

    checkCollisions() {
        // Enemies
        this.enemies.forEach((enemy) => {
            if (Utils.checkCollision(this.player, enemy)) {
                // Logic:
                // 1. If Bloodlust: User wins always
                // 2. If Invincible and enemy > player: Nothing happens (pass through)
                // 3. Normal rules

                if (this.player.powerUps['BLOODLUST']) {
                    // Eat enemy regardless of size
                    this.eatEnemy(enemy);
                }
                else if (this.player.radius >= enemy.radius) {
                    // Eat active
                    this.eatEnemy(enemy);
                }
                else {
                    // Enemy bigger
                    if (this.player.powerUps['INVINCIBLE']) {
                        // Safe! Do nothing.
                    } else {
                        // Die
                        this.gameLost();
                    }
                }
            }
        });

        // PowerUps
        this.powerUps.forEach(p => {
            if (Utils.checkCollision(this.player, p)) {
                this.player.activatePowerUp(p.type);
                p.markedForDeletion = true;
                // Sound effect?
            }
        });
    }

    eatEnemy(enemy) {
        this.player.grow(enemy.radius * 0.1);
        this.score += Math.floor(enemy.radius);
        this.updateUI();
        enemy.markedForDeletion = true;
    }

    updateUI() {
        this.ui.score.innerText = this.score;
        this.ui.size.innerText = Math.floor(this.player.radius);
    }

    gameLost() {
        this.state = 'GAME_OVER';
        this.ui.finalScore.innerText = this.score;
        this.ui.gameOver.classList.remove('hidden');
        this.ui.gameOver.classList.add('active');
        this.ui.hud.classList.add('hidden');
    }

    gameWin() {
        this.state = 'WIN';
        this.ui.winScore.innerText = this.score;
        this.ui.win.classList.remove('hidden');
        this.ui.win.classList.add('active');
        this.ui.hud.classList.add('hidden');
    }

    resize(w, h) {
        this.width = w;
        this.height = h;
        if (this.background) this.background.resize(w, h);
    }
}
