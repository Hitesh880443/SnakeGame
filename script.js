/* Simple Snake game with required name input, best score, and touch controls */
(() => {
  const canvas = document.getElementById('gameCanvas');
  const ctx = canvas.getContext('2d');
  const scoreEl = document.getElementById('score');
  const bestScoreEl = document.getElementById('bestScore');
  const countdownOverlay = document.getElementById('countdownOverlay');
  const nameModal = document.getElementById('nameModal');
  const startBtn = document.getElementById('startBtn');
  const playerNameInput = document.getElementById('playerName');
  const playerError = document.getElementById('playerError');
  const gameOverModal = document.getElementById('gameOverModal');
  const finalScoreEl = document.getElementById('finalScore');
  const shareBtn = document.getElementById('shareBtn');
  const copyBtn = document.getElementById('copyBtn');
  const closeBtn = document.getElementById('closeBtn');
  const restartBtn = document.getElementById('restartBtn');

  const grid = 20;
  let tileSize = 20;
  let widthTiles = grid;
  let heightTiles = grid;

  let snake = [];
  let dir = { x: 1, y: 0 };
  let food = { x: 5, y: 5 };
  let score = 0;
  let bestScore = 0;
  let gameInterval = null;
  const speed = 120;
  let playerName = 'Player';

  function vibrate(pattern) {
    if (navigator.vibrate) navigator.vibrate(pattern);
  }

  function resizeCanvas() {
    const rect = canvas.getBoundingClientRect();
    const size = Math.min(rect.width, window.innerHeight - 220);
    canvas.width = Math.floor(size);
    canvas.height = canvas.width;
    tileSize = Math.floor(canvas.width / grid);
  }

  function loadBestScore() {
    bestScore = Number(localStorage.getItem('snakeBest') || 0);
    bestScoreEl.textContent = bestScore;
  }

  function saveBestScore() {
    localStorage.setItem('snakeBest', bestScore);
  }

  function getRandomCell() {
    return {
      x: Math.floor(Math.random() * widthTiles),
      y: Math.floor(Math.random() * heightTiles),
    };
  }

  function placeFood() {
    let tries = 0;
    while (tries < 1000) {
      const candidate = getRandomCell();
      if (!snake.some((segment) => segment.x === candidate.x && segment.y === candidate.y)) {
        food = candidate;
        return;
      }
      tries += 1;
    }
  }

  function resetGame() {
    snake = [{ x: 9, y: 9 }];
    dir = { x: 1, y: 0 };
    score = 0;
    scoreEl.textContent = score;
    placeFood();
    clearInterval(gameInterval);
  }

  function drawCell(x, y, color) {
    ctx.fillStyle = color;
    ctx.fillRect(x * tileSize + 1, y * tileSize + 1, tileSize - 2, tileSize - 2);
  }

  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#09101c';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = 'rgba(255,255,255,0.08)';
    ctx.lineWidth = 1;
    for (let i = 0; i <= widthTiles; i += 1) {
      ctx.beginPath();
      ctx.moveTo(i * tileSize, 0);
      ctx.lineTo(i * tileSize, canvas.height);
      ctx.stroke();
    }
    for (let j = 0; j <= heightTiles; j += 1) {
      ctx.beginPath();
      ctx.moveTo(0, j * tileSize);
      ctx.lineTo(canvas.width, j * tileSize);
      ctx.stroke();
    }

    drawCell(food.x, food.y, '#ff6b6b');

    snake.forEach((segment, index) => {
      drawCell(segment.x, segment.y, index === 0 ? '#38bdf8' : '#0ea5e9');
    });
  }

  function gameOver() {
    clearInterval(gameInterval);
    finalScoreEl.textContent = score;
    document.getElementById('finalMsg').textContent = `${playerName} scored ${score}`;
    gameOverModal.classList.remove('hidden');
    vibrate([50, 30, 50]);
  }

  function step() {
    const head = { x: snake[0].x + dir.x, y: snake[0].y + dir.y };

    if (head.x < 0 || head.x >= widthTiles || head.y < 0 || head.y >= heightTiles) {
      return gameOver();
    }

    if (snake.some((segment) => segment.x === head.x && segment.y === head.y)) {
      return gameOver();
    }

    snake.unshift(head);
    if (head.x === food.x && head.y === food.y) {
      score += 1;
      scoreEl.textContent = score;
      vibrate(20);
      placeFood();
      if (score > bestScore) {
        bestScore = score;
        bestScoreEl.textContent = bestScore;
        saveBestScore();
      }
    } else {
      snake.pop();
    }

    draw();
  }

  function startLoop() {
    clearInterval(gameInterval);
    gameInterval = setInterval(step, speed);
  }

  function validateName() {
    if (!playerNameInput.value.trim()) {
      playerError.classList.remove('hidden');
      return false;
    }
    playerError.classList.add('hidden');
    return true;
  }

  function startCountdown() {
    countdownOverlay.textContent = '3';
    countdownOverlay.classList.remove('hidden');
    let remaining = 3;
    const tick = () => {
      vibrate(30);
      if (remaining === 0) {
        countdownOverlay.classList.add('hidden');
        resetGame();
        startLoop();
        vibrate([25, 10, 25]);
        return;
      }
      countdownOverlay.textContent = remaining;
      remaining -= 1;
      setTimeout(tick, 1000);
    };
    tick();
  }

  function startGame() {
    if (!validateName()) return;
    playerName = playerNameInput.value.trim();
    nameModal.classList.add('hidden');
    countdownOverlay.classList.remove('hidden');
    countdownOverlay.textContent = '3';
    startCountdown();
  }

  function shareScore() {
    const text = `${playerName} scored ${score} in Snake! Try it: ${location.href}`;
    if (navigator.share) {
      navigator.share({ title: 'Snake Score', text, url: location.href }).catch(() => {});
    } else {
      const url = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`;
      window.open(url, '_blank');
    }
  }

  async function copyScore() {
    const text = `${playerName} scored ${score} in Snake!`;
    try {
      await navigator.clipboard.writeText(text);
      alert('Score copied to clipboard');
    } catch {
      alert('Copy failed');
    }
  }

  window.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowUp' && dir.y !== 1) dir = { x: 0, y: -1 };
    if (e.key === 'ArrowDown' && dir.y !== -1) dir = { x: 0, y: 1 };
    if (e.key === 'ArrowLeft' && dir.x !== 1) dir = { x: -1, y: 0 };
    if (e.key === 'ArrowRight' && dir.x !== -1) dir = { x: 1, y: 0 };
  });

  let touchStart = null;
  canvas.addEventListener('touchstart', (e) => {
    touchStart = e.changedTouches[0];
  }, { passive: true });

  canvas.addEventListener('touchend', (e) => {
    if (!touchStart) return;
    const touchEnd = e.changedTouches[0];
    const dx = touchEnd.clientX - touchStart.clientX;
    const dy = touchEnd.clientY - touchStart.clientY;

    if (Math.abs(dx) > Math.abs(dy)) {
      if (dx > 20 && dir.x !== -1) dir = { x: 1, y: 0 };
      if (dx < -20 && dir.x !== 1) dir = { x: -1, y: 0 };
    } else {
      if (dy > 20 && dir.y !== -1) dir = { x: 0, y: 1 };
      if (dy < -20 && dir.y !== 1) dir = { x: 0, y: -1 };
    }
    touchStart = null;
  }, { passive: true });

  startBtn.addEventListener('click', startGame);
  restartBtn.addEventListener('click', () => {
    gameOverModal.classList.add('hidden');
    nameModal.classList.remove('hidden');
  });
  shareBtn.addEventListener('click', shareScore);
  copyBtn.addEventListener('click', copyScore);
  closeBtn.addEventListener('click', () => {
    gameOverModal.classList.add('hidden');
    nameModal.classList.remove('hidden');
  });

  playerNameInput.addEventListener('input', () => {
    if (playerNameInput.value.trim()) {
      playerError.classList.add('hidden');
    }
  });

  window.addEventListener('resize', () => {
    resizeCanvas();
    draw();
  });

  resizeCanvas();
  loadBestScore();
  nameModal.classList.remove('hidden');
})();
