export const GRID_SIZE = 20;

const DIRECTIONS = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
};

const OPPOSITE = {
  up: "down",
  down: "up",
  left: "right",
  right: "left",
};

function toKey(point) {
  return `${point.x},${point.y}`;
}

export function isInsideGrid(point, gridSize = GRID_SIZE) {
  return (
    point.x >= 0 && point.y >= 0 && point.x < gridSize && point.y < gridSize
  );
}

export function placeFood(snake, gridSize = GRID_SIZE, randomFn = Math.random) {
  const occupied = new Set(snake.map(toKey));
  const freeCells = [];

  for (let y = 0; y < gridSize; y += 1) {
    for (let x = 0; x < gridSize; x += 1) {
      const candidate = { x, y };
      if (!occupied.has(toKey(candidate))) {
        freeCells.push(candidate);
      }
    }
  }

  if (freeCells.length === 0) {
    return null;
  }

  const index = Math.floor(randomFn() * freeCells.length);
  return freeCells[index];
}

export function createInitialState({
  gridSize = GRID_SIZE,
  randomFn = Math.random,
} = {}) {
  const center = Math.floor(gridSize / 2);
  const snake = [{ x: center, y: center }];

  return {
    gridSize,
    snake,
    direction: "right",
    pendingDirection: "right",
    food: placeFood(snake, gridSize, randomFn),
    score: 0,
    status: "running",
  };
}

export function queueDirection(state, nextDirection) {
  if (!DIRECTIONS[nextDirection] || state.status !== "running") {
    return state;
  }

  if (OPPOSITE[state.direction] === nextDirection) {
    return state;
  }

  return { ...state, pendingDirection: nextDirection };
}

export function togglePause(state) {
  if (state.status === "running") {
    return { ...state, status: "paused" };
  }

  if (state.status === "paused") {
    return { ...state, status: "running" };
  }

  return state;
}

export function step(state, randomFn = Math.random) {
  if (state.status !== "running") {
    return state;
  }

  const direction = state.pendingDirection;
  const delta = DIRECTIONS[direction];
  const nextHead = {
    x: state.snake[0].x + delta.x,
    y: state.snake[0].y + delta.y,
  };

  if (!isInsideGrid(nextHead, state.gridSize)) {
    return { ...state, status: "gameover" };
  }

  const growing = Boolean(
    state.food && nextHead.x === state.food.x && nextHead.y === state.food.y,
  );
  const nextSnake = [nextHead, ...state.snake];

  if (!growing) {
    nextSnake.pop();
  }

  const bodyWithoutHead = nextSnake.slice(1);
  if (
    bodyWithoutHead.some(
      (segment) => segment.x === nextHead.x && segment.y === nextHead.y,
    )
  ) {
    return { ...state, status: "gameover" };
  }

  if (growing) {
    const food = placeFood(nextSnake, state.gridSize, randomFn);
    return {
      ...state,
      snake: nextSnake,
      direction,
      pendingDirection: direction,
      food,
      score: state.score + 1,
    };
  }

  return {
    ...state,
    snake: nextSnake,
    direction,
    pendingDirection: direction,
  };
}
