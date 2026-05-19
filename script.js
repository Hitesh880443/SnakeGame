/* Snake game — responsive canvas, keyboard + touch, share score */
(() => {
  const canvas = document.getElementById('gameCanvas');
  const ctx = canvas.getContext('2d');
  const scoreEl = document.getElementById('score');
  const nameModal = document.getElementById('nameModal');
  const startBtn = document.getElementById('startBtn');
  const playerNameInput = document.getElementById('playerName');
  const gameOverModal = document.getElementById('gameOverModal');
  const finalScoreEl = document.getElementById('finalScore');
  const shareBtn = document.getElementById('shareBtn');
  const copyBtn = document.getElementById('copyBtn');
  const closeBtn = document.getElementById('closeBtn');
  const restartBtn = document.getElementById('restartBtn');

  let grid = 20;
  let tileSize = 20;
  let widthTiles = 20;
  let heightTiles = 20;

  let snake = [];
  let dir = { x: 1, y: 0 };
  let food = { x: 5, y: 5 };
  let score = 0;
  let gameInterval = null;
  let speed = 120; // ms per step
  let playerName = 'Player';

  function resizeCanvas() {
    const rect = canvas.getBoundingClientRect();
    // keep square based on width
    const size = Math.min(rect.width, window.innerHeight - 200);
    canvas.width = Math.floor(size);
    canvas.height = canvas.width;
    // tile size = canvas.width / grid
    tileSize = Math.floor(canvas.width / grid);
    widthTiles = grid;
    heightTiles = grid;
  }

  function resetGame() {
    snake = [{ x: 9, y: 9 }];
    dir = { x: 1, y: 0 };
    placeFood();
    score = 0;
    scoreEl.textContent = score;
    clearInterval(gameInterval);
  }

  function placeFood() {
    let tries = 0;
    while (tries++ < 1000) {
      const x = Math.floor(Math.random() * widthTiles);
      const y = Math.floor(Math.random() * heightTiles);
      if (!snake.some(s => s.x === x && s.y === y)) {
        food = { x, y };
        return;
      }
    }
  }

  function drawCell(x, y, color) {
    ctx.fillStyle = color;
    ctx.fillRect(x * tileSize + 1, y * tileSize + 1, tileSize - 2, tileSize - 2);
  }

  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    // subtle grid
    ctx.strokeStyle = 'rgba(255,255,255,0.02)';
    ctx.lineWidth = 1;
    for (let i = 0; i < widthTiles; i++) {
      ctx.beginPath();
      ctx.moveTo(i * tileSize, 0);
      ctx.lineTo(i * tileSize, canvas.height);
      ctx.stroke();
    }
    // food
    drawCell(food.x, food.y, '#ff5c5c');
    // snake
    for (let i = 0; i < snake.length; i++) {
      const s = snake[i];
      drawCell(s.x, s.y, i === 0 ? '#22c1c3' : '#197b7b');
    }
  }

  function step() {
    const head = { x: snake[0].x + dir.x, y: snake[0].y + dir.y };
    // wall collision -> game over
    if (head.x < 0 || head.x >= widthTiles || head.y < 0 || head.y >= heightTiles) {
      return gameOver();
    }
    // self collision
    if (snake.some(s => s.x === head.x && s.y === head.y)) return gameOver();

    snake.unshift(head);
    // eat
    if (head.x === food.x && head.y === food.y) {
      score += 1;
      scoreEl.textContent = score;
      placeFood();
    } else {
      snake.pop();
    }
    draw();
  }

  function startLoop() {
    clearInterval(gameInterval);
    gameInterval = setInterval(step, speed);
  }

  function startGame() {
    playerName = (playerNameInput.value || 'Player').trim();
    if (playerName === '') playerName = 'Player';
    nameModal.classList.add('hidden');
    resetGame();
    startLoop();
  }

  function gameOver() {
    clearInterval(gameInterval);
    finalScoreEl.textContent = score;
    document.getElementById('finalMsg').textContent = `${playerName} scored ${score}`;
    gameOverModal.classList.remove('hidden');
  }

  // controls
  window.addEventListener('keydown', e => {
    const key = e.key;
    if (key === 'ArrowUp' && dir.y !== 1) dir = { x: 0, y: -1 };
    if (key === 'ArrowDown' && dir.y !== -1) dir = { x: 0, y: 1 };
    if (key === 'ArrowLeft' && dir.x !== 1) dir = { x: -1, y: 0 };
    if (key === 'ArrowRight' && dir.x !== -1) dir = { x: 1, y: 0 };
  });

  // touch swipe
  let touchStart = null;
  canvas.addEventListener('touchstart', e => { touchStart = e.changedTouches[0]; }, { passive: true });
  canvas.addEventListener('touchend', e => {
    if (!touchStart) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - touchStart.clientX;
    const dy = t.clientY - touchStart.clientY;
    if (Math.abs(dx) > Math.abs(dy)) {
      if (dx > 20 && dir.x !== -1) dir = { x: 1, y: 0 };
      if (dx < -20 && dir.x !== 1) dir = { x: -1, y: 0 };
    } else {
      if (dy > 20 && dir.y !== -1) dir = { x: 0, y: 1 };
      if (dy < -20 && dir.y !== 1) dir = { x: 0, y: -1 };
    }
    touchStart = null;
  }, { passive: true });

  // share / copy
  async function shareScore() {
    const text = `${playerName} scored ${score} in Snake! Try it: ${location.href}`;
    if (navigator.share) {
      try { await navigator.share({ title: 'My Snake score', text, url: location.href }); }
      catch (err) { console.log('Share cancelled', err); }
    } else {
      // fallback to twitter
      const url = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`;
      window.open(url, '_blank');
    }
  }

  async function copyScore() {
    const text = `${playerName} scored ${score} in Snake!`;
    try { await navigator.clipboard.writeText(text); alert('Score copied to clipboard'); }
    catch (err) { alert('Copy failed'); }
  }

  // UI hooks
  startBtn.addEventListener('click', startGame);
  restartBtn.addEventListener('click', () => { nameModal.classList.remove('hidden'); gameOverModal.classList.add('hidden'); });
  shareBtn.addEventListener('click', shareScore);
  copyBtn.addEventListener('click', copyScore);
  closeBtn.addEventListener('click', () => { gameOverModal.classList.add('hidden'); nameModal.classList.remove('hidden'); });

  // responsive
  window.addEventListener('resize', () => { resizeCanvas(); draw(); });
  // initial
  resizeCanvas();
  // show name prompt
  nameModal.classList.remove('hidden');

})();
