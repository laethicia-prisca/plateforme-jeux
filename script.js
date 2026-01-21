// Animation au chargement de la page
document.addEventListener('DOMContentLoaded', () => {
    // Ajouter une classe pour déclencher les animations
    document.body.classList.add('loaded');
    
    // Effet de vague sur les cartes au survol
    const cards = document.querySelectorAll('.game-card');
    
    cards.forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            
            card.style.setProperty('--mouse-x', `${x}px`);
            card.style.setProperty('--mouse-y', `${y}px`);
        });
        
        // Effet de clic
        card.addEventListener('click', (e) => {
            e.currentTarget.style.transform = 'scale(0.95)';
            setTimeout(() => {
                e.currentTarget.style.transform = 'scale(1)';
            }, 200);
        });
    });
    
    // Effet de chargement progressif
    const cardsArray = Array.from(cards);
    cardsArray.forEach((card, index) => {
        setTimeout(() => {
            card.style.opacity = '1';
            card.style.transform = 'translateY(0)';
        }, 200 * index);
    });
    
    // Effet de survol sur le titre
    const title = document.querySelector('h1');
    if (title) {
        title.addEventListener('mouseover', () => {
            title.style.backgroundImage = 'linear-gradient(45deg, #ff6b6b, #ff8e8e)';
            setTimeout(() => {
                title.style.backgroundImage = 'linear-gradient(45deg, var(--primary-color), var(--secondary-color))';
            }, 1000);
        });
    }
    
    // Effet de vague sur le footer
    const footer = document.querySelector('footer');
    if (footer) {
        footer.addEventListener('mousemove', (e) => {
            const rect = footer.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            
            footer.style.setProperty('--x', `${x}px`);
            footer.style.setProperty('--y', `${y}px`);
        });
    }
});

// Ajout d'un effet de neige pour le fun (peut être désactivé si non souhaité)
function createSnow() {
    const snowflakes = 50;
    const container = document.createElement('div');
    container.style.position = 'fixed';
    container.style.top = '0';
    container.style.left = '0';
    container.style.width = '100%';
    container.style.height = '100%';
    container.style.pointerEvents = 'none';
    container.style.zIndex = '1000';
    document.body.appendChild(container);
    
    for (let i = 0; i < snowflakes; i++) {
        const snowflake = document.createElement('div');
        snowflake.innerHTML = '❄';
        snowflake.style.position = 'absolute';
        snowflake.style.opacity = Math.random() * 0.7 + 0.3;
        snowflake.style.fontSize = Math.random() * 20 + 10 + 'px';
        snowflake.style.animation = `fall ${Math.random() * 10 + 5}s linear infinite`;
        snowflake.style.animationDelay = Math.random() * 5 + 's';
        snowflake.style.left = Math.random() * 100 + 'vw';
        snowflake.style.top = '-50px';
        
        // Création de l'animation
        const keyframes = `
            @keyframes fall {
                to {
                    transform: translateY(calc(100vh + 50px)) rotate(360deg);
                }
            }
        `;
        
        const style = document.createElement('style');
        style.innerHTML = keyframes;
        document.head.appendChild(style);
        
        container.appendChild(snowflake);
    }
}

// Désactivez cette ligne si vous ne voulez pas l'effet de neige
// createSnow();
