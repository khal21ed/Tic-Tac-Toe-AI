const grid = document.querySelector('.grid');
const statusEl = document.getElementById('status');
const restartBtn = document.getElementById('restart-btn');

const human = 'X';
const ai = 'O';
let boardState = Array(9).fill('');
let gameOn = true;

const winCombos = [
  [0,1,2], [3,4,5], [6,7,8],
  [0,3,6], [1,4,7], [2,5,8],
  [0,4,8], [2,4,6]
];

function createBoard() {
  grid.innerHTML = '';
  for (let i = 0; i < 9; i++) {
    const cell = document.createElement('div');
    cell.classList.add('cell');
    cell.dataset.index = i;
    cell.addEventListener('click', cellClick, { once: true });
    grid.appendChild(cell);
  }
}

function cellClick(e) {
  const index = e.target.dataset.index;
  if (boardState[index] !== '' || !gameOn) return;

  placeMark(index, human);

  if (checkWin(boardState, human)) {
    endGame(false, human);
    return;
  } else if (checkTie(boardState)) {
    endGame(true, null);
    return;
  }

  statusEl.textContent = "AI is thinking...";
  setTimeout(() => aiTurn(), 250);
}

function aiTurn() {
  if (!gameOn) return;

  const bestMoveIndex = findBestMove(boardState);
  placeMark(bestMoveIndex, ai);

  if (checkWin(boardState, ai)) {
    endGame(false, ai);
    return;
  } else if (checkTie(boardState)) {
    endGame(true, null);
    return;
  }

  statusEl.textContent = 'Your turn';
}

restartBtn.addEventListener('click', restartGame);

function placeMark(index, player) {
  boardState[index] = player;
  const cell = grid.querySelector(`[data-index='${index}']`);
  if (!cell) return;
  cell.textContent = player;
  cell.classList.add(player.toLowerCase(), 'occupied');
}

function checkWin(board, player) {
  return winCombos.some(combo => combo.every(i => board[i] === player));
}

function checkTie(board) {
  return board.every(cell => cell !== '');
}

function endGame(isTie, winner) {
  gameOn = false;
  if (isTie) {
    statusEl.textContent = "It's a Tie!";
  } else {
    statusEl.textContent = `${winner} Wins!`;
  }
  document.querySelectorAll('.cell').forEach(cell => {
    const newCell = cell.cloneNode(true);
    cell.parentNode.replaceChild(newCell, cell);
  });
}

function restartGame() {
  boardState = Array(9).fill('');
  gameOn = true;
  statusEl.textContent = 'Your turn';
  createBoard();
}

function findBestMove(board) {
  let bestScore = -Infinity;
  let move;
  for (let i = 0; i < board.length; i++) {
    if (board[i] === '') {
      board[i] = ai;
      let score = minimax(board, false);
      board[i] = '';
      if (score > bestScore) {
        bestScore = score;
        move = i;
      }
    }
  }
  return move;
}

function minimax(board, isMaximizing) {
  if (checkWin(board, ai)) return 10;
  if (checkWin(board, human)) return -10;
  if (checkTie(board)) return 0;

  if (isMaximizing) {
    let bestScore = -Infinity;
    for (let i = 0; i < board.length; i++) {
      if (board[i] === '') {
        board[i] = ai;
        let score = minimax(board, false);
        board[i] = '';
        bestScore = Math.max(score, bestScore);
      }
    }
    return bestScore;
  } else {
    let bestScore = Infinity;
    for (let i = 0; i < board.length; i++) {
      if (board[i] === '') {
        board[i] = human;
        let score = minimax(board, true);
        board[i] = '';
        bestScore = Math.min(score, bestScore);
      }
    }
    return bestScore;
  }
}

createBoard();
