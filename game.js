class SnakeGame {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.gridSize = 20;
        this.tileCount = this.canvas.width / this.gridSize;
        
        this.snake = [{x: 10, y: 10}];
        this.food = this.generateFood();
        this.dx = 0;
        this.dy = 0;
        this.score = 0;
        this.highScore = localStorage.getItem('snakeHighScore') || 0;
        this.gameRunning = false;
        this.gamePaused = false;
        this.gameSpeed = 150;
        
        this.setupEventListeners();
        this.updateHighScore();
        this.draw();
    }
    
    setupEventListeners() {
        document.addEventListener('keydown', (e) => this.handleKeyPress(e));
        document.getElementById('startBtn').addEventListener('click', () => this.startGame());
        document.getElementById('pauseBtn').addEventListener('click', () => this.togglePause());
    }
    
    handleKeyPress(e) {
        if (!this.gameRunning || this.gamePaused) return;
        
        const key = e.key.toLowerCase();
        
        // Prevent opposite direction movement
        if ((key === 'arrowup' || key === 'w') && this.dy !== 1) {
            this.dx = 0;
            this.dy = -1;
        } else if ((key === 'arrowdown' || key === 's') && this.dy !== -1) {
            this.dx = 0;
            this.dy = 1;
        } else if ((key === 'arrowleft' || key === 'a') && this.dx !== 1) {
            this.dx = -1;
            this.dy = 0;
        } else if ((key === 'arrowright' || key === 'd') && this.dx !== -1) {
            this.dx = 1;
            this.dy = 0;
        }
    }
    
    generateFood() {
        let newFood;
        do {
            newFood = {
                x: Math.floor(Math.random() * this.tileCount),
                y: Math.floor(Math.random() * this.tileCount)
            };
        } while (this.snake.some(segment => segment.x === newFood.x && segment.y === newFood.y));
        
        return newFood;
    }
    
    startGame() {
        if (this.gameRunning) return;
        
        this.gameRunning = true;
        this.gamePaused = false;
        this.snake = [{x: 10, y: 10}];
        this.dx = 1; // Start moving right
        this.dy = 0;
        this.score = 0;
        this.food = this.generateFood();
        this.updateScore();
        
        document.getElementById('startBtn').textContent = 'Restart';
        document.getElementById('pauseBtn').disabled = false;
        
        this.gameLoop();
    }
    
    togglePause() {
        if (!this.gameRunning) return;
        
        this.gamePaused = !this.gamePaused;
        document.getElementById('pauseBtn').textContent = this.gamePaused ? 'Resume' : 'Pause';
        
        if (!this.gamePaused) {
            this.gameLoop();
        }
    }
    
    gameLoop() {
        if (!this.gameRunning || this.gamePaused) return;
        
        this.update();
        this.draw();
        
        setTimeout(() => this.gameLoop(), this.gameSpeed);
    }
    
    update() {
        // Move snake
        const head = {x: this.snake[0].x + this.dx, y: this.snake[0].y + this.dy};
        
        // Check wall collision
        if (head.x < 0 || head.x >= this.tileCount || head.y < 0 || head.y >= this.tileCount) {
            this.gameOver();
            return;
        }
        
        // Check self collision
        if (this.snake.some(segment => segment.x === head.x && segment.y === head.y)) {
            this.gameOver();
            return;
        }
        
        this.snake.unshift(head);
        
        // Check food collision
        if (head.x === this.food.x && head.y === this.food.y) {
            this.score += 10;
            this.updateScore();
            this.food = this.generateFood();
            
            // Increase speed every 50 points
            if (this.score % 50 === 0 && this.gameSpeed > 50) {
                this.gameSpeed -= 10;
            }
        } else {
            this.snake.pop();
        }
    }
    
    draw() {
        // Clear canvas with gradient background
        const gradient = this.ctx.createLinearGradient(0, 0, this.canvas.width, this.canvas.height);
        gradient.addColorStop(0, '#f7fafc');
        gradient.addColorStop(1, '#edf2f7');
        this.ctx.fillStyle = gradient;
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Draw subtle grid pattern
        this.ctx.strokeStyle = 'rgba(226, 232, 240, 0.3)';
        this.ctx.lineWidth = 0.5;
        for (let i = 0; i <= this.tileCount; i++) {
            this.ctx.beginPath();
            this.ctx.moveTo(i * this.gridSize, 0);
            this.ctx.lineTo(i * this.gridSize, this.canvas.height);
            this.ctx.stroke();
            
            this.ctx.beginPath();
            this.ctx.moveTo(0, i * this.gridSize);
            this.ctx.lineTo(this.canvas.width, i * this.gridSize);
            this.ctx.stroke();
        }
        
        // Draw snake with modern styling
        this.snake.forEach((segment, index) => {
            const x = segment.x * this.gridSize;
            const y = segment.y * this.gridSize;
            const size = this.gridSize - 2;
            
            if (index === 0) {
                // Head with gradient and glow
                const headGradient = this.ctx.createRadialGradient(
                    x + size/2, y + size/2, 0,
                    x + size/2, y + size/2, size/2
                );
                headGradient.addColorStop(0, '#10b981');
                headGradient.addColorStop(1, '#059669');
                
                // Glow effect
                this.ctx.shadowColor = '#10b981';
                this.ctx.shadowBlur = 15;
                this.ctx.fillStyle = headGradient;
                this.ctx.fillRect(x + 1, y + 1, size, size);
                
                // Head details
                this.ctx.shadowBlur = 0;
                this.ctx.fillStyle = '#ffffff';
                this.ctx.fillRect(x + 4, y + 4, 4, 4);
                this.ctx.fillRect(x + 12, y + 4, 4, 4);
                
                // Eyes
                this.ctx.fillStyle = '#000000';
                this.ctx.fillRect(x + 5, y + 5, 2, 2);
                this.ctx.fillRect(x + 13, y + 5, 2, 2);
                
            } else {
                // Body segments with gradient
                const bodyGradient = this.ctx.createLinearGradient(x, y, x + size, y + size);
                bodyGradient.addColorStop(0, '#34d399');
                bodyGradient.addColorStop(1, '#10b981');
                
                this.ctx.shadowColor = '#34d399';
                this.ctx.shadowBlur = 8;
                this.ctx.fillStyle = bodyGradient;
                this.ctx.fillRect(x + 1, y + 1, size, size);
                
                // Subtle highlight
                this.ctx.shadowBlur = 0;
                this.ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
                this.ctx.fillRect(x + 2, y + 2, size - 2, 2);
            }
        });
        
        // Draw food with modern styling
        const foodX = this.food.x * this.gridSize + this.gridSize / 2;
        const foodY = this.food.y * this.gridSize + this.gridSize / 2;
        const foodRadius = this.gridSize / 2 - 2;
        
        // Food glow
        this.ctx.shadowColor = '#ef4444';
        this.ctx.shadowBlur = 20;
        
        // Food gradient
        const foodGradient = this.ctx.createRadialGradient(
            foodX - 2, foodY - 2, 0,
            foodX, foodY, foodRadius
        );
        foodGradient.addColorStop(0, '#fca5a5');
        foodGradient.addColorStop(1, '#ef4444');
        
        this.ctx.fillStyle = foodGradient;
        this.ctx.beginPath();
        this.ctx.arc(foodX, foodY, foodRadius, 0, 2 * Math.PI);
        this.ctx.fill();
        
        // Food highlight
        this.ctx.shadowBlur = 0;
        this.ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
        this.ctx.beginPath();
        this.ctx.arc(foodX - 2, foodY - 2, foodRadius / 3, 0, 2 * Math.PI);
        this.ctx.fill();
        
        // Reset shadow
        this.ctx.shadowBlur = 0;
        
        // Show instructions when game is not running
        if (!this.gameRunning) {
            // Semi-transparent overlay
            this.ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
            this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
            
            // Modern text styling
            this.ctx.fillStyle = '#ffffff';
            this.ctx.font = 'bold 24px Segoe UI, Tahoma, Geneva, Verdana, sans-serif';
            this.ctx.textAlign = 'center';
            this.ctx.textBaseline = 'middle';
            
            // Main instruction
            this.ctx.fillText('Click Start Game to begin!', this.canvas.width / 2, this.canvas.height / 2 - 30);
            
            // Sub instruction
            this.ctx.font = '18px Segoe UI, Tahoma, Geneva, Verdana, sans-serif';
            this.ctx.fillStyle = '#e2e8f0';
            this.ctx.fillText('Use arrow keys or WASD to move', this.canvas.width / 2, this.canvas.height / 2 + 10);
            
            // Decorative elements
            this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
            this.ctx.lineWidth = 2;
            this.ctx.strokeRect(20, 20, this.canvas.width - 40, this.canvas.height - 40);
        }
    }
    
    gameOver() {
        this.gameRunning = false;
        this.gamePaused = false;
        
        document.getElementById('startBtn').textContent = 'Start Game';
        document.getElementById('pauseBtn').textContent = 'Pause';
        document.getElementById('pauseBtn').disabled = true;
        
        // Update high score
        if (this.score > this.highScore) {
            this.highScore = this.score;
            localStorage.setItem('snakeHighScore', this.highScore);
            this.updateHighScore();
        }
        
        // Show modern game over message
        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.85)';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Decorative border
        this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
        this.ctx.lineWidth = 3;
        this.ctx.strokeRect(30, 30, this.canvas.width - 60, this.canvas.height - 60);
        
        // Game Over text with gradient
        const textGradient = this.ctx.createLinearGradient(
            this.canvas.width / 2 - 100, this.canvas.height / 2 - 40,
            this.canvas.width / 2 + 100, this.canvas.height / 2 - 40
        );
        textGradient.addColorStop(0, '#ef4444');
        textGradient.addColorStop(1, '#dc2626');
        
        this.ctx.fillStyle = textGradient;
        this.ctx.font = 'bold 36px Segoe UI, Tahoma, Geneva, Verdana, sans-serif';
        this.ctx.textAlign = 'center';
        this.ctx.textBaseline = 'middle';
        this.ctx.fillText('Game Over!', this.canvas.width / 2, this.canvas.height / 2 - 30);
        
        // Score display
        this.ctx.fillStyle = '#ffffff';
        this.ctx.font = 'bold 24px Segoe UI, Tahoma, Geneva, Verdana, sans-serif';
        this.ctx.fillText(`Final Score: ${this.score}`, this.canvas.width / 2, this.canvas.height / 2 + 10);
        
        // High score indicator
        if (this.score === this.highScore) {
            this.ctx.fillStyle = '#fbbf24';
            this.ctx.font = 'bold 20px Segoe UI, Tahoma, Geneva, Verdana, sans-serif';
            this.ctx.fillText('🏆 New High Score! 🏆', this.canvas.width / 2, this.canvas.height / 2 + 40);
        }
        
        // Instruction
        this.ctx.fillStyle = '#e2e8f0';
        this.ctx.font = '18px Segoe UI, Tahoma, Geneva, Verdana, sans-serif';
        this.ctx.fillText('Click Start to play again', this.canvas.width / 2, this.canvas.height / 2 + 80);
    }
    
    updateScore() {
        document.getElementById('score').textContent = this.score;
    }
    
    updateHighScore() {
        document.getElementById('highScore').textContent = this.highScore;
    }
}

// Initialize the game when the page loads
document.addEventListener('DOMContentLoaded', () => {
    new SnakeGame();
});
