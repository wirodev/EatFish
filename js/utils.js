const Utils = {
    random(min, max) {
        return Math.random() * (max - min) + min;
    },

    randomInt(min, max) {
        return Math.floor(Math.random() * (max - min + 1)) + min;
    },

    // Circle collision detection
    checkCollision(circle1, circle2) {
        const dx = circle1.x - circle2.x;
        const dy = circle1.y - circle2.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        return distance < (circle1.radius + circle2.radius);
    },

    // Get a color based on size relative to player
    // This might be moved to game logic, but useful here for now
    getColorForSize(size, playerSize) {
        if (size < playerSize) {
            return '#4caf50'; // Edible (Green)
        } else {
            return '#f44336'; // Dangerous (Red)
        }
    }
};
