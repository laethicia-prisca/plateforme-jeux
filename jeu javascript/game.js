document.addEventListener('DOMContentLoaded', () => {
    // Éléments du DOM
    const gameBoard = document.getElementById('gameBoard');
    const timeDisplay = document.getElementById('time');
    const movesDisplay = document.getElementById('moves');
    const pairsDisplay = document.getElementById('pairs');
    const totalPairsDisplay = document.getElementById('totalPairs');
    const newGameBtn = document.getElementById('newGame');
    const difficultySelect = document.getElementById('difficulty');
    const soundToggle = document.getElementById('soundToggle');
    const themeToggle = document.getElementById('themeToggle');
    const html = document.documentElement;
    const winModal = document.getElementById('winModal');
    const finalMoves = document.getElementById('finalMoves');
    const finalTime = document.getElementById('finalTime');
    const playAgainBtn = document.getElementById('playAgain');
    
    // Sons
    const flipSound = document.getElementById('flipSound');
    const matchSound = document.getElementById('matchSound');
    const winSound = document.getElementById('winSound');
    
    // Variables du jeu
    let cards = [];
    let hasFlippedCard = false;
    let lockBoard = false;
    let firstCard, secondCard;
    let moves = 0;
    let pairsFound = 0;
    let totalPairs = 10; // Valeur par défaut
    let timer;
    let seconds = 0;
    let isGameActive = false;
    
    // Icônes pour les cartes (utilisez des emojis ou des icônes de votre choix)
    const icons = [
        '🍎', '🍌', '🍒', '🍓', '🍊', '🍋', '🍉', '🍇',
        '🍍', '🥝', '🥥', '🍑', '🍈', '🍐', '🥭', '🍏',
        '🍔', '🍕', '🌭', '🍟', '🍩', '🍪', '🎂', '🍦'
    ];
    
    // Initialisation du jeu
    function initGame() {
        // Réinitialiser les variables
        clearInterval(timer);
        seconds = 0;
        moves = 0;
        pairsFound = 0;
        updateDisplay();
        
        // Mettre à jour le nombre total de paires en fonction de la difficulté
        totalPairs = parseInt(difficultySelect.value);
        totalPairsDisplay.textContent = totalPairs;
        
        // Créer le jeu de cartes
        createBoard();
        
        // Commencer le chrono au premier clic sur une carte
        isGameActive = false;
    }
    
    // Créer le plateau de jeu
    function createBoard() {
        // Vider le plateau
        gameBoard.innerHTML = '';
        cards = [];
        
        // Sélectionner les icônes en fonction du nombre de paires
        const selectedIcons = icons.slice(0, totalPairs);
        const cardIcons = [...selectedIcons, ...selectedIcons];
        
        // Mélanger les cartes
        shuffleArray(cardIcons);
        
        // Créer les cartes
        cardIcons.forEach((icon, index) => {
            const card = document.createElement('div');
            card.classList.add('card');
            card.dataset.index = index;
            
            const cardFront = document.createElement('div');
            cardFront.classList.add('card-front');
            cardFront.textContent = icon;
            
            const cardBack = document.createElement('div');
            cardBack.classList.add('card-back');
            
            card.appendChild(cardFront);
            card.appendChild(cardBack);
            
            card.addEventListener('click', flipCard);
            
            gameBoard.appendChild(card);
            cards.push({
                element: card,
                icon: icon,
                isFlipped: false,
                isMatched: false
            });
        });
        
        // Ajuster la grille en fonction du nombre de cartes
        adjustGrid();
    }
    
    // Ajuster la grille en fonction du nombre de cartes
    function adjustGrid() {
        if (totalPairs <= 6) {
            gameBoard.style.gridTemplateColumns = 'repeat(4, 1fr)';
        } else if (totalPairs <= 12) {
            gameBoard.style.gridTemplateColumns = 'repeat(5, 1fr)';
        } else {
            gameBoard.style.gridTemplateColumns = 'repeat(6, 1fr)';
        }
    }
    
    // Retourner une carte
    function flipCard() {
        if (lockBoard) return;
        if (this === firstCard?.element) return;
        
        // Démarrer le chrono au premier clic
        if (!isGameActive) {
            startTimer();
            isGameActive = true;
        }
        
        const cardIndex = parseInt(this.dataset.index);
        const card = cards[cardIndex];
        
        if (card.isMatched || card.isFlipped) return;
        
        // Jouer le son de retournement
        playSound('flip');
        
        // Retourner la carte
        this.classList.add('flipped');
        card.isFlipped = true;
        
        if (!hasFlippedCard) {
            // Premier clic
            hasFlippedCard = true;
            firstCard = { element: this, index: cardIndex };
            return;
        }
        
        // Deuxième clic
        secondCard = { element: this, index: cardIndex };
        
        // Vérifier la correspondance
        checkForMatch();
    }
    
    // Vérifier si les cartes correspondent
    function checkForMatch() {
        const firstCardData = cards[firstCard.index];
        const secondCardData = cards[secondCard.index];
        
        // Incrémenter le compteur de coups
        moves++;
        updateDisplay();
        
        if (firstCardData.icon === secondCardData.icon) {
            // Correspondance trouvée
            firstCardData.isMatched = true;
            secondCardData.isMatched = true;
            
            // Jouer le son de correspondance
            playSound('match');
            
            // Mettre à jour le compteur de paires trouvées
            pairsFound++;
            updateDisplay();
            
            // Vérifier si le jeu est terminé
            if (pairsFound === totalPairs) {
                endGame();
            } else {
                resetBoard();
            }
        } else {
            // Pas de correspondance, retourner les cartes
            lockBoard = true;
            
            setTimeout(() => {
                firstCard.element.classList.remove('flipped');
                secondCard.element.classList.remove('flipped');
                
                firstCardData.isFlipped = false;
                secondCardData.isFlipped = false;
                
                resetBoard();
            }, 1000);
        }
    }
    
    // Réinitialiser le plateau après chaque tour
    function resetBoard() {
        [hasFlippedCard, lockBoard] = [false, false];
        [firstCard, secondCard] = [null, null];
    }
    
    // Mélanger un tableau (algorithme de Fisher-Yates)
    function shuffleArray(array) {
        for (let i = array.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [array[i], array[j]] = [array[j], array[i]];
        }
        return array;
    }
    
    // Mettre à jour l'affichage
    function updateDisplay() {
        // Mettre à jour le compteur de coups
        movesDisplay.textContent = moves;
        
        // Mettre à jour le compteur de paires
        pairsDisplay.textContent = pairsFound;
    }
    
    // Démarrer le chronomètre
    function startTimer() {
        clearInterval(timer);
        seconds = 0;
        updateTimerDisplay();
        
        timer = setInterval(() => {
            seconds++;
            updateTimerDisplay();
        }, 1000);
    }
    
    // Mettre à jour l'affichage du chronomètre
    function updateTimerDisplay() {
        const minutes = Math.floor(seconds / 60);
        const remainingSeconds = seconds % 60;
        timeDisplay.textContent = `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
    }
    
    // Terminer la partie
    function endGame() {
        clearInterval(timer);
        
        // Jouer le son de victoire
        playSound('win');
        
        // Afficher le modal de victoire
        finalMoves.textContent = moves;
        finalTime.textContent = timeDisplay.textContent;
        winModal.style.display = 'flex';
    }
    
    // Jouer un son
    function playSound(type) {
        if (!soundToggle.checked) return;
        
        switch (type) {
            case 'flip':
                flipSound.currentTime = 0;
                flipSound.play();
                break;
            case 'match':
                matchSound.currentTime = 0;
                matchSound.play();
                break;
            case 'win':
                winSound.currentTime = 0;
                winSound.play();
                break;
        }
    }
    
    // Gestion du thème
    function initTheme() {
        // Vérifier si l'utilisateur a une préférence de thème enregistrée
        const savedTheme = localStorage.getItem('theme');
        const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        
        if (savedTheme) {
            // Utiliser le thème enregistré
            html.setAttribute('data-theme', savedTheme);
            themeToggle.checked = savedTheme === 'dark';
        } else if (prefersDark) {
            // Utiliser la préférence système si pas de thème enregistré
            html.setAttribute('data-theme', 'dark');
            themeToggle.checked = true;
        } else {
            // Par défaut, utiliser le thème clair
            html.setAttribute('data-theme', 'light');
            themeToggle.checked = false;
        }
    }
    
    function toggleTheme() {
        if (html.getAttribute('data-theme') === 'dark') {
            html.setAttribute('data-theme', 'light');
            localStorage.setItem('theme', 'light');
        } else {
            html.setAttribute('data-theme', 'dark');
            localStorage.setItem('theme', 'dark');
        }
    }
    
    // Initialiser le thème au chargement
    initTheme();
    
    // Événements
    newGameBtn.addEventListener('click', initGame);
    themeToggle.addEventListener('change', toggleTheme);
    playAgainBtn.addEventListener('click', () => {
        winModal.style.display = 'none';
        initGame();
    });
    
    // Changer la difficulté
    difficultySelect.addEventListener('change', initGame);
    
    // Démarrer une nouvelle partie au chargement
    initGame();
});
