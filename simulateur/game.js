// Configuration du jeu
const CONFIG = {
    DECREMENT_RATES: {
        HUNGER: 2,
        ENERGY: 1,
        HAPPINESS: 1.5,
        HYGIENE: 1
    },
    INCREMENT_VALUES: {
        EAT: 30,
        SLEEP: 5,
        PLAY: 20,
        CLEAN: 100,
        WORK_ENERGY: 5,
        WORK_HUNGER: 3,
        WORK_HAPPINESS: 2,
        WORK_HYGIENE: 2
    },
    RANDOM_EVENT_CHANCE: 0.15,
    NOTIFICATION_DURATION: 3000,
    WORK_DURATION: 15000,
    SLEEP_ENERGY_GAIN: 5,
    SLEEP_HUNGER_LOSS: 1,
    SLEEP_HAPPINESS_GAIN: 1
};

class MiniSimsGame {
    constructor() {
        this.stats = {
            hunger: 100,
            energy: 100,
            happiness: 100,
            hygiene: 100
        };
        
        this.isSleeping = false;
        this.isWorking = false;
        this.gameInterval = null;
        this.workInterval = null;
        this.sleepInterval = null;
        this.notificationTimeout = null;
        this.lastUpdateTime = Date.now();
        
        // État de l'humeur
        this.moods = [
            { min: 0, max: 20, emoji: '😫', text: 'Misérable' },
            { min: 21, max: 50, emoji: '😕', text: 'Mécontent' },
            { min: 51, max: 80, emoji: '🙂', text: 'Content' },
            { min: 81, max: 100, emoji: '😊', text: 'Heureux' }
        ];
        
        // Sons
        this.sounds = {
            eat: new Audio('https://assets.mixkit.co/sfx/preview/mixkit-eating-crunchy-snack-764.mp3'),
            sleep: new Audio('https://assets.mixkit.co/sfx/preview/mixkit-sleeping-cat-purring-1251.mp3'),
            play: new Audio('https://assets.mixkit.co/sfx/preview/mixkit-happy-children-laughing-3181.mp3'),
            clean: new Audio('https://assets.mixkit.co/sfx/preview/mixkit-water-splash-1250.mp3'),
            work: new Audio('https://assets.mixkit.co/sfx/preview/mixkit-typing-on-a-computer-keyboard-1386.mp3'),
            notification: new Audio('https://assets.mixkit.co/sfx/preview/mixkit-correct-answer-tone-2870.mp3')
        };
        
        this.init();
    }
    
    init() {
        this.updateUI(false); // Mise à jour initiale sans animation
        this.startGameLoop();
        this.logMessage("Bienvenue dans Mini Sims! Prenez soin de votre personnage.", 'info');
        
        // Ajouter un écouteur pour le clic sur le visage du personnage
        document.getElementById('character-face').addEventListener('click', () => {
            this.interactWithCharacter();
        });
    }
    
    startGameLoop() {
        // Mettre à jour les statistiques toutes les secondes
        this.gameInterval = setInterval(() => {
            if (!this.isSleeping && !this.isWorking) {
                this.updateStats();
                this.checkGameState();
                this.updateUI(true);
            }
        }, 1000);
    }
    
    updateStats() {
        const now = Date.now();
        const deltaTime = (now - this.lastUpdateTime) / 1000; // en secondes
        this.lastUpdateTime = now;
        
        // Ajuster les statistiques en fonction du temps écoulé
        const updateStat = (stat, amount) => {
            const newValue = this.stats[stat] + (amount * deltaTime);
            this.stats[stat] = Math.max(0, Math.min(100, newValue));
        };
        
        // Diminuer les statistiques avec le temps
        updateStat('hunger', -CONFIG.DECREMENT_RATES.HUNGER * 0.2);
        updateStat('energy', -CONFIG.DECREMENT_RATES.ENERGY * 0.2);
        updateStat('happiness', -CONFIG.DECREMENT_RATES.HAPPINESS * 0.2);
        updateStat('hygiene', -CONFIG.DECREMENT_RATES.HYGIENE * 0.2);
        
        // Événements aléatoires
        if (Math.random() < CONFIG.RANDOM_EVENT_CHANCE * 0.2) {
            this.randomEvent();
        }
        
        // Mettre à jour l'état du personnage
        this.updateCharacterMood();
    }
    
    updateUI(animate = true) {
        // Mettre à jour les barres de progression avec animation fluide
        const animateBar = (elementId, value) => {
            const element = document.getElementById(elementId);
            if (animate) {
                element.style.transition = 'width 0.6s cubic-bezier(0.65, 0, 0.35, 1)';
            } else {
                element.style.transition = 'none';
            }
            element.style.width = `${value}%`;
        };
        
        // Mettre à jour les valeurs numériques avec animation de compteur
        const updateCounter = (elementId, value) => {
            const element = document.getElementById(elementId);
            const currentValue = parseInt(element.textContent) || 0;
            const targetValue = Math.round(value);
            
            if (animate && Math.abs(targetValue - currentValue) > 1) {
                let current = currentValue;
                const step = Math.ceil(Math.abs(targetValue - currentValue) / 20);
                const timer = setInterval(() => {
                    if ((step > 0 && current >= targetValue) || (step < 0 && current <= targetValue)) {
                        clearInterval(timer);
                        element.textContent = `${targetValue}%`;
                        return;
                    }
                    current += (targetValue > currentValue) ? step : -step;
                    element.textContent = `${current}%`;
                }, 20);
            } else {
                element.textContent = `${targetValue}%`;
            }
        };
        
        // Mettre à jour chaque barre et compteur
        animateBar('hunger-bar', this.stats.hunger);
        animateBar('energy-bar', this.stats.energy);
        animateBar('happiness-bar', this.stats.happiness);
        animateBar('hygiene-bar', this.stats.hygiene);
        
        updateCounter('hunger-value', this.stats.hunger);
        updateCounter('energy-value', this.stats.energy);
        updateCounter('happiness-value', this.stats.happiness);
        updateCounter('hygiene-value', this.stats.hygiene);
        
        // Mettre à jour le visage et les couleurs
        this.updateCharacterFace();
        this.updateBarColors();
    }
    
    updateCharacterMood() {
        const moodElement = document.getElementById('character-mood');
        const lowestStat = Math.min(...Object.values(this.stats));
        
        // Trouver l'humeur actuelle
        let currentMood = this.moods[0];
        for (const mood of this.moods) {
            if (lowestStat >= mood.min && lowestStat <= mood.max) {
                currentMood = mood;
                break;
            }
        }
        
        // Mettre à jour l'élément d'humeur avec animation
        if (moodElement.textContent !== currentMood.text) {
            moodElement.style.opacity = '0';
            moodElement.style.transform = 'translateY(10px)';
            
            setTimeout(() => {
                moodElement.textContent = currentMood.text;
                moodElement.style.opacity = '1';
                moodElement.style.transform = 'translateY(0)';
            }, 200);
        }
        
        return currentMood;
    }
    
    updateCharacterFace() {
        const face = document.getElementById('character-face');
        const lowestStat = Math.min(...Object.values(this.stats));
        let newFace = '';
        
        if (this.isSleeping) {
            newFace = '😴';
        } else if (this.isWorking) {
            newFace = '💼';
        } else {
            // Trouver l'emoji correspondant à l'humeur
            for (const mood of this.moods) {
                if (lowestStat >= mood.min && lowestStat <= mood.max) {
                    newFace = mood.emoji;
                    break;
                }
            }
        }
        
        // Animer le changement de visage
        if (face.textContent !== newFace) {
            face.style.transform = 'scale(0.8)';
            face.style.opacity = '0.5';
            
            setTimeout(() => {
                face.textContent = newFace;
                face.style.transform = 'scale(1.1)';
                face.style.opacity = '1';
                
                // Retour à l'échelle normale
                setTimeout(() => {
                    face.style.transform = 'scale(1)';
                }, 200);
            }, 100);
        }
    }
    
    updateBarColors() {
        const updateBarColor = (stat, elementId) => {
            const bar = document.getElementById(elementId);
            if (stat < 20) {
                bar.style.background = 'linear-gradient(90deg, #e74c3c, #f39c12)';
            } else if (stat < 50) {
                bar.style.background = 'linear-gradient(90deg, #f39c12, #f1c40f)';
            } else {
                bar.style.background = 'linear-gradient(90deg, #2ecc71, #4cc9f0)';
            }
        };
        
        updateBarColor(this.stats.hunger, 'hunger-bar');
        updateBarColor(this.stats.energy, 'energy-bar');
        updateBarColor(this.stats.happiness, 'happiness-bar');
        updateBarColor(this.stats.hygiene, 'hygiene-bar');
    }
    
    logMessage(message, type = 'info') {
        const log = document.getElementById('game-log');
        const messageElement = document.createElement('p');
        
        // Ajouter une icône en fonction du type de message
        let icon = 'ℹ️';
        if (type === 'success') icon = '✅';
        else if (type === 'warning') icon = '⚠️';
        else if (type === 'error') icon = '❌';
        
        messageElement.innerHTML = `<span class="log-icon">${icon}</span> <span class="log-time">[${new Date().toLocaleTimeString()}]</span> ${message}`;
        
        // Ajouter une classe pour l'animation
        messageElement.style.opacity = '0';
        messageElement.style.transform = 'translateX(-10px)';
        
        // Ajouter le message en haut du journal
        if (log.firstChild) {
            log.insertBefore(messageElement, log.firstChild);
        } else {
            log.appendChild(messageElement);
        }
        
        // Animer l'apparition
        setTimeout(() => {
            messageElement.style.opacity = '1';
            messageElement.style.transform = 'translateX(0)';
        }, 10);
        
        // Limiter le journal à 20 messages
        if (log.children.length > 20) {
            log.removeChild(log.lastChild);
        }
        
        // Faire défiler vers le haut
        log.scrollTop = 0;
        
        // Jouer un son de notification
        this.playSound('notification');
    }
    
    // Jouer un son
    playSound(soundName) {
        try {
            const sound = this.sounds[soundName];
            if (sound) {
                sound.currentTime = 0;
                sound.volume = 0.5;
                sound.play().catch(e => console.warn("Impossible de jouer le son:", e));
            }
        } catch (e) {
            console.warn("Erreur de lecture sonore:", e);
        }
    }
    
    // Afficher une notification
    showNotification(message, type = 'info') {
        const notification = document.getElementById('notification');
        const messageElement = document.getElementById('notification-message');
        const icon = notification.querySelector('i');
        
        // Mettre à jour le message et le style
        messageElement.textContent = message;
        notification.className = `notification ${type} show`;
        
        // Mettre à jour l'icône
        switch (type) {
            case 'success':
                icon.className = 'fas fa-check-circle';
                break;
            case 'warning':
                icon.className = 'fas fa-exclamation-triangle';
                break;
            case 'danger':
                icon.className = 'fas fa-exclamation-circle';
                break;
            default:
                icon.className = 'fas fa-info-circle';
        }
        
        // Cacher la notification après un délai
        if (this.notificationTimeout) {
            clearTimeout(this.notificationTimeout);
        }
        
        this.notificationTimeout = setTimeout(() => {
            notification.classList.remove('show');
        }, CONFIG.NOTIFICATION_DURATION);
        
        // Jouer un son de notification
        this.playSound('notification');
    }
    
    // Afficher un effet visuel de changement de statistique
    showStatChange(stat, amount) {
        const element = document.getElementById(`${stat}-change`);
        if (!element) return;
        
        // Déterminer la couleur et le symbole
        const isPositive = amount > 0;
        const symbol = isPositive ? '+' : '';
        const color = isPositive ? '#2ecc71' : '#e74c3c';
        
        // Mettre à jour l'élément
        element.textContent = `${symbol}${Math.round(amount)}`;
        element.style.color = color;
        element.style.opacity = '1';
        element.style.transform = 'translateY(0)';
        
        // Réinitialiser l'animation
        void element.offsetWidth; // Déclencher le reflow
        
        // Démarrer l'animation
        element.style.animation = 'none';
        void element.offsetWidth; // Déclencher le reflow
        element.style.animation = 'floatUp 1s ease-out forwards';
    }
    
    // Effacer le journal
    clearLog() {
        const log = document.getElementById('game-log');
        log.innerHTML = '';
        this.logMessage("Le journal a été effacé.", 'info');
    }
    
    // Interagir avec le personnage
    interactWithCharacter() {
        const messages = [
            "Salut ! Comment vas-tu ?",
            "Tu veux jouer avec moi ?",
            "J'ai faim !",
            "Je m'ennuie...",
            "Tu es mon meilleur ami !",
            "J'adore ce jeu !",
            "Peux-tu me donner à manger ?",
            "Je veux jouer !"
        ];
        
        const randomMessage = messages[Math.floor(Math.random() * messages.length)];
        this.showNotification(randomMessage, 'info');
    }
    
    // Créer des bulles d'animation pour l'action de nettoyage
    createBubbles() {
        const container = document.querySelector('.character');
        const bubbleCount = 10;
        
        for (let i = 0; i < bubbleCount; i++) {
            const bubble = document.createElement('div');
            bubble.className = 'bubble';
            
            // Position aléatoire
            const size = Math.random() * 30 + 10;
            const posX = Math.random() * 100;
            const delay = Math.random() * 2;
            const duration = Math.random() * 2 + 2;
            
            bubble.style.width = `${size}px`;
            bubble.style.height = `${size}px`;
            bubble.style.left = `${posX}%`;
            bubble.style.animationDelay = `${delay}s`;
            bubble.style.animationDuration = `${duration}s`;
            bubble.style.opacity = Math.random() * 0.5 + 0.3;
            
            container.appendChild(bubble);
            
            // Supprimer la bulle après l'animation
            setTimeout(() => {
                bubble.remove();
            }, duration * 1000);
        }
    }
    
    // Gestion des actions du jeu
    action(actionType) {
        // Vérifier si l'action est disponible
        if (this.isSleeping && actionType !== 'sleep') {
            this.showNotification("Je dors, réveillez-moi d'abord !", 'warning');
            return;
        }
        
        // Jouer le son correspondant à l'action
        if (this.sounds[actionType]) {
            this.playSound(actionType);
        }
        
        switch (actionType) {
            case 'eat':
                const oldHunger = this.stats.hunger;
                this.stats.hunger = Math.min(100, this.stats.hunger + CONFIG.INCREMENT_VALUES.EAT);
                this.stats.hygiene = Math.max(0, this.stats.hygiene - 5);
                this.showStatChange('hunger', CONFIG.INCREMENT_VALUES.EAT);
                this.showNotification("Nourriture délicieuse !", 'success');
                this.logMessage("Miam! C'était délicieux!", 'success');
                break;
                
            case 'sleep':
                if (!this.isSleeping) {
                    this.isSleeping = true;
                    this.showNotification("Bonne nuit !", 'info');
                    this.logMessage("Dodo... Zzzz...", 'info');
                    
                    this.sleepInterval = setInterval(() => {
                        this.stats.energy = Math.min(100, this.stats.energy + CONFIG.SLEEP_ENERGY_GAIN);
                        this.stats.hunger = Math.max(0, this.stats.hunger - CONFIG.SLEEP_HUNGER_LOSS);
                        this.stats.happiness = Math.min(100, this.stats.happiness + CONFIG.SLEEP_HAPPINESS_GAIN);
                        
                        // Mettre à jour l'interface utilisateur avec animation fluide
                        this.updateUI(true);
                        
                        // Se réveiller si l'énergie est au maximum
                        if (this.stats.energy >= 100) {
                            this.wakeUp();
                        }
                    }, 2000);
                } else {
                    this.wakeUp();
                }
                break;
                
            case 'play':
                this.stats.happiness = Math.min(100, this.stats.happiness + CONFIG.INCREMENT_VALUES.PLAY);
                this.stats.energy = Math.max(0, this.stats.energy - 10);
                this.stats.hunger = Math.max(0, this.stats.hunger - 5);
                this.showStatChange('happiness', CONFIG.INCREMENT_VALUES.PLAY);
                this.showNotification("Quelle partie amusante !", 'success');
                this.logMessage("On s'amuse bien!", 'success');
                
                // Animation de saut du personnage
                const face = document.getElementById('character-face');
                face.style.transform = 'translateY(-20px) rotate(5deg)';
                setTimeout(() => {
                    face.style.transform = 'translateY(0) rotate(0)';
                }, 300);
                break;
                
            case 'clean':
                const oldHygiene = this.stats.hygiene;
                this.stats.hygiene = 100;
                this.stats.energy = Math.max(0, this.stats.energy - 5);
                this.showStatChange('hygiene', 100 - oldHygiene);
                this.showNotification("Je suis tout propre maintenant !", 'success');
                this.logMessage("Je suis tout propre maintenant!", 'success');
                
                // Effet de bulles de savon
                this.createBubbles();
                break;
                
            case 'work':
                if (!this.isWorking) {
                    this.isWorking = true;
                    this.showNotification("Au travail !", 'info');
                    this.logMessage("Je vais travailler dur !", 'info');
                    
                    // Animation de travail
                    const workButton = document.querySelector('button[onclick*="work"]');
                    workButton.disabled = true;
                    workButton.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Travail en cours...';
                    
                    this.workInterval = setInterval(() => {
                        // Dépenser de l'énergie et d'autres ressources
                        this.stats.energy = Math.max(0, this.stats.energy - CONFIG.INCREMENT_VALUES.WORK_ENERGY);
                        this.stats.hunger = Math.max(0, this.stats.hunger - CONFIG.INCREMENT_VALUES.WORK_HUNGER);
                        this.stats.happiness = Math.max(0, this.stats.happiness - CONFIG.INCREMENT_VALUES.WORK_HAPPINESS);
                        this.stats.hygiene = Math.max(0, this.stats.hygiene - CONFIG.INCREMENT_VALUES.WORK_HYGIENE);
                        
                        // Petite chance d'obtenir un bonus
                        if (Math.random() < 0.15) {
                            const bonus = Math.floor(Math.random() * 15) + 5;
                            this.stats.happiness = Math.min(100, this.stats.happiness + bonus);
                            this.logMessage(`Bonus de travail! +${bonus} de bonheur!`, 'success');
                            this.showNotification(`Bonus: +${bonus} de bonheur !`, 'success');
                        }
                        
                        // Mettre à jour l'interface utilisateur
                        this.updateUI(true);
                        
                        // Vérifier si le personnage est trop fatigué pour continuer
                        if (this.stats.energy <= 10) {
                            this.logMessage("Je suis trop fatigué pour continuer à travailler...", 'warning');
                            this.stopWorking();
                        }
                    }, 3000);
                    
                    // Arrêter de travailler après la durée définie
                    setTimeout(() => {
                        this.stopWorking();
                        
                        // Récompense pour avoir travaillé
                        const reward = Math.floor(Math.random() * 10) + 5;
                        this.stats.happiness = Math.min(100, this.stats.happiness + reward);
                        this.logMessage(`Boulot terminé ! +${reward} de bonheur pour avoir bien travaillé.`, 'success');
                        this.showNotification(`Boulot terminé ! +${reward} de bonheur`, 'success');
                        
                        // Mettre à jour l'interface utilisateur
                        this.updateUI(true);
                    }, CONFIG.WORK_DURATION);
                }
                break;
        }
        
        // Mettre à jour l'interface utilisateur (sauf pour le sommeil et le travail qui ont leurs propres mises à jour)
        if (actionType !== 'sleep' && actionType !== 'work') {
            this.updateUI(true);
        }
    }
    
    // Réveiller le personnage
    wakeUp() {
        if (this.isSleeping) {
            clearInterval(this.sleepInterval);
            this.isSleeping = false;
            this.showNotification("Je me sens bien reposé !", 'success');
            this.logMessage("Je me sens bien reposé !", 'success');
            this.updateUI(true);
            
            // Animation de réveil
            const face = document.getElementById('character-face');
            face.style.animation = 'wakeUp 0.5s ease-out';
            
            // Réinitialiser l'animation après qu'elle soit terminée
            setTimeout(() => {
                face.style.animation = '';
            }, 500);
        }
    }
    
    // Arrêter de travailler
    stopWorking() {
        if (this.isWorking) {
            clearInterval(this.workInterval);
            this.isWorking = false;
            
            // Réactiver le bouton de travail
            const workButton = document.querySelector('button[onclick*="work"]');
            if (workButton) {
                workButton.disabled = false;
                workButton.innerHTML = '<i class="fas fa-briefcase"></i> Travailler';
            }
            
            this.logMessage("La journée de travail est terminée !", 'info');
            this.updateUI(true);
        }
    }
    
    // Événements aléatoires
    randomEvent() {
        const events = [
            { 
                message: "Oh! Un arc-en-ciel! +15 de bonheur!", 
                effect: () => {
                    const bonus = 15;
                    this.stats.happiness = Math.min(100, this.stats.happiness + bonus);
                    this.showStatChange('happiness', bonus);
                },
                type: 'success',
                icon: '🌈'
            },
            { 
                message: "Oups! Tu as trébuché! -8 d'énergie.", 
                effect: () => {
                    const malus = -8;
                    this.stats.energy = Math.max(0, this.stats.energy + malus);
                    this.showStatChange('energy', malus);
                },
                type: 'warning',
                icon: '⚠️'
            },
            { 
                message: "Tu as trouvé un billet par terre! +10 de bonheur!", 
                effect: () => {
                    const bonus = 10;
                    this.stats.happiness = Math.min(100, this.stats.happiness + bonus);
                    this.showStatChange('happiness', bonus);
                },
                type: 'success',
                icon: '💰'
            },
            { 
                message: "Il fait très chaud aujourd'hui! -7 d'énergie.", 
                effect: () => {
                    const malus = -7;
                    this.stats.energy = Math.max(0, this.stats.energy + malus);
                    this.showStatChange('energy', malus);
                },
                type: 'warning',
                icon: '☀️'
            },
            { 
                message: "Tu as trouvé un peu de nourriture! +15 de faim.", 
                effect: () => {
                    const bonus = 15;
                    this.stats.hunger = Math.min(100, this.stats.hunger + bonus);
                    this.showStatChange('hunger', bonus);
                },
                type: 'success',
                icon: '🍎'
            },
            { 
                message: "Tu t'es sali en jouant! -10 de propreté.", 
                effect: () => {
                    const malus = -10;
                    this.stats.hygiene = Math.max(0, this.stats.hygiene + malus);
                    this.showStatChange('hygiene', malus);
                },
                type: 'warning',
                icon: '💩'
            }
        ];
        
        const randomEvent = events[Math.floor(Math.random() * events.length)];
        randomEvent.effect();
        this.logMessage(randomEvent.message, randomEvent.type);
        this.showNotification(randomEvent.icon + ' ' + randomEvent.message, randomEvent.type);
    }
    
    // Vérifier l'état du jeu
    checkGameState() {
        // Vérifier si le personnage est en difficulté
        if (this.stats.hunger <= 10) {
            this.showNotification("Je meurs de faim ! Nourris-moi !", 'danger');
            this.stats.happiness = Math.max(0, this.stats.happiness - 2);
        }
        
        if (this.stats.energy <= 10 && !this.isSleeping) {
            this.showNotification("Je suis épuisé ! Je dois dormir...", 'warning');
            this.stats.happiness = Math.max(0, this.stats.happiness - 1);
        }
        
        if (this.stats.happiness <= 10) {
            this.showNotification("Je suis si triste...", 'danger');
        }
        
        if (this.stats.hygiene <= 10) {
            this.showNotification("Je suis sale ! Je dois me laver !", 'warning');
            this.stats.happiness = Math.max(0, this.stats.happiness - 1);
        }
        
        // Vérifier si le personnage est en danger
        if (this.stats.hunger <= 0 || this.stats.energy <= 0 || this.stats.happiness <= 0) {
            this.showNotification("Je ne me sens pas bien... J'ai besoin d'aide !", 'danger');
        }
    }
}

// Initialiser le jeu lorsque la page est chargée
window.onload = () => {
    window.game = new MiniSimsGame();
};