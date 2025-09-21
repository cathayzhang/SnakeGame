const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// 获取DOM元素
const gameOverlay = document.getElementById('gameOverlay');
const startScreen = document.getElementById('startScreen');
const gameOverScreen = document.getElementById('gameOverScreen');
const startBtn = document.getElementById('startBtn');
const restartBtn = document.getElementById('restartBtn');
const pauseBtn = document.getElementById('pauseBtn');
const resetBtn = document.getElementById('resetBtn');
const scoreElement = document.getElementById('score');
const highScoreElement = document.getElementById('highScore');
const finalScoreElement = document.getElementById('finalScore');
const speedSelect = document.getElementById('speedSelect');

// 游戏状态
let gameState = 'start'; // 'start', 'playing', 'paused', 'gameOver'
let gameLoopId;

// 蛇的初始设置
let snake = [{x: 200, y: 200}];
let dx = 10;
let dy = 0;
let foodX;
let foodY;
let score = 0;
let highScore = localStorage.getItem('snakeHighScore') || 0;
let gameSpeed = 200;

// 显示最高分
highScoreElement.textContent = highScore;

// 生成食物
function generateFood() {
    foodX = Math.floor(Math.random() * canvas.width / 10) * 10;
    foodY = Math.floor(Math.random() * canvas.height / 10) * 10;
}

// 显示游戏状态
function showScreen(screen) {
    startScreen.classList.add('hidden');
    gameOverScreen.classList.add('hidden');
    
    if (screen === 'start') {
        startScreen.classList.remove('hidden');
        gameOverlay.classList.remove('hidden');
    } else if (screen === 'gameOver') {
        gameOverScreen.classList.remove('hidden');
        gameOverlay.classList.remove('hidden');
    } else if (screen === 'playing') {
        gameOverlay.classList.add('hidden');
    }
}

// 重置游戏
function resetGame() {
    snake = [{x: 200, y: 200}];
    dx = 10;
    dy = 0;
    score = 0;
    scoreElement.textContent = score;
    generateFood();
}

// 游戏主循环
// 替换整个gameLoop函数为以下代码
function gameLoop() {
    if (gameState !== 'playing') return;
    
    // 更新蛇位置
    const head = {x: snake[0].x + dx, y: snake[0].y + dy};
    snake.unshift(head);
    
    // 检查是否吃到食物
    if (head.x === foodX && head.y === foodY) {
        score++;
        scoreElement.textContent = score;
        generateFood();
    } else {
        snake.pop();
    }
    
    // 绘制游戏 - 确保生效的版本
    // 清空画布
    ctx.fillStyle = '#f8f9fa';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // 绘制网格线
    ctx.strokeStyle = '#e9ecef';
    ctx.lineWidth = 0.5;
    for (let i = 0; i <= canvas.width; i += 10) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i, canvas.height);
        ctx.stroke();
    }
    for (let i = 0; i <= canvas.height; i += 10) {
        ctx.beginPath();
        ctx.moveTo(0, i);
        ctx.lineTo(canvas.width, i);
        ctx.stroke();
    }
    
    // 绘制蛇 - 简化的美观版本
    snake.forEach((segment, index) => {
        const isHead = index === 0;
        
        if (isHead) {
            // 蛇头 - 绿色头部
            ctx.fillStyle = '#4CAF50';
            ctx.fillRect(segment.x + 1, segment.y + 1, 8, 8);
            
            // 添加眼睛
            ctx.fillStyle = '#fff';
            ctx.fillRect(segment.x + 2, segment.y + 2, 2, 2);
            ctx.fillRect(segment.x + 6, segment.y + 2, 2, 2);
            
            ctx.fillStyle = '#000';
            ctx.fillRect(segment.x + 2, segment.y + 2, 1, 1);
            ctx.fillRect(segment.x + 6, segment.y + 2, 1, 1);
        } else {
            // 蛇身 - 渐变绿色
            ctx.fillStyle = '#66BB6A';
            ctx.fillRect(segment.x + 1, segment.y + 1, 8, 8);
            
            // 添加光泽
            ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
            ctx.fillRect(segment.x + 1, segment.y + 1, 3, 3);
        }
    });
    
    // 绘制食物 - 红色圆形
    ctx.fillStyle = '#FF6B6B';
    ctx.beginPath();
    ctx.arc(foodX + 5, foodY + 5, 4, 0, 2 * Math.PI);
    ctx.fill();
    
    // 食物光泽
    ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
    ctx.beginPath();
    ctx.arc(foodX + 3, foodY + 3, 1.5, 0, 2 * Math.PI);
    ctx.fill();
    
    // 游戏结束条件
    if (
        head.x < 0 || head.x >= canvas.width || 
        head.y < 0 || head.y >= canvas.height ||
        snake.slice(1).some(segment => segment.x === head.x && segment.y === head.y)
    ) {
        gameOver();
        return;
    }
    
    gameLoopId = setTimeout(gameLoop, gameSpeed);
}

// 游戏结束
function gameOver() {
    gameState = 'gameOver';
    clearTimeout(gameLoopId);
    
    if (score > highScore) {
        highScore = score;
        localStorage.setItem('snakeHighScore', highScore);
        highScoreElement.textContent = highScore;
    }
    
    finalScoreElement.textContent = score;
    showScreen('gameOver');
}

// 开始游戏
function startGame() {
    gameState = 'playing';
    resetGame();
    showScreen('playing');
    gameLoop();
}

// 暂停游戏
function pauseGame() {
    if (gameState === 'playing') {
        gameState = 'paused';
        pauseBtn.textContent = '继续';
        clearTimeout(gameLoopId);
    } else if (gameState === 'paused') {
        gameState = 'playing';
        pauseBtn.textContent = '暂停';
        gameLoop();
    }
}

// 事件监听器
startBtn.addEventListener('click', startGame);
restartBtn.addEventListener('click', startGame);
pauseBtn.addEventListener('click', pauseGame);
resetBtn.addEventListener('click', () => {
    if (gameState === 'playing' || gameState === 'paused') {
        gameState = 'playing';
        pauseBtn.textContent = '暂停';
        resetGame();
    }
});

speedSelect.addEventListener('change', (e) => {
    gameSpeed = parseInt(e.target.value);
});

// 键盘控制
document.addEventListener('keydown', e => {
    if (gameState !== 'playing') return;
    
    switch(e.key) {
        case 'ArrowUp': if (dy !== 10) { dx = 0; dy = -10; } break;
        case 'ArrowDown': if (dy !== -10) { dx = 0; dy = 10; } break;
        case 'ArrowLeft': if (dx !== 10) { dx = -10; dy = 0; } break;
        case 'ArrowRight': if (dx !== -10) { dx = 10; dy = 0; } break;
    }
});

// 初始化显示开始界面
showScreen('start');