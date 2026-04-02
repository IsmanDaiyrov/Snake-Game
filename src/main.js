import {
  GRID_SIZE,
  createInitialState,
  queueDirection,
  step,
  togglePause,
} from "./snakeLogic.js";

const TICK_MS = 130;
const boardEl = document.getElementById("board");
const scoreEl = document.getElementById("score");
const statusEl = document.getElementById("status");
const restartBtn = document.getElementById("restartBtn");
const pauseBtn = document.getElementById("pauseBtn");
const dpadButtons = Array.from(document.querySelectorAll("[data-dir]"));

let state = createInitialState({ gridSize: GRID_SIZE });
const cells = [];

function indexFor({ x, y }) {
  return y * state.gridSize + x;
}

function buildBoard() {
  const total = state.gridSize * state.gridSize;
  const fragment = document.createDocumentFragment();

  for (let i = 0; i < total; i += 1) {
    const cell = document.createElement("div");
    cell.className = "cell";
    fragment.append(cell);
    cells.push(cell);
  }

  boardEl.innerHTML = "";
  boardEl.append(fragment);
}

function render() {
  cells.forEach((cell) => {
    cell.classList.remove("snake", "food");
  });

  state.snake.forEach((segment) => {
    cells[indexFor(segment)]?.classList.add("snake");
  });

  if (state.food) {
    cells[indexFor(state.food)]?.classList.add("food");
  }

  scoreEl.textContent = String(state.score);

  if (state.status === "running") {
    statusEl.textContent = "Running";
    pauseBtn.textContent = "Pause";
  } else if (state.status === "paused") {
    statusEl.textContent = "Paused";
    pauseBtn.textContent = "Resume";
  } else {
    statusEl.textContent = "Game over";
    pauseBtn.textContent = "Pause";
  }
}

function setDirection(dir) {
  state = queueDirection(state, dir);
}

function restart() {
  state = createInitialState({ gridSize: GRID_SIZE });
  render();
}

const keyDirectionMap = {
  ArrowUp: "up",
  ArrowDown: "down",
  ArrowLeft: "left",
  ArrowRight: "right",
  w: "up",
  W: "up",
  s: "down",
  S: "down",
  a: "left",
  A: "left",
  d: "right",
  D: "right",
};

document.addEventListener("keydown", (event) => {
  if (event.key === " ") {
    state = togglePause(state);
    render();
    return;
  }

  if (event.key === "Enter" && state.status === "gameover") {
    restart();
    return;
  }

  const dir = keyDirectionMap[event.key];
  if (dir) {
    event.preventDefault();
    setDirection(dir);
  }
});

restartBtn.addEventListener("click", restart);
pauseBtn.addEventListener("click", () => {
  state = togglePause(state);
  render();
});

dpadButtons.forEach((button) => {
  button.addEventListener("click", () => {
    setDirection(button.dataset.dir);
  });
});

buildBoard();
render();
setInterval(() => {
  state = step(state);
  render();
}, TICK_MS);
