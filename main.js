const ship = document.getElementById('ship');
const gameContainer = document.getElementById('game-container2');
const templateBloc = document.querySelector('.bloc');
const laserSound = new Audio('audio/blast.mp3');
const hitSound = new Audio('audio/explode.mp3');
const SHIP_SPEED = 10;
let canShoot = true; // Cooldown flag for laser shooting
let firstBlocSpawned = false; // Flag to track if the first bloc has been spawned
let activeBlocs = []; // To track active blocs

// Initialize ship position
ship.style.bottom = '50px';
ship.style.left = '50%';

// Ship movement logic
document.addEventListener('keydown', (event) => {
    const shipRect = ship.getBoundingClientRect();
    const containerRect = gameContainer.getBoundingClientRect();

    if (event.key === 'ArrowUp' && shipRect.top > containerRect.top) {
        ship.style.top = `${ship.offsetTop - SHIP_SPEED}px`;
    }
    if (event.key === 'ArrowDown' && shipRect.bottom < containerRect.bottom) {
        ship.style.top = `${ship.offsetTop + SHIP_SPEED}px`;
    }
    if (event.key === 'ArrowLeft' && shipRect.left > containerRect.left) {
        ship.style.left = `${ship.offsetLeft - SHIP_SPEED}px`;
    }
    if (event.key === 'ArrowRight' && shipRect.right < containerRect.right) {
        ship.style.left = `${ship.offsetLeft + SHIP_SPEED}px`;
    }
});

// Function to spawn a bloc at random positions
function spawnBloc() {
    const bloc = templateBloc.cloneNode(true);
    bloc.classList.remove('hidden');

    const containerWidth = gameContainer.clientWidth;
    const containerHeight = gameContainer.clientHeight;

    const randomX = Math.floor(Math.random() * (containerWidth - 40));
    const randomY = Math.floor(Math.random() * (containerHeight - 440)); // Ensure it spawns above 400px from bottom

    bloc.style.left = `${randomX}px`;
    bloc.style.top = `${randomY}px`;

    gameContainer.appendChild(bloc);
    activeBlocs.push(bloc); // Track active blocs

    // Start shooting the laser after the first bloc is spawned
    if (!firstBlocSpawned) {
        firstBlocSpawned = true;
        startShooting(); // Start the automatic shooting
    }
}

// Spawn blocs every 2 seconds
setInterval(spawnBloc, 2000);

// Function to shoot a laser automatically at intervals
function startShooting() {
    if (!firstBlocSpawned) return; // Ensure shooting only starts after first bloc

    setInterval(() => {
        shootLaser();
    }, 1000); // Shoot every 1.5 seconds
}

// Function to shoot a laser
function shootLaser() {
    if (!canShoot) return;

    // Create a laser element
    const laser = document.createElement('div');
    laser.classList.add('laser');

    // Set the laser position to start from the ship's center
    const shipRect = ship.getBoundingClientRect();
    const gameContainerRect = gameContainer.getBoundingClientRect();

    laser.style.left = `${shipRect.left + shipRect.width / 2 - gameContainerRect.left - 2}px`;
    laser.style.bottom = `${gameContainer.clientHeight - (shipRect.bottom - gameContainerRect.top)}px`;

    gameContainer.appendChild(laser);

    // Play laser sound
    laserSound.play(); // Play sound when the laser is fired

    // Move the laser upwards
    const laserInterval = setInterval(() => {
        const currentBottom = parseInt(laser.style.bottom, 10);
        if (currentBottom > gameContainer.clientHeight) {
            clearInterval(laserInterval);
            laser.remove();
        } else {
            laser.style.bottom = `${currentBottom + 10}px`;
            checkLaserCollision(laser); // Check collision with blocks
        }
    }, 20);

    // Set cooldown
    canShoot = false;
    setTimeout(() => {
        canShoot = true;
    }, 500); // 1.5 seconds cooldown
}

// Function to check collision between the laser and any bloc
function checkLaserCollision(laser) {
    const laserRect = laser.getBoundingClientRect();

    activeBlocs.forEach((bloc, index) => {
        const blocRect = bloc.getBoundingClientRect();

        // Check if laser intersects with the bloc
        if (
            laserRect.left < blocRect.right &&
            laserRect.right > blocRect.left &&
            laserRect.top < blocRect.bottom &&
            laserRect.bottom > blocRect.top
        ) {
            // If collision occurs, remove the bloc and the laser
            bloc.remove();
            laser.remove();

            // Remove the bloc from activeBlocs array
            activeBlocs.splice(index, 1);

            // Play explode sound on bloc hit
            hitSound.play(); // Play sound when the bloc is hit
        }
    });
}

// Function to make the blocks fall continuously
function makeBlocsFall() {
    activeBlocs.forEach((bloc, index) => {
        const currentTop = parseInt(bloc.style.top, 10);

        // Move bloc down by 5px each frame
        bloc.style.top = `${currentTop + 5}px`;

        // Check if the bloc has fallen below the game container
        if (currentTop > gameContainer.clientHeight) {
            // If the bloc goes out of bounds, remove it from the activeBlocs array
            bloc.remove();
            activeBlocs.splice(index, 1);
        } else {
            // Check if the bloc hits the ship
            checkBlocCollisionWithShip(bloc);
        }
    });
}

// Function to check if a bloc hits the ship
function checkBlocCollisionWithShip(bloc) {
    const shipRect = ship.getBoundingClientRect();
    const blocRect = bloc.getBoundingClientRect();

    if (
        blocRect.left < shipRect.right &&
        blocRect.right > shipRect.left &&
        blocRect.top < shipRect.bottom &&
        blocRect.bottom > shipRect.top
    ) {
        // Play explosion sound when a bloc hits the ship
        hitSound.play(); // Explosion sound on collision

        gameOver(); // Game Over if the block hits the ship
    }
}

// Function to end the game and restart
function gameOver() {
    alert('Game Over!');
    restartGame(); // Restart the game
}

// Function to reset the game
function restartGame() {
    // Reset active blocs and remove them
    activeBlocs.forEach((bloc) => bloc.remove());
    activeBlocs = [];

    // Reset ship position
    ship.style.bottom = '50px';
    ship.style.left = '50%';

    // Hide the laser elements (if any) and reset the shooting flag
    const lasers = document.querySelectorAll('.laser');
    lasers.forEach(laser => laser.remove());

    // Reset variables
    firstBlocSpawned = false;
    canShoot = true;

    // Restart block spawning
    setTimeout(() => {
        spawnBloc(); // Restart spawning after reset
    }, 1000);
}

// Make blocks fall continuously every 30ms
setInterval(makeBlocsFall, 30); // Make blocks fall continuously by updating their position every 30ms
