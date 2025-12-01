class ViralFactApp {
    constructor() {
        // API configuration
        this.apiUrl = window.location.origin + '/api/generate-fact';
        
        // Fallback facts for when API is unavailable
        this.fallbackFacts = [
            {
                text: "Octopuses have three hearts and blue blood! Two hearts pump blood to the gills, while the third pumps it to the rest of the body.",
                category: "Science",
                icon: "🐙"
            },
            {
                text: "There are more possible games of chess than atoms in the observable universe! The number is around 10^120.",
                category: "Math",
                icon: "♟️"
            },
            {
                text: "A single cloud can weigh more than a million pounds! The water droplets are spread out, so it doesn't feel heavy.",
                category: "Nature",
                icon: "☁️"
            }
        ];

        this.currentFact = null;
        this.isLoading = false;
        
        // Load stats from localStorage or initialize
        this.loadStats();
        this.init();
    }

    init() {
        this.bindEvents();
        this.updateStats();
        this.animateViewCount();
        this.loadCurrentFact();
    }

    loadStats() {
        const savedStats = localStorage.getItem('mindblow_stats');
        if (savedStats) {
            this.stats = JSON.parse(savedStats);
        } else {
            this.stats = {
                views: Math.floor(Math.random() * 1000) + 500, // Random start for realism
                shares: 0,
                reactions: 0,
                viralScore: 0
            };
            this.saveStats();
        }
    }

    saveStats() {
        localStorage.setItem('mindblow_stats', JSON.stringify(this.stats));
    }

    bindEvents() {
        document.getElementById('generateBtn').addEventListener('click', () => this.generateNewFact());
        document.getElementById('mindBlownBtn').addEventListener('click', () => this.mindBlownReaction());
        document.getElementById('shareTwitter').addEventListener('click', () => this.shareOnTwitter());
        document.getElementById('shareFacebook').addEventListener('click', () => this.shareOnFacebook());
        document.getElementById('shareWhatsApp').addEventListener('click', () => this.shareOnWhatsApp());
        document.getElementById('copyLink').addEventListener('click', () => this.copyLink());
    }

    async generateNewFact() {
        if (this.isLoading) return;
        
        this.isLoading = true;
        const generateBtn = document.getElementById('generateBtn');
        const factCard = document.getElementById('factCard');
        const factText = document.getElementById('factText');
        const factCategory = document.getElementById('factCategory');
        
        // Update button to loading state
        generateBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Generating...';
        generateBtn.disabled = true;
        
        // Add animation effect
        factCard.style.transform = 'perspective(1000px) rotateY(180deg)';
        
        try {
            const fact = await this.fetchFactFromAI();
            this.currentFact = fact;
            
            setTimeout(() => {
                factText.innerHTML = fact.text;
                factCategory.innerHTML = `
                    <span>${fact.icon}</span>
                    <span>${fact.category}</span>
                `;
                
                factCard.style.transform = 'perspective(1000px) rotateY(0deg)';
                
                // Add celebration effect
                this.createConfetti();
                this.incrementViews();
                
                // Reset button
                generateBtn.innerHTML = '<i class="fas fa-magic"></i> Generate New Fact';
                generateBtn.disabled = false;
                this.isLoading = false;
            }, 300);
            
        } catch (error) {
            console.error('Error generating fact:', error);
            
            // Use fallback fact
            const fallbackFact = this.fallbackFacts[Math.floor(Math.random() * this.fallbackFacts.length)];
            this.currentFact = fallbackFact;
            
            setTimeout(() => {
                factText.innerHTML = fallbackFact.text;
                factCategory.innerHTML = `
                    <span>${fallbackFact.icon}</span>
                    <span>${fallbackFact.category}</span>
                `;
                
                factCard.style.transform = 'perspective(1000px) rotateY(0deg)';
                
                this.incrementViews();
                
                // Reset button with error message
                generateBtn.innerHTML = '<i class="fas fa-magic"></i> Generate New Fact';
                generateBtn.disabled = false;
                this.isLoading = false;
                
                this.showNotification('⚠️ Using offline mode - check your API key!');
            }, 300);
        }
    }

    async fetchFactFromAI() {
        const prompts = [
            "Generate a shocking, mind-blowing science fact that most people don't know. Make it concise (under 100 words) and absolutely fascinating.",
            "Share a bizarre historical fact that sounds unbelievable but is true. Keep it under 100 words and make it shocking.",
            "Provide a weird animal fact that will blow people's minds. Make it concise and absolutely mind-blowing.",
            "Give me a space fact that sounds like science fiction but is real. Keep it under 100 words and make it jaw-dropping.",
            "Share a human body fact that's weird and shocking. Make it concise and fascinating."
        ];
        
        const categories = [
            { name: "Science", icon: "🔬" },
            { name: "History", icon: "📜" },
            { name: "Animals", icon: "🦁" },
            { name: "Space", icon: "🚀" },
            { name: "Human Body", icon: "🧬" }
        ];
        
        const randomPrompt = prompts[Math.floor(Math.random() * prompts.length)];
        const randomCategory = categories[Math.floor(Math.random() * categories.length)];
        
        const response = await fetch(this.apiUrl, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                prompt: randomPrompt
            })
        });
        
        if (!response.ok) {
            throw new Error(`API request failed: ${response.status}`);
        }
        
        const data = await response.json();
        
        if (!data.success) {
            throw new Error(data.error || 'Unknown error occurred');
        }
        
        return {
            text: data.fact,
            category: randomCategory.name,
            icon: randomCategory.icon
        };
    }

    mindBlownReaction() {
        const btn = document.getElementById('mindBlownBtn');
        const count = document.getElementById('mindBlownCount');
        
        // Animate button
        btn.style.transform = 'scale(1.2)';
        setTimeout(() => {
            btn.style.transform = 'scale(1)';
        }, 200);
        
        // Update count
        const currentCount = parseInt(count.textContent);
        count.textContent = currentCount + 1;
        
        // Update stats
        this.stats.reactions++;
        this.updateStats();
        
        // Create explosion effect
        this.createExplosion(btn);
        
        // Show notification
        this.showNotification('🤯 Mind Blown! Thanks for your reaction!');
    }

    shareOnTwitter() {
        const text = this.currentFact ? 
            `I just discovered this mind-blowing fact: "${this.currentFact.text.substring(0, 100)}..." You won't believe this! 🤯` :
            'Check out these mind-blowing facts that will literally blow your mind! 🤯';
        
        const url = window.location.href;
        const twitterUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`;
        
        window.open(twitterUrl, '_blank');
        this.incrementShares();
        this.showNotification('🐦 Shared on Twitter!');
    }

    shareOnFacebook() {
        const url = window.location.href;
        const facebookUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`;
        
        window.open(facebookUrl, '_blank');
        this.incrementShares();
        this.showNotification('📘 Shared on Facebook!');
    }

    shareOnWhatsApp() {
        const text = this.currentFact ? 
            `I just discovered this mind-blowing fact: "${this.currentFact.text}" You won't believe this! 🤯` :
            'Check out these mind-blowing facts that will literally blow your mind! 🤯';
        
        const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(text)}`;
        
        window.open(whatsappUrl, '_blank');
        this.incrementShares();
        this.showNotification('📱 Shared on WhatsApp!');
    }

    copyLink() {
        const url = window.location.href;
        
        if (navigator.clipboard) {
            navigator.clipboard.writeText(url).then(() => {
                this.showNotification('🔗 Link copied to clipboard!');
                this.incrementShares();
            });
        } else {
            // Fallback for older browsers
            const textArea = document.createElement('textarea');
            textArea.value = url;
            document.body.appendChild(textArea);
            textArea.select();
            document.execCommand('copy');
            document.body.removeChild(textArea);
            
            this.showNotification('🔗 Link copied to clipboard!');
            this.incrementShares();
        }
    }

    incrementViews() {
        this.stats.views += Math.floor(Math.random() * 10) + 5;
        this.updateStats();
    }

    incrementShares() {
        this.stats.shares++;
        this.updateStats();
        this.calculateViralScore();
    }

    calculateViralScore() {
        this.stats.viralScore = Math.floor(
            (this.stats.views * 0.1) + 
            (this.stats.shares * 10) + 
            (this.stats.reactions * 2)
        );
        this.updateStats();
    }

    updateStats() {
        document.getElementById('viewCount').textContent = this.formatNumber(this.stats.views);
        document.getElementById('totalShares').textContent = this.formatNumber(this.stats.shares);
        document.getElementById('totalReactions').textContent = this.formatNumber(this.stats.reactions);
        document.getElementById('viralScore').textContent = this.formatNumber(this.stats.viralScore);
        
        // Add viral badge if score is high
        if (this.stats.viralScore > 5000) {
            document.querySelector('.viral-badge').style.background = 
                'linear-gradient(135deg, #FFD700, #FFA500)';
        }
    }

    formatNumber(num) {
        if (num >= 1000000) {
            return (num / 1000000).toFixed(1) + 'M';
        } else if (num >= 1000) {
            return (num / 1000).toFixed(1) + 'K';
        }
        return num.toString();
    }

    animateViewCount() {
        setInterval(() => {
            this.stats.views += Math.floor(Math.random() * 3) + 1;
            document.getElementById('viewCount').textContent = this.formatNumber(this.stats.views);
        }, 5000);
    }

    createConfetti() {
        const colors = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#FFD700', '#FF69B4'];
        const confettiCount = 50;
        
        for (let i = 0; i < confettiCount; i++) {
            const confetti = document.createElement('div');
            confetti.style.cssText = `
                position: fixed;
                width: 10px;
                height: 10px;
                background: ${colors[Math.floor(Math.random() * colors.length)]};
                left: ${Math.random() * 100}%;
                top: -10px;
                opacity: ${Math.random() * 0.8 + 0.2};
                transform: rotate(${Math.random() * 360}deg);
                pointer-events: none;
                z-index: 9999;
            `;
            
            document.body.appendChild(confetti);
            
            const animation = confetti.animate([
                { 
                    transform: `translateY(0) rotate(0deg)`,
                    opacity: 1 
                },
                { 
                    transform: `translateY(${window.innerHeight}px) rotate(${Math.random() * 720}deg)`,
                    opacity: 0 
                }
            ], {
                duration: Math.random() * 2000 + 1000,
                easing: 'cubic-bezier(0.25, 0.46, 0.45, 0.94)'
            });
            
            animation.onfinish = () => confetti.remove();
        }
    }

    createExplosion(element) {
        const rect = element.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;
        
        for (let i = 0; i < 20; i++) {
            const particle = document.createElement('div');
            particle.style.cssText = `
                position: fixed;
                width: 5px;
                height: 5px;
                background: #FFD700;
                border-radius: 50%;
                left: ${centerX}px;
                top: ${centerY}px;
                pointer-events: none;
                z-index: 9999;
            `;
            
            document.body.appendChild(particle);
            
            const angle = (Math.PI * 2 * i) / 20;
            const velocity = Math.random() * 200 + 100;
            
            const animation = particle.animate([
                { 
                    transform: 'translate(0, 0) scale(1)',
                    opacity: 1 
                },
                { 
                    transform: `translate(${Math.cos(angle) * velocity}px, ${Math.sin(angle) * velocity}px) scale(0)`,
                    opacity: 0 
                }
            ], {
                duration: 1000,
                easing: 'cubic-bezier(0.25, 0.46, 0.45, 0.94)'
            });
            
            animation.onfinish = () => particle.remove();
        }
    }

    showNotification(message) {
        const notification = document.getElementById('notification');
        const notificationText = document.getElementById('notificationText');
        
        notificationText.textContent = message;
        notification.classList.add('show');
        
        setTimeout(() => {
            notification.classList.remove('show');
        }, 3000);
    }

    loadCurrentFact() {
        // Load a random fact on page load
        setTimeout(() => {
            this.generateNewFact();
        }, 1000);
    }
}

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new ViralFactApp();
});

// Add some extra viral effects
document.addEventListener('mousemove', (e) => {
    if (Math.random() < 0.01) { // 1% chance
        createSparkle(e.clientX, e.clientY);
    }
});

function createSparkle(x, y) {
    const sparkle = document.createElement('div');
    sparkle.style.cssText = `
        position: fixed;
        width: 4px;
        height: 4px;
        background: #FFD700;
        border-radius: 50%;
        left: ${x}px;
        top: ${y}px;
        pointer-events: none;
        z-index: 9999;
        animation: sparkle 1s ease-out forwards;
    `;
    
    const style = document.createElement('style');
    style.textContent = `
        @keyframes sparkle {
            0% { transform: scale(0) rotate(0deg); opacity: 1; }
            100% { transform: scale(2) rotate(180deg); opacity: 0; }
        }
    `;
    document.head.appendChild(style);
    
    document.body.appendChild(sparkle);
    
    setTimeout(() => sparkle.remove(), 1000);
}

// Add keyboard shortcuts
document.addEventListener('keydown', (e) => {
    if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        document.getElementById('generateBtn').click();
    } else if (e.key === 'm' || e.key === 'M') {
        document.getElementById('mindBlownBtn').click();
    } else if (e.key === 's' || e.key === 'S') {
        document.getElementById('shareTwitter').click();
    }
});