

window.addEventListener('load', function () {
    const canvas = document.getElementById('gameCanvas');
    const ctx = canvas.getContext('2d');

    // Set initial size
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const game = new Game(canvas.width, canvas.height);

    let lastTime = 0;

    function animate(timeStamp) {
        const deltaTime = (timeStamp - lastTime) / 1000;
        lastTime = timeStamp;

        ctx.clearRect(0, 0, canvas.width, canvas.height);

        game.update(deltaTime);
        game.draw(ctx);

        requestAnimationFrame(animate);
    }

    animate(0);

    // Event Listeners
    window.addEventListener('resize', () => {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
        game.resize(canvas.width, canvas.height);
    });

    window.addEventListener('mousemove', (e) => {
        game.input.x = e.clientX;
        game.input.y = e.clientY;
    });

    window.addEventListener('touchmove', (e) => {
        // Prevent default to stop scrolling
        e.preventDefault();
        game.input.x = e.changedTouches[0].clientX;
        game.input.y = e.changedTouches[0].clientY;
    }, { passive: false });

    // Buttons
    document.getElementById('start-btn').addEventListener('click', () => {
        game.start();
    });

    document.getElementById('restart-btn').addEventListener('click', () => {
        game.start();
    });

    document.getElementById('play-again-btn').addEventListener('click', () => {
        game.start();
    });
});
