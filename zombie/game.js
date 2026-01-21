// Variables du jeu
let score = 0;
let level = 1;
let scoreToNextLevel = 100;
let gameActive = true;
let zombieSpawnRate = 0.02;
let zombieBaseSpeed = 2;
let foodItems = [];
let lastHungerDecrease = Date.now();
const HUNGER_DECREASE_INTERVAL = 5000; // 5 secondes
const player = {
    x: 50,
    y: 300,
    width: 40,
    height: 50,
    speed: 5,
    color: '#3498db',
    headColor: '#FFD700', // Couleur dorée pour la tête
    health: 100,
    maxHealth: 100,
    hunger: 100,
    maxHunger: 100,
    medkit: 1
};

const zombies = [];
let gameLoop;

// Éléments du DOM
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreElement = document.getElementById('score');
const levelElement = document.getElementById('level');
const gameOverScreen = document.getElementById('gameOver');
const finalScoreElement = document.getElementById('finalScore');
const finalLevelElement = document.getElementById('finalLevel');
const restartButton = document.getElementById('restartButton');
const startScreen = document.getElementById('start-screen');
const startButton = document.getElementById('start-button');
const gameContainer = document.getElementById('game-container');

// Configuration du canvas
function initCanvas() {
    canvas.width = 800;
    canvas.height = 600;
}

// Dessine une barre de statut
function drawStatusBar(x, y, width, height, value, maxValue, color, bgColor) {
    // Fond de la barre
    ctx.fillStyle = bgColor || 'rgba(0, 0, 0, 0.5)';
    ctx.fillRect(x, y, width, height);
    
    // Barre de remplissage
    const fillWidth = (value / maxValue) * width;
    ctx.fillStyle = color;
    ctx.fillRect(x, y, fillWidth, height);
    
    // Bordure
    ctx.strokeStyle = '#000';
    ctx.strokeRect(x, y, width, height);
}

// Dessine le joueur
function drawPlayer() {
    // Sauvegarder le contexte
    ctx.save();
    
    // Corps du joueur
    ctx.fillStyle = player.color;
    // Tête
    ctx.beginPath();
    ctx.arc(player.x + player.width/2, player.y + 15, 12, 0, Math.PI * 2);
    ctx.fill();
    
    // Corps
    ctx.fillRect(player.x + 5, player.y + 25, player.width - 10, 25);
    
    // Yeux
    ctx.fillStyle = 'white';
    ctx.beginPath();
    ctx.arc(player.x + player.width/2 - 5, player.y + 12, 3, 0, Math.PI * 2);
    ctx.arc(player.x + player.width/2 + 5, player.y + 12, 3, 0, Math.PI * 2);
    ctx.fill();
    
    // Pupilles
    ctx.fillStyle = 'black';
    ctx.beginPath();
    ctx.arc(player.x + player.width/2 - 5, player.y + 12, 1.5, 0, Math.PI * 2);
    ctx.arc(player.x + player.width/2 + 5, player.y + 12, 1.5, 0, Math.PI * 2);
    ctx.fill();
    
    // Restaurer le contexte
    ctx.restore();
    
    // Dessiner les barres de statut du joueur
    const barWidth = 100;
    const barHeight = 10;
    const barX = player.x - 30;
    const barY = player.y - 20;
    
    // Barre de vie
    drawStatusBar(barX, barY, barWidth, barHeight, player.health, player.maxHealth, '#e74c3c');
    
    // Barre de faim
    drawStatusBar(barX, barY - 15, barWidth, barHeight, player.hunger, player.maxHunger, '#f39c12');
}

// Crée un nouvel objet nourriture
function createFood() {
    const food = {
        x: Math.random() * (canvas.width - 30),
        y: Math.random() * (canvas.height - 30),
        width: 20,
        height: 20,
        type: Math.random() > 0.5 ? 'food' : 'medkit',
        value: Math.floor(Math.random() * 20) + 10
    };
    foodItems.push(food);
    return food;
}

// Dessine la nourriture
function drawFood() {
    foodItems.forEach((food, index) => {
        ctx.save();
        
        if (food.type === 'food') {
            // Nourriture (pomme)
            ctx.fillStyle = '#e74c3c';
            ctx.beginPath();
            ctx.ellipse(
                food.x + food.width/2, 
                food.y + food.height/2, 
                food.width/2, 
                food.height/2, 
                Math.PI/4, 0, Math.PI * 2
            );
            ctx.fill();
            
            // Tige
            ctx.strokeStyle = '#27ae60';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(food.x + food.width/2, food.y + 2);
            ctx.lineTo(food.x + food.width/2 - 5, food.y - 5);
            ctx.stroke();
        } else {
            // Trousse de soin
            ctx.fillStyle = 'rgba(255, 0, 0, 0.7)';
            ctx.fillRect(food.x, food.y, food.width, food.height);
            ctx.strokeStyle = 'white';
            ctx.lineWidth = 2;
            ctx.strokeRect(food.x + 3, food.y + 3, food.width - 6, food.height - 6);
            
            // Croix blanche
            ctx.strokeStyle = 'white';
            ctx.beginPath();
            ctx.moveTo(food.x + 5, food.y + food.height/2);
            ctx.lineTo(food.x + food.width - 5, food.y + food.height/2);
            ctx.moveTo(food.x + food.width/2, food.y + 5);
            ctx.lineTo(food.x + food.width/2, food.y + food.height - 5);
            ctx.stroke();
        }
        
        ctx.restore();
    });
}

// Met à jour la nourriture
function updateFood() {
    // Faire apparaître de la nourriture aléatoirement
    if (Math.random() < 0.005 && foodItems.length < 3) {
        createFood();
    }
    
    // Vérifier les collisions avec la nourriture
    for (let i = foodItems.length - 1; i >= 0; i--) {
        const food = foodItems[i];
        
        if (checkCollision(player, food)) {
            if (food.type === 'food') {
                player.hunger = Math.min(player.maxHunger, player.hunger + food.value);
                showMessage(`+${food.value} faim!`, '#2ecc71');
            } else {
                player.medkit++;
                showMessage('Trousse de soin récupérée!', '#e74c3c');
            }
            foodItems.splice(i, 1);
        }
    }
}

// Gère l'utilisation d'une trousse de soin
function useMedkit() {
    if (player.medkit > 0 && player.health < player.maxHealth) {
        player.health = Math.min(player.maxHealth, player.health + 30);
        player.medkit--;
        showMessage('Trousse de soin utilisée! +30 PV', '#2ecc71');
        return true;
    }
    return false;
}

// Fait apparaître un zombie de manière aléatoire
function spawnZombie() {
    if (Math.random() < zombieSpawnRate && zombies.length < 10) {
        createZombie();
    }
}

// Crée un nouveau zombie
function createZombie() {
    const zombie = {
        x: canvas.width,
        y: Math.random() * (canvas.height - 50),
        width: 40,
        height: 60,
        speed: zombieBaseSpeed + (level * 0.3) + Math.random() * 2,
        color: `hsl(${100 - (level * 5)}, 70%, 50%)`
    };
    zombies.push(zombie);
}

// Dessine tous les zombies
function drawZombies() {
    zombies.forEach(zombie => {
        // Sauvegarder le contexte
        ctx.save();
        
        // Corps du zombie
        ctx.fillStyle = zombie.color;
        
        // Tête du zombie (ovale)
        ctx.beginPath();
        ctx.ellipse(zombie.x + zombie.width/2, zombie.y + 15, 12, 10, 0, 0, Math.PI * 2);
        ctx.fill();
        
        // Corps du zombie
        ctx.fillRect(zombie.x + 5, zombie.y + 25, zombie.width - 10, 35);
        
        // Bras du zombie (en forme de T)
        ctx.fillRect(zombie.x - 5, zombie.y + 30, 10, 20);
        ctx.fillRect(zombie.x + zombie.width - 5, zombie.y + 30, 10, 20);
        
        // Yeux rouges
        ctx.fillStyle = '#ff0000';
        ctx.beginPath();
        ctx.arc(zombie.x + zombie.width/2 - 5, zombie.y + 12, 2, 0, Math.PI * 2);
        ctx.arc(zombie.x + zombie.width/2 + 5, zombie.y + 12, 2, 0, Math.PI * 2);
        ctx.fill();
        
        // Bouche ouverte
        ctx.fillStyle = '#880000';
        ctx.beginPath();
        ctx.arc(zombie.x + zombie.width/2, zombie.y + 18, 5, 0, Math.PI, false);
        ctx.fill();
        
        // Restaurer le contexte
        ctx.restore();
    });
}

// Met à jour la position des zombies
function updateZombies() {
    // Faire apparaître de nouveaux zombies
    spawnZombie();
    
    for (let i = zombies.length - 1; i >= 0; i--) {
        zombies[i].x -= zombies[i].speed;

        // Vérifie la collision avec le joueur
        if (checkCollision(player, zombies[i])) {
            gameOver();
            return;
        }

        // Supprime les zombies sortis de l'écran
        if (zombies[i].x + zombies[i].width < 0) {
            zombies.splice(i, 1);
            score += 10;
            scoreElement.textContent = `Score: ${score}`;
        }
    }
}

// Vérifie la collision entre deux rectangles
function checkCollision(rect1, rect2) {
    return rect1.x < rect2.x + rect2.width &&
           rect1.x + rect1.width > rect2.x &&
           rect1.y < rect2.y + rect2.height &&
           rect1.y + rect1.height > rect2.y;
}

// Gère le game over
function gameOver() {
    gameActive = false;
    cancelAnimationFrame(gameLoop);
    
    // Jouer le son de game over
    const gameOverSound = document.getElementById('game-over-sound');
    gameOverSound.volume = 0.5;
    gameOverSound.play();
    
    // Mettre à jour les statistiques dans la modale
    document.getElementById('finalScore').textContent = score;
    document.getElementById('finalLevel').textContent = level;
    
    // Afficher la modale
    const modal = document.getElementById('gameOverModal');
    modal.style.display = 'flex';
    
    // Ajouter un effet de flou au canvas
    const canvas = document.getElementById('gameCanvas');
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Gestion du clic sur le bouton de redémarrage
    const restartButton = document.querySelector('#gameOverModal #restartButton');
    const restartGame = () => {
        modal.style.display = 'none';
        resetGame();
    };
    
    // Supprimer les écouteurs précédents pour éviter les doublons
    restartButton.replaceWith(restartButton.cloneNode(true));
    document.querySelector('#gameOverModal #restartButton').addEventListener('click', restartGame);
    
    // Permettre également de redémarrer avec la touche Entrée
    const handleKeyDown = (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            restartGame();
            document.removeEventListener('keydown', handleKeyDown);
        }
    };
    
    document.addEventListener('keydown', handleKeyDown);
}

// Vérifie si le joueur passe au niveau suivant
function checkLevelUp() {
    if (score >= scoreToNextLevel) {
        level++;
        scoreToNextLevel = Math.floor(scoreToNextLevel * 1.5);
        levelElement.textContent = `Niveau: ${level}`;
        
        // Augmente la difficulté
        zombieSpawnRate = Math.min(0.05, 0.02 + (level * 0.005));
        
        // Affiche un message de niveau
        showMessage(`Niveau ${level} atteint!`, '#2ecc71');
    }
}

// Affiche un message à l'écran
function showMessage(text, color = '#fff') {
    const message = document.createElement('div');
    message.textContent = text;
    message.style.position = 'absolute';
    message.style.top = '20%';
    message.style.left = '50%';
    message.style.transform = 'translateX(-50%)';
    message.style.color = color;
    message.style.fontSize = '24px';
    message.style.fontWeight = 'bold';
    message.style.textShadow = '2px 2px 4px rgba(0,0,0,0.7)';
    message.style.zIndex = '100';
    document.getElementById('game-container').appendChild(message);
    
    // Fait disparaître le message après 2 secondes
    setTimeout(() => {
        message.style.transition = 'opacity 1s';
        message.style.opacity = '0';
        setTimeout(() => message.remove(), 1000);
    }, 2000);
}

// Réinitialise le jeu
function resetGame() {
    score = 0;
    level = 1;
    scoreToNextLevel = 100;
    zombieSpawnRate = 0.02;
    scoreElement.textContent = 'Score: 0';
    levelElement.textContent = 'Niveau: 1';
    zombies.length = 0;
    player.x = 50;
    player.y = 300;
    gameOverScreen.style.display = 'none';
    gameActive = true;
    gameLoop = requestAnimationFrame(update);
}

// Boucle principale du jeu
function update() {
    if (!gameActive) return;
    
    // Effacer l'écran
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Gérer les entrées
    handleInput();
    
    // Mettre à jour les zombies
    updateZombies();
    
    // Mettre à jour la nourriture
    updateFood();
    
    // Gérer la faim
    const now = Date.now();
    if (now - lastHungerDecrease > HUNGER_DECREASE_INTERVAL) {
        player.hunger = Math.max(0, player.hunger - 1);
        lastHungerDecrease = now;
        
        // Si la faim est à 0, le joueur perd de la vie
        if (player.hunger === 0) {
            player.health = Math.max(0, player.health - 2);
            if (player.health === 0) {
                gameOver();
                return;
            }
        }
    }
    
    // Vérifier les collisions avec les zombies
    for (let i = zombies.length - 1; i >= 0; i--) {
        if (checkCollision(player, zombies[i])) {
            // Le joueur perd de la vie en touchant un zombie
            player.health -= 10;
            
            // Le zombie disparaît après avoir touché le joueur
            zombies.splice(i, 1);
            
            // Vérifier si le joueur est mort
            if (player.health <= 0) {
                player.health = 0;
                gameOver();
                return;
            }
            
            showMessage('Ouch! -10 PV', '#e74c3c');
        }
    }
    
    // Dessiner les éléments du jeu
    drawPlayer();
    drawZombies();
    drawFood();
    
    // Mettre à jour l'interface
    updateUI();
    
    // Vérifier le niveau suivant
    checkLevelUp();
    
    // Continuer la boucle de jeu
    requestAnimationFrame(update);
}

// Met à jour l'interface utilisateur
function updateUI() {
    scoreElement.textContent = `Score: ${score}`;
    levelElement.textContent = `Niveau: ${level}`;
    
    // Mettre à jour la barre de vie
    const healthBar = document.getElementById('health-bar');
    if (healthBar) {
        const healthPercent = (player.health / player.maxHealth) * 100;
        healthBar.style.width = `${healthPercent}%`;
        healthBar.textContent = `${Math.round(player.health)}/${player.maxHealth}`;
    }
    
    // Mettre à jour la barre de faim
    const hungerBar = document.getElementById('hunger-bar');
    if (hungerBar) {
        const hungerPercent = (player.hunger / player.maxHunger) * 100;
        hungerBar.style.width = `${hungerPercent}%`;
        hungerBar.textContent = `${Math.round(player.hunger)}%`;
    }
    
    // Mettre à jour le compteur de trousses de soin
    const medkitCount = document.getElementById('medkit-count');
    if (medkitCount) {
        medkitCount.textContent = player.medkit;
    }
}

// Gestion des contrôles
const keys = {};
window.addEventListener('keydown', (e) => {
    keys[e.key] = true;
});

window.addEventListener('keyup', (e) => {
    keys[e.key] = false;
});

function handleInput() {
    if (keys['ArrowUp'] && player.y > 0) {
        player.y -= player.speed;
    }
    if (keys['ArrowDown'] && player.y < canvas.height - player.height) {
        player.y += player.speed;
    }
    if (keys['ArrowLeft'] && player.x > 0) {
        player.x -= player.speed;
    }
    if (keys['ArrowRight'] && player.x < canvas.width - player.width) {
        player.x += player.speed;
    }
}

// Boucle de contrôle
function controlLoop() {
    if (gameActive) {
        handleInput();
    }
    requestAnimationFrame(controlLoop);
}

// Initialisation du jeu
function init() {
    initCanvas();
    
    // Cacher le jeu au démarrage
    gameContainer.style.display = 'none';
    
    // Gestion du bouton de démarrage
    startButton.addEventListener('click', startGame);
    
    // Permettre également de démarrer avec la touche Entrée
    const handleKeyDown = (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            startGame();
            document.removeEventListener('keydown', handleKeyDown);
        }
    };
    
    document.addEventListener('keydown', handleKeyDown);
    
    // Événement du bouton de redémarrage
    restartButton.addEventListener('click', resetGame);
}

// Démarrer le jeu
function startGame() {
    // Cacher l'écran de démarrage
    startScreen.style.display = 'none';
    
    // Afficher le jeu
    gameContainer.style.display = 'block';
    
    // Démarrer la boucle de jeu
    gameLoop = requestAnimationFrame(update);
    controlLoop();
    
    // Jouer un son de démarrage (si disponible)
    const startSound = document.getElementById('start-sound');
    if (startSound) {
        startSound.volume = 0.5;
        startSound.play();
    }
}

// Démarrer le jeu quand la page est chargée
window.onload = init;