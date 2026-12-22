(() => {
  'use strict';




  const COLS = 10;
  const ROWS = 20;
  const BLOCK = 30;
  const PREVIEW_BLOCK = 24;
  const NEXT_SMALL_BLOCK = 16;

  const COLORS = {
    I: '#5ee6e6',
    O: '#f6d86a',
    T: '#c59af7',
    S: '#7ee08a',
    Z: '#f07a8a',
    J: '#6ea8ff',
    L: '#ffb36b',
    ghost: 'rgba(255, 255, 255, 0.10)',
    grid: 'rgba(255, 255, 255, 0.04)',
    gridLine: 'rgba(255, 255, 255, 0.055)',
  };


  const SHAPES = {
    I: [
      [[0,0,0,0],[1,1,1,1],[0,0,0,0],[0,0,0,0]],
      [[0,0,1,0],[0,0,1,0],[0,0,1,0],[0,0,1,0]],
      [[0,0,0,0],[0,0,0,0],[1,1,1,1],[0,0,0,0]],
      [[0,1,0,0],[0,1,0,0],[0,1,0,0],[0,1,0,0]],
    ],
    O: [
      [[0,1,1,0],[0,1,1,0],[0,0,0,0],[0,0,0,0]],
      [[0,1,1,0],[0,1,1,0],[0,0,0,0],[0,0,0,0]],
      [[0,1,1,0],[0,1,1,0],[0,0,0,0],[0,0,0,0]],
      [[0,1,1,0],[0,1,1,0],[0,0,0,0],[0,0,0,0]],
    ],
    T: [
      [[0,1,0],[1,1,1],[0,0,0]],
      [[0,1,0],[0,1,1],[0,1,0]],
      [[0,0,0],[1,1,1],[0,1,0]],
      [[0,1,0],[1,1,0],[0,1,0]],
    ],
    S: [
      [[0,1,1],[1,1,0],[0,0,0]],
      [[0,1,0],[0,1,1],[0,0,1]],
      [[0,0,0],[0,1,1],[1,1,0]],
      [[1,0,0],[1,1,0],[0,1,0]],
    ],
    Z: [
      [[1,1,0],[0,1,1],[0,0,0]],
      [[0,0,1],[0,1,1],[0,1,0]],
      [[0,0,0],[1,1,0],[0,1,1]],
      [[0,1,0],[1,1,0],[1,0,0]],
    ],
    J: [
      [[1,0,0],[1,1,1],[0,0,0]],
      [[0,1,1],[0,1,0],[0,1,0]],
      [[0,0,0],[1,1,1],[0,0,1]],
      [[0,1,0],[0,1,0],[1,1,0]],
    ],
    L: [
      [[0,0,1],[1,1,1],[0,0,0]],
      [[0,1,0],[0,1,0],[0,1,1]],
      [[0,0,0],[1,1,1],[1,0,0]],
      [[1,1,0],[0,1,0],[0,1,0]],
    ],
  };

  const PIECE_TYPES = ['I', 'O', 'T', 'S', 'Z', 'J', 'L'];



  const KICKS_JLSTZ = {
    '0>1': [[0,0],[-1,0],[-1,1],[0,-2],[-1,-2]],
    '1>0': [[0,0],[1,0],[1,-1],[0,2],[1,2]],
    '1>2': [[0,0],[1,0],[1,-1],[0,2],[1,2]],
    '2>1': [[0,0],[-1,0],[-1,1],[0,-2],[-1,-2]],
    '2>3': [[0,0],[1,0],[1,1],[0,-2],[1,-2]],
    '3>2': [[0,0],[-1,0],[-1,-1],[0,2],[-1,2]],
    '3>0': [[0,0],[-1,0],[-1,-1],[0,2],[-1,2]],
    '0>3': [[0,0],[1,0],[1,1],[0,-2],[1,-2]],
  };
  const KICKS_I = {
    '0>1': [[0,0],[-2,0],[1,0],[-2,-1],[1,2]],
    '1>0': [[0,0],[2,0],[-1,0],[2,1],[-1,-2]],
    '1>2': [[0,0],[-1,0],[2,0],[-1,2],[2,-1]],
    '2>1': [[0,0],[1,0],[-2,0],[1,-2],[-2,1]],
    '2>3': [[0,0],[2,0],[-1,0],[2,1],[-1,-2]],
    '3>2': [[0,0],[-2,0],[1,0],[-2,-1],[1,2]],
    '3>0': [[0,0],[1,0],[-2,0],[1,-2],[-2,1]],
    '0>3': [[0,0],[-1,0],[2,0],[-1,2],[2,-1]],
  };

  const SCORE_TABLE = { 1: 100, 2: 300, 3: 500, 4: 800 };
  const LINES_PER_LEVEL = 10;

  const TIPS = [
    'Clear 4 lines at once for a <span class="accent">Tetris</span> bonus.',
    'Use <span class="accent">Hold</span> (C) to save a piece for the perfect moment.',
    'The <span class="accent">ghost piece</span> shows where you\'ll land.',
    'Hard drop with <span class="accent">Space</span> for speed and extra points.',
    'Plan ahead — watch the <span class="accent">Next</span> queue.',
    'Flat stacks are easier to manage than spiky ones.',
  ];




  const boardCanvas = document.getElementById('board');
  const ctx = boardCanvas.getContext('2d');
  const holdCanvas = document.getElementById('hold-canvas');
  const holdCtx = holdCanvas.getContext('2d');
  const nextCanvases = [
    document.getElementById('next-canvas-0'),
    document.getElementById('next-canvas-1'),
    document.getElementById('next-canvas-2'),
  ];
  const nextCtxs = nextCanvases.map(c => c.getContext('2d'));

  const scoreEl = document.getElementById('score');
  const levelEl = document.getElementById('level');
  const linesEl = document.getElementById('lines');
  const highScoreEl = document.getElementById('high-score');

  const overlay = document.getElementById('overlay');
  const pauseOverlay = document.getElementById('pause-overlay');
  const overlayScore = document.getElementById('overlay-score');
  const overlayLevel = document.getElementById('overlay-level');
  const overlayLines = document.getElementById('overlay-lines');
  const overlayTitle = document.getElementById('overlay-title');
  const overlayEyebrow = document.getElementById('overlay-eyebrow');

  const btnPause = document.getElementById('btn-pause');
  const btnRestart = document.getElementById('btn-restart');
  const btnPlayAgain = document.getElementById('btn-play-again');
  const btnResume = document.getElementById('btn-resume');
  const pauseIcon = document.getElementById('pause-icon');
  const pauseLabel = document.getElementById('pause-label');
  const statusText = document.getElementById('status-text');
  const liveDot = document.querySelector('.live-dot');
  const holdEmpty = document.getElementById('hold-empty');
  const tipText = document.getElementById('tip-text');




  let board = createMatrix(COLS, ROWS);
  let current = null;
  let nextQueue = [];
  let holdType = null;
  let holdUsed = false;

  let score = 0;
  let level = 1;
  let lines = 0;
  let highScore = loadHighScore();

  let dropCounter = 0;
  let dropInterval = 1000;
  let lastTime = 0;
  let running = false;
  let paused = false;
  let gameOver = false;
  let animId = null;


  let clearingRows = [];
  let clearAnimTimer = 0;
  const CLEAR_ANIM_DURATION = 220;




  function createMatrix(w, h) {
    const m = [];
    for (let y = 0; y < h; y++) {
      m.push(new Array(w).fill(null));
    }
    return m;
  }

  function cloneMatrix(m) {
    return m.map(row => row.slice());
  }

  function randomBag() {
    const bag = PIECE_TYPES.slice();
    for (let i = bag.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [bag[i], bag[j]] = [bag[j], bag[i]];
    }
    return bag;
  }

  function refillQueue() {
    while (nextQueue.length < 7) {
      nextQueue.push(...randomBag());
    }
  }

  function loadHighScore() {
    try {
      return parseInt(localStorage.getItem('tetris_highscore') || '0', 10) || 0;
    } catch (e) {
      return 0;
    }
  }

  function saveHighScore(val) {
    try { localStorage.setItem('tetris_highscore', String(val)); } catch (e) {  }
  }

  function pickTip() {
    tipText.innerHTML = TIPS[Math.floor(Math.random() * TIPS.length)];
  }




  function createPiece(type) {
    return {
      type,
      rotation: 0,
      x: 3,
      y: type === 'I' ? -1 : 0,
    };
  }

  function getMatrix(piece) {
    return SHAPES[piece.type][piece.rotation];
  }

  function spawnPiece() {
    refillQueue();
    const type = nextQueue.shift();
    refillQueue();
    current = createPiece(type);

    const m = getMatrix(current);
    const w = m[0].length;
    current.x = Math.floor((COLS - w) / 2);
    current.y = type === 'I' ? -1 : 0;
    holdUsed = false;

    if (collides(board, current, current.x, current.y, current.rotation)) {

      endGame();
    }
    renderNext();
  }

  function collides(matrix, piece, offX, offY, rotation) {
    const shape = SHAPES[piece.type][rotation];
    for (let y = 0; y < shape.length; y++) {
      for (let x = 0; x < shape[y].length; x++) {
        if (!shape[y][x]) continue;
        const nx = offX + x;
        const ny = offY + y;
        if (nx < 0 || nx >= COLS || ny >= ROWS) return true;
        if (ny >= 0 && matrix[ny][nx]) return true;
      }
    }
    return false;
  }

  function merge(matrix, piece) {
    const shape = getMatrix(piece);
    for (let y = 0; y < shape.length; y++) {
      for (let x = 0; x < shape[y].length; x++) {
        if (!shape[y][x]) continue;
        const ny = piece.y + y;
        const nx = piece.x + x;
        if (ny >= 0 && ny < ROWS && nx >= 0 && nx < COLS) {
          matrix[ny][nx] = piece.type;
        }
      }
    }
  }

  function canPlay() {
    return !!current && !gameOver && !paused && clearingRows.length === 0;
  }

  function rotatePiece(dir) {
    if (!canPlay()) return;
    const from = current.rotation;
    const to = (current.rotation + dir + 4) % 4;
    const kicks = current.type === 'I' ? KICKS_I : (current.type === 'O' ? { [`${from}>${to}`]: [[0,0]] } : KICKS_JLSTZ);
    const key = `${from}>${to}`;
    const tests = kicks[key] || [[0,0]];
    for (let i = 0; i < tests.length; i++) {
      const [kx, ky] = tests[i];
      const nx = current.x + kx;
      const ny = current.y - ky;
      if (!collides(board, current, nx, ny, to)) {
        current.x = nx;
        current.y = ny;
        current.rotation = to;
        return true;
      }
    }
    return false;
  }

  function movePiece(dx) {
    if (!canPlay()) return;
    const nx = current.x + dx;
    if (!collides(board, current, nx, current.y, current.rotation)) {
      current.x = nx;
      return true;
    }
    return false;
  }

  function softDrop() {
    if (!canPlay()) return false;
    const ny = current.y + 1;
    if (!collides(board, current, current.x, ny, current.rotation)) {
      current.y = ny;
      score += 1;
      updateHUD();
      return true;
    }
    lockPiece();
    return false;
  }

  function hardDrop() {
    if (!canPlay()) return;
    let dist = 0;
    while (!collides(board, current, current.x, current.y + 1, current.rotation)) {
      current.y++;
      dist++;
    }
    score += dist * 2;
    updateHUD();
    lockPiece();
  }

  function getGhostY() {
    if (!current) return 0;
    let gy = current.y;
    while (!collides(board, current, current.x, gy + 1, current.rotation)) {
      gy++;
    }
    return gy;
  }

  function holdPiece() {
    if (!canPlay() || holdUsed) return;
    const currentType = current.type;
    if (holdType === null) {
      holdType = currentType;
      spawnPiece();
    } else {
      const swap = holdType;
      holdType = currentType;
      current = createPiece(swap);
      const m = getMatrix(current);
      current.x = Math.floor((COLS - m[0].length) / 2);
      current.y = swap === 'I' ? -1 : 0;
      if (collides(board, current, current.x, current.y, current.rotation)) {
        endGame();
      }
    }
    holdUsed = true;
    renderHold();
    renderNext();
  }




  function lockPiece() {
    merge(board, current);
    const cleared = findFullRows();
    if (cleared.length > 0) {
      clearingRows = cleared;
      clearAnimTimer = CLEAR_ANIM_DURATION;

    } else {
      spawnPiece();
    }
  }

  function findFullRows() {
    const rows = [];
    for (let y = 0; y < ROWS; y++) {
      if (board[y].every(cell => cell !== null)) {
        rows.push(y);
      }
    }
    return rows;
  }

  function applyLineClear() {
    const count = clearingRows.length;
    if (count === 0) return;

    const remaining = board.filter((_, idx) => clearingRows.indexOf(idx) === -1);
    while (remaining.length < ROWS) {
      remaining.unshift(new Array(COLS).fill(null));
    }
    board = remaining;


    const base = SCORE_TABLE[count] || 0;
    score += base * level;
    lines += count;
    const newLevel = Math.floor(lines / LINES_PER_LEVEL) + 1;
    if (newLevel > level) {
      level = newLevel;
      dropInterval = Math.max(80, 1000 - (level - 1) * 75);
    }
    updateHUD();
    clearingRows = [];
    spawnPiece();
  }

  function updateHUD() {
    scoreEl.textContent = score.toLocaleString('en-US');
    levelEl.textContent = level;
    linesEl.textContent = lines;
    if (score > highScore) {
      highScore = score;
      highScoreEl.textContent = highScore.toLocaleString('en-US');
      saveHighScore(highScore);
    }
  }




  function clearCanvas(c, context) {
    context.clearRect(0, 0, c.width, c.height);
  }

  function drawCell(context, x, y, size, color, alpha = 1) {
    const px = x * size;
    const py = y * size;
    const gap = 1;
    const inner = size - gap * 2;

    context.save();
    context.globalAlpha = alpha;


    context.fillStyle = color;
    context.fillRect(px + gap, py + gap, inner, inner);



    context.fillStyle = 'rgba(255,255,255,0.28)';
    context.fillRect(px + gap, py + gap, inner, Math.max(2, inner * 0.18));
    context.fillRect(px + gap, py + gap, Math.max(2, inner * 0.18), inner);


    context.fillStyle = 'rgba(0,0,0,0.25)';
    context.fillRect(px + gap, py + gap + inner - Math.max(2, inner * 0.18), inner, Math.max(2, inner * 0.18));
    context.fillRect(px + gap + inner - Math.max(2, inner * 0.18), py + gap, Math.max(2, inner * 0.18), inner);


    const inset = Math.max(3, Math.floor(inner * 0.22));
    context.fillStyle = color;
    context.globalAlpha = alpha * 0.9;
    context.fillRect(px + gap + inset, py + gap + inset, inner - inset * 2, inner - inset * 2);


    context.fillStyle = 'rgba(255,255,255,0.12)';
    context.fillRect(px + gap + inset, py + gap + inset, inner - inset * 2, Math.max(1, (inner - inset * 2) * 0.3));

    context.restore();
  }

  function drawBoard() {
    clearCanvas(boardCanvas, ctx);


    ctx.fillStyle = '#0a0d14';
    ctx.fillRect(0, 0, boardCanvas.width, boardCanvas.height);


    ctx.strokeStyle = COLORS.gridLine;
    ctx.lineWidth = 1;
    for (let x = 0; x <= COLS; x++) {
      ctx.beginPath();
      ctx.moveTo(x * BLOCK + 0.5, 0);
      ctx.lineTo(x * BLOCK + 0.5, ROWS * BLOCK);
      ctx.stroke();
    }
    for (let y = 0; y <= ROWS; y++) {
      ctx.beginPath();
      ctx.moveTo(0, y * BLOCK + 0.5);
      ctx.lineTo(COLS * BLOCK, y * BLOCK + 0.5);
      ctx.stroke();
    }


    for (let x = 0; x < COLS; x++) {
      if (x % 2 === 0) {
        ctx.fillStyle = 'rgba(255,255,255,0.008)';
        ctx.fillRect(x * BLOCK, 0, BLOCK, ROWS * BLOCK);
      }
    }


    for (let y = 0; y < ROWS; y++) {
      for (let x = 0; x < COLS; x++) {
        const cell = board[y][x];
        if (cell) {

          if (clearingRows.length > 0 && clearingRows.indexOf(y) !== -1) {
            const t = clearAnimTimer / CLEAR_ANIM_DURATION;
            const flash = Math.sin(t * Math.PI * 4) > 0;
            if (flash) {
              drawCell(ctx, x, y, BLOCK, '#ffffff', 0.9);
            } else {
              drawCell(ctx, x, y, BLOCK, COLORS[cell], 0.4);
            }
          } else {
            drawCell(ctx, x, y, BLOCK, COLORS[cell], 1);
          }
        }
      }
    }


    if (current && !gameOver && clearingRows.length === 0) {
      const gy = getGhostY();
      if (gy !== current.y) {
        const shape = getMatrix(current);
        for (let y = 0; y < shape.length; y++) {
          for (let x = 0; x < shape[y].length; x++) {
            if (!shape[y][x]) continue;
            const px = current.x + x;
            const py = gy + y;
            if (py >= 0) {
              drawGhostCell(ctx, px, py, BLOCK, COLORS[current.type]);
            }
          }
        }
      }
    }


    if (current && clearingRows.length === 0) {
      const shape = getMatrix(current);
      for (let y = 0; y < shape.length; y++) {
        for (let x = 0; x < shape[y].length; x++) {
          if (!shape[y][x]) continue;
          const px = current.x + x;
          const py = current.y + y;
          if (py >= 0) {
            drawCell(ctx, px, py, BLOCK, COLORS[current.type], 1);
          }
        }
      }
    }


    const grad = ctx.createLinearGradient(0, 0, 0, 24);
    grad.addColorStop(0, 'rgba(10,13,20,0.6)');
    grad.addColorStop(1, 'rgba(10,13,20,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, boardCanvas.width, 24);


    ctx.fillStyle = 'rgba(124, 247, 212, 0.08)';
    ctx.fillRect(0, ROWS * BLOCK - 2, COLS * BLOCK, 2);
  }

  function drawGhostCell(context, x, y, size, color) {
    const px = x * size;
    const py = y * size;
    const gap = 1;
    const inner = size - gap * 2;
    context.save();
    context.strokeStyle = color;
    context.globalAlpha = 0.35;
    context.lineWidth = 1;
    context.strokeRect(px + gap + 1.5, py + gap + 1.5, inner - 3, inner - 3);
    context.globalAlpha = 0.07;
    context.fillStyle = color;
    context.fillRect(px + gap + 2, py + gap + 2, inner - 4, inner - 4);
    context.restore();
  }

  function drawPreview(canvasEl, context, type, blockSize) {
    clearCanvas(canvasEl, context);
    context.fillStyle = '#0f131b';
    context.fillRect(0, 0, canvasEl.width, canvasEl.height);

    if (!type) return;
    const shape = SHAPES[type][0];

    let minX = 99, minY = 99, maxX = -1, maxY = -1;
    for (let y = 0; y < shape.length; y++) {
      for (let x = 0; x < shape[y].length; x++) {
        if (shape[y][x]) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
      }
    }
    const pieceW = (maxX - minX + 1) * blockSize;
    const pieceH = (maxY - minY + 1) * blockSize;
    const offsetX = Math.floor((canvasEl.width - pieceW) / 2) - minX * blockSize;
    const offsetY = Math.floor((canvasEl.height - pieceH) / 2) - minY * blockSize;

    for (let y = 0; y < shape.length; y++) {
      for (let x = 0; x < shape[y].length; x++) {
        if (shape[y][x]) {
          drawCellOffset(context, offsetX + x * blockSize, offsetY + y * blockSize, blockSize, COLORS[type], 1);
        }
      }
    }
  }

  function drawCellOffset(context, px, py, size, color, alpha) {
    const gap = 1;
    const inner = size - gap * 2;
    context.save();
    context.globalAlpha = alpha;
    context.fillStyle = color;
    context.fillRect(px + gap, py + gap, inner, inner);

    context.fillStyle = 'rgba(255,255,255,0.28)';
    context.fillRect(px + gap, py + gap, inner, Math.max(2, inner * 0.18));
    context.fillRect(px + gap, py + gap, Math.max(2, inner * 0.18), inner);

    context.fillStyle = 'rgba(0,0,0,0.25)';
    context.fillRect(px + gap, py + gap + inner - Math.max(2, inner * 0.18), inner, Math.max(2, inner * 0.18));
    context.fillRect(px + gap + inner - Math.max(2, inner * 0.18), py + gap, Math.max(2, inner * 0.18), inner);

    const inset = Math.max(3, Math.floor(inner * 0.22));
    context.fillStyle = color;
    context.globalAlpha = alpha * 0.9;
    context.fillRect(px + gap + inset, py + gap + inset, inner - inset * 2, inner - inset * 2);
    context.fillStyle = 'rgba(255,255,255,0.12)';
    context.fillRect(px + gap + inset, py + gap + inset, inner - inset * 2, Math.max(1, (inner - inset * 2) * 0.3));
    context.restore();
  }

  function renderHold() {
    drawPreview(holdCanvas, holdCtx, holdType, PREVIEW_BLOCK);
    if (holdType) {
      holdEmpty.classList.add('hidden');
    } else {
      holdEmpty.classList.remove('hidden');
    }
  }

  function renderNext() {
    for (let i = 0; i < nextCanvases.length; i++) {
      const type = nextQueue[i] || null;
      const size = i === 0 ? PREVIEW_BLOCK : NEXT_SMALL_BLOCK;
      drawPreview(nextCanvases[i], nextCtxs[i], type, size);
    }
  }




  function update(time = 0) {
    if (!running) return;
    const delta = time - lastTime;
    lastTime = time;

    if (!paused && !gameOver) {
      if (clearingRows.length > 0) {
        clearAnimTimer -= delta;
        if (clearAnimTimer <= 0) {
          applyLineClear();
        }
      } else {
        dropCounter += delta;
        if (dropCounter > dropInterval) {
          dropPiece();
        }
      }
    }

    drawBoard();
    animId = requestAnimationFrame(update);
  }

  function dropPiece() {
    if (!current) return;
    const ny = current.y + 1;
    if (!collides(board, current, current.x, ny, current.rotation)) {
      current.y = ny;
    } else {
      lockPiece();
    }
    dropCounter = 0;
  }




  function resetGame() {
    board = createMatrix(COLS, ROWS);
    score = 0;
    level = 1;
    lines = 0;
    dropInterval = 1000;
    dropCounter = 0;
    nextQueue = [];
    holdType = null;
    holdUsed = false;
    current = null;
    clearingRows = [];
    clearAnimTimer = 0;
    gameOver = false;
    paused = false;

    overlay.classList.add('hidden');
    pauseOverlay.classList.add('hidden');
    updateHUD();
    renderHold();
    refillQueue();
    spawnPiece();
    renderNext();
    pickTip();
    setStatus('playing');
  }

  function startGame() {
    resetGame();
    running = true;
    lastTime = performance.now();
    cancelAnimationFrame(animId);
    animId = requestAnimationFrame(update);
  }

  function endGame() {
    gameOver = true;
    running = true;

    if (score > highScore) {
      highScore = score;
      saveHighScore(highScore);
    }
    highScoreEl.textContent = highScore.toLocaleString('en-US');
    overlayScore.textContent = score.toLocaleString('en-US');
    overlayLevel.textContent = level;
    overlayLines.textContent = lines;
    overlayEyebrow.textContent = 'GAME OVER';
    overlayTitle.textContent = score > 0 ? 'Nice run.' : 'So close.';
    overlay.classList.remove('hidden');
    pauseOverlay.classList.add('hidden');
    setStatus('gameover');
  }

  function togglePause() {
    if (gameOver) return;
    if (!running) {
      startGame();
      return;
    }
    paused = !paused;
    if (paused) {
      pauseOverlay.classList.remove('hidden');
      pauseIcon.textContent = '▶';
      pauseLabel.textContent = 'Resume';
      setStatus('paused');
    } else {
      pauseOverlay.classList.add('hidden');
      pauseIcon.textContent = '⏸';
      pauseLabel.textContent = 'Pause';
      setStatus('playing');
      lastTime = performance.now();
    }
  }

  function setStatus(state) {
    liveDot.classList.remove('paused', 'off');
    if (state === 'playing') {
      statusText.textContent = 'Playing';
      pauseIcon.textContent = '⏸';
      pauseLabel.textContent = 'Pause';
    } else if (state === 'paused') {
      statusText.textContent = 'Paused';
      liveDot.classList.add('paused');
    } else if (state === 'gameover') {
      statusText.textContent = 'Game over';
      liveDot.classList.add('off');
      pauseIcon.textContent = '⏸';
      pauseLabel.textContent = 'Pause';
    }
  }




  function handleKeyDown(e) {
    const key = e.key;


    if (['ArrowLeft','ArrowRight','ArrowUp','ArrowDown',' ','Spacebar','c','C','p','P','Enter'].includes(key)) {
      e.preventDefault();
    }

    if (key === 'Enter') {
      if (gameOver) {
        startGame();
      } else if (!running) {
        startGame();
      }
      return;
    }

    if (key === 'p' || key === 'P') {
      togglePause();
      return;
    }

    if (gameOver || paused) return;

    switch (key) {
      case 'ArrowLeft':
        movePiece(-1);
        break;
      case 'ArrowRight':
        movePiece(1);
        break;
      case 'ArrowDown':
        softDrop();
        dropCounter = 0;
        break;
      case 'ArrowUp':
        rotatePiece(1);
        break;
      case ' ':
      case 'Spacebar':
        hardDrop();
        break;
      case 'c':
      case 'C':
        holdPiece();
        break;
      default:
        break;
    }
  }




  btnRestart.addEventListener('click', () => {
    startGame();
    btnRestart.blur();
  });

  btnPlayAgain.addEventListener('click', () => {
    startGame();
  });

  btnPause.addEventListener('click', () => {
    togglePause();
    btnPause.blur();
  });

  btnResume.addEventListener('click', () => {
    togglePause();
  });

  window.addEventListener('keydown', handleKeyDown);

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && running && !paused && !gameOver) {
      togglePause();
    }
  });




  function init() {
    highScoreEl.textContent = highScore.toLocaleString('en-US');
    pickTip();

    renderHold();
    nextCanvases.forEach((c, i) => {
      const size = i === 0 ? PREVIEW_BLOCK : NEXT_SMALL_BLOCK;
      drawPreview(c, nextCtxs[i], null, size);
    });
    drawBoard();

    startGame();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
