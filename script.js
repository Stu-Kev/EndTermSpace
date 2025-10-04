const player = document.querySelector('.player');
const gameContainer = document.getElementById('game-container');
const platforms = document.querySelectorAll('.platform');
const obstacles = document.querySelectorAll('.obstacle');
const goal = document.getElementById('goal');
const goalMessage = document.getElementById('goal-message');
const playerJump = new Audio('audio/jump.mp3'); 
const backgroundSound = new Audio('audio/siren.mp3');

let playerPosition = 50; // Player's initial horizontal position
let playerBottom = 50;   // Player's initial vertical position
let isJumping = false;
let isOnGround = true;
let isWalking = false;
let direction = 0; // -1 for left, +1 for right, 0 for standing still

const moveSpeed = 5; // Speed of movement
const jumpSpeed = 5; // Speed of jumping

// Event listeners for player movement
document.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowRight') {
        direction = 1;
        startWalking('right');
    } else if (event.key === 'ArrowLeft') {
        direction = -1;
        startWalking('left');
    } else if (event.key === 'ArrowUp' && isOnGround) {
        jump();  // Trigger jump when the up arrow is pressed
    }
});

document.addEventListener('keyup', (event) => {
    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
        direction = 0;
        stopWalking();
    }
});

// Start walking animation
function startWalking(dir) {
    isWalking = true;
    player.classList.add('walking');
    player.classList.toggle('flipped', dir === 'left');
    player.style.animation = 'walk 0.8s steps(4) infinite';
}

// Stop walking animation
function stopWalking() {
    isWalking = false;
    player.classList.remove('walking');
    player.style.animation = '';
}

// Main animation loop
function updatePlayerPosition() {
    if (direction !== 0) {
        playerPosition += direction * moveSpeed;
        player.style.left = playerPosition + 'px';
        checkHorizontalCollisions();
    }

    if (!checkPlatformSupport()) {
        applyGravity();
    }

    // Check if the player is on the goal
    checkGoalCollision();

    requestAnimationFrame(updatePlayerPosition);
}

// Jump logic
function jump() {
    // Play the jump sound when the jump starts
    playerJump.play();

    isJumping = true;
    isOnGround = false;
    let jumpHeight = 0;
    let maxJumpHeight = 75; // Increased jump height for a better feel
    let jumpPressedTime = 0;
    let jumpHeld = true;

    // Stop jump when the key is released
    const keyUpHandler = () => {
        jumpHeld = false;
        document.removeEventListener('keyup', keyUpHandler);
    };
    document.addEventListener('keyup', keyUpHandler);

    const jumpInterval = setInterval(() => {
        if (jumpHeld && jumpPressedTime < 15) {
            maxJumpHeight += 10; // Allow extending the jump slightly if held longer
        }

        if (jumpHeight < maxJumpHeight) {
            jumpHeight += jumpSpeed;
            playerBottom += jumpSpeed;
            player.style.bottom = playerBottom + 'px';
            jumpPressedTime++;
        } else {
            clearInterval(jumpInterval);
            fall();
        }
    }, 20);
}

// Gravity and falling logic
function applyGravity() {
    if (playerBottom > 50) {
        playerBottom -= 1.5; // Slightly slower fall for a natural feel
        player.style.bottom = playerBottom + 'px';
    } else {
        playerBottom = 50;
        isOnGround = true;
    }
}

// Fall after jump
function fall() {
    const fallInterval = setInterval(() => {
        let landed = false;
        let nextLandingY = 50; // Default ground level

        // Check for platform and obstacle collisions
        platforms.forEach(checkLanding);
        obstacles.forEach(checkLanding);

        function checkLanding(item) {
            const itemRect = item.getBoundingClientRect();
            const playerRect = player.getBoundingClientRect();

            if (
                playerRect.left < itemRect.right &&
                playerRect.right > itemRect.left &&
                playerRect.bottom <= itemRect.top + 5 &&
                playerRect.bottom >= itemRect.top - 5
            ) {
                landed = true;
                nextLandingY = window.innerHeight - itemRect.top;
            }
        }

        if (landed) {
            playerBottom = nextLandingY;
            player.style.bottom = playerBottom + 'px';
            isOnGround = true;
            clearInterval(fallInterval);
        } else {
            if (playerBottom > 50) {
                playerBottom -= 4; // Increased gravity for faster descent
                player.style.bottom = playerBottom + 'px';
            } else {
                playerBottom = 50; // Ground level
                isOnGround = true;
                clearInterval(fallInterval);
            }
        }
    }, 20);
}

// Check for platform or obstacle support
function checkPlatformSupport() {
    let supported = false;

    // Combine platforms and obstacles
    const allSupportSurfaces = [...platforms, ...obstacles];

    allSupportSurfaces.forEach(surface => {
        const surfaceRect = surface.getBoundingClientRect();
        const playerRect = player.getBoundingClientRect();

        if (
            playerRect.bottom >= surfaceRect.top &&
            playerRect.bottom <= surfaceRect.top + 5 &&
            playerRect.left + playerRect.width > surfaceRect.left &&
            playerRect.left < surfaceRect.right
        ) {
            playerBottom = window.innerHeight - surfaceRect.top;
            player.style.bottom = playerBottom + 'px';
            isOnGround = true;
            supported = true;
        }
    });

    if (!supported) {
        isOnGround = false;
    }

    return supported;
}

// Collision detection for obstacles
function checkHorizontalCollisions() {
    obstacles.forEach(obstacle => {
        const obstacleRect = obstacle.getBoundingClientRect();
        const playerRect = player.getBoundingClientRect();

        if (
            playerRect.right > obstacleRect.left &&
            playerRect.left < obstacleRect.right &&
            playerRect.bottom > obstacleRect.top &&
            playerRect.top < obstacleRect.bottom
        ) {
            // Prevent passing through obstacles
            playerPosition -= direction * moveSpeed;
            player.style.left = playerPosition + 'px';
        }
    });
}

// Check for collision with the goal
function checkGoalCollision() {
    const playerRect = player.getBoundingClientRect();
    const goalRect = goal.getBoundingClientRect();

    if (
        playerRect.right > goalRect.left &&
        playerRect.left < goalRect.right &&
        playerRect.bottom > goalRect.top &&
        playerRect.top < goalRect.bottom
    ) {
        // Display the goal message when the player is on the goal
        goalMessage.style.display = 'block';

        // Listen for spacebar press to transition to the space shooter game
        document.addEventListener('keydown', handleSpacePress);
    } else {
        // Hide the goal message if the player is not on the goal
        goalMessage.style.display = 'none';
    }
}

function handleSpacePress(event) {
    if (event.key === ' ') {
        // Hide the initial stage and show the space shooter stage
        document.getElementById('game-container').style.display = 'none';
        document.getElementById('spaceShooter').style.display = 'block';

        // Remove the event listener to prevent multiple transitions
        document.removeEventListener('keydown', handleSpacePress);
    }
}

// Function to play siren sound at intervals
function playBackgroundSound() {
    setInterval(() => {
        backgroundSound.play();
    }, 1000); // Play the sound every 1 second
}

// Transition to the second game
document.addEventListener('keydown', function(event) {
    if (event.key === ' ') { // Check if the spacebar is pressed
        document.body.classList.add('fade-out'); // Add fade-out class for transition
        setTimeout(() => {
            window.location.href = 'space.html'; // Navigate to the second game
        }, 500); // Wait for the fade-out effect to complete
    }
});

// Start the game loop
requestAnimationFrame(updatePlayerPosition);

// Start playing background sound on page load
window.onload = playBackgroundSound;