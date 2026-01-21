// Configuration des sons du jeu
const SOUNDS_CONFIG = [
    {
        name: 'flip',
        path: './sounds/audio/flipcard-91468.mp3',
        fallbackSound: 'data:audio/wav;base64,UklGRl9vT19XQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YU' + 
                        'A'.repeat(100), // Silence court comme solution de secours
        volume: 0.5,
        loop: false
    },
    {
        name: 'match',
        path: './sounds/audio/match-96840.mp3',
        fallbackSound: 'data:audio/wav;base64,UklGRl9vT19XQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YU' + 
                        'A'.repeat(100), // Silence court comme solution de secours
        volume: 0.6,
        loop: false
    },
    {
        name: 'win',
        path: './sounds/audio/pop-win-casino-winning-398059.mp3',
        fallbackSound: 'data:audio/wav;base64,UklGRl9vT19XQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YU' + 
                        'A'.repeat(200), // Silence court comme solution de secours
        volume: 0.7,
        loop: false
    },
    {
        name: 'lose',
        path: './sounds/audio/lose-sfx-365579.mp3',
        fallbackSound: 'data:audio/wav;base64,UklGRl9vT19XQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YU' + 
                        'A'.repeat(200), // Silence court comme solution de secours
        volume: 0.7,
        loop: false
    },
    {
        name: 'lose',
        path: './sounds/audio/game-over.mp3',
        volume: 0.7,
        loop: false
    },
    {
        name: 'background',
        path: './sounds/audio/background.mp3',
        volume: 0.3,
        loop: true
    }
];

export const sounds = {};

/**
 * Charge un son de manière asynchrone avec solution de secours
 * @param {Object} config - Configuration du son à charger
 * @returns {Promise<boolean>} - Résolution de la promesse avec true si le chargement a réussi
 */
async function loadSound(config) {
    return new Promise(async (resolve) => {
        const audio = new Audio();
        audio.volume = config.volume;
        audio.loop = config.loop || false;
        audio.preload = 'auto';
        
        // Gestion des événements de chargement
        const handleCanPlay = () => {
            cleanup();
            sounds[config.name] = audio;
            resolve(true);
        };

        const handleError = async () => {
            cleanup();
            console.warn(`Impossible de charger le son: ${config.path}. Utilisation du son de secours.`);
            
            // Essayer d'utiliser le son de secours
            if (config.fallbackSound) {
                try {
                    audio.src = config.fallbackSound;
                    await audio.play().then(() => {
                        audio.pause();
                        audio.currentTime = 0;
                        sounds[config.name] = audio;
                        resolve(true);
                    }).catch(e => {
                        console.error('Erreur avec le son de secours:', e);
                        resolve(false);
                    });
                } catch (e) {
                    console.error('Erreur lors du chargement du son de secours:', e);
                    resolve(false);
                }
            } else {
                resolve(false);
            }
        };

        const cleanup = () => {
            audio.removeEventListener('canplaythrough', handleCanPlay);
            audio.removeEventListener('error', handleError);
        };

        audio.addEventListener('canplaythrough', handleCanPlay, { once: true });
        audio.addEventListener('error', handleError, { once: true });

        // Essayer de charger le fichier audio principal
        audio.src = config.path;
        
        // Forcer le chargement
        audio.load();
    });
}

/**
 * Charge tous les sons du jeu
 * @returns {Promise<boolean[]>} - Tableau des résultats de chargement
 */
export async function loadSounds() {
    try {
        const results = await Promise.all(
            SOUNDS_CONFIG.map(config => loadSound(config))
        );
        return results.every(Boolean);
    } catch (error) {
        console.error('Erreur lors du chargement des sons:', error);
        return false;
    }
}

/**
 * Joue un son
 * @param {string} soundName - Nom du son à jouer
 * @param {number} [customVolume=null] - Volume personnalisé (optionnel)
 */
// Fonctions globales pour faciliter l'accès depuis le jeu
window.playFlipSound = () => playSound('flip');
window.playMatchSound = () => playSound('match');
window.playWinSound = () => playSound('win');
window.playLoseSound = () => playSound('lose');

export function playSound(soundName, customVolume = null) {
    if (!sounds[soundName]) {
        console.warn(`Son non trouvé: ${soundName}`);
        return;
    }

    try {
        // Créer une nouvelle instance pour permettre les lectures multiples
        const sound = sounds[soundName].cloneNode();
        if (customVolume !== null) {
            sound.volume = Math.min(1, Math.max(0, customVolume));
        }
        sound.play().catch(e => 
            console.warn(`Impossible de jouer le son ${soundName}:`, e)
        );
        return sound;
    } catch (e) {
        console.warn(`Erreur lors de la lecture du son ${soundName}:`, e);
    }
}

/**
 * Arrête un son en cours de lecture
 * @param {string} soundName - Nom du son à arrêter
 */
export function stopSound(soundName) {
    if (sounds[soundName]) {
        sounds[soundName].pause();
        sounds[soundName].currentTime = 0;
    }
}

/**
 * Ajuste le volume d'un son
 * @param {string} soundName - Nom du son
 * @param {number} volume - Nouveau volume (entre 0 et 1)
 */
export function setVolume(soundName, volume) {
    if (sounds[soundName]) {
        sounds[soundName].volume = Math.min(1, Math.max(0, volume));
    }
}
