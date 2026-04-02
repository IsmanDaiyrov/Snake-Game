import test from "node:test";
import assert from "node:assert/strict";

import {
  createInitialState,
  placeFood,
  queueDirection,
  step,
} from "../src/snakeLogic.js";

function fixedRandom(value) {
  return () => value;
}

test("snake moves one cell per tick in current direction", () => {
  const initial = createInitialState({
    gridSize: 10,
    randomFn: fixedRandom(0),
  });
  const next = step(initial, fixedRandom(0));

  assert.equal(next.snake[0].x, initial.snake[0].x + 1);
  assert.equal(next.snake[0].y, initial.snake[0].y);
});

test("cannot reverse direction directly", () => {
  const initial = createInitialState({
    gridSize: 10,
    randomFn: fixedRandom(0),
  });
  const queued = queueDirection(initial, "left");

  assert.equal(queued.pendingDirection, "right");
});

test("grows and increments score when food is eaten", () => {
  const initial = createInitialState({
    gridSize: 10,
    randomFn: fixedRandom(0.2),
  });
  const withFoodAhead = {
    ...initial,
    food: { x: initial.snake[0].x + 1, y: initial.snake[0].y },
  };

  const next = step(withFoodAhead, fixedRandom(0));

  assert.equal(next.snake.length, withFoodAhead.snake.length + 1);
  assert.equal(next.score, 1);
  assert.notEqual(next.food, null);
});

test("game over on wall collision", () => {
  const state = {
    gridSize: 4,
    snake: [{ x: 3, y: 1 }],
    direction: "right",
    pendingDirection: "right",
    food: { x: 0, y: 0 },
    score: 0,
    status: "running",
  };

  const next = step(state, fixedRandom(0));
  assert.equal(next.status, "gameover");
});

test("game over on self collision", () => {
  const state = {
    gridSize: 6,
    snake: [
      { x: 3, y: 2 },
      { x: 2, y: 2 },
      { x: 2, y: 3 },
      { x: 3, y: 3 },
      { x: 4, y: 3 },
      { x: 4, y: 2 },
    ],
    direction: "left",
    pendingDirection: "down",
    food: { x: 0, y: 0 },
    score: 0,
    status: "running",
  };

  const next = step(state, fixedRandom(0));
  assert.equal(next.status, "gameover");
});

test("food placement avoids snake body", () => {
  const snake = [
    { x: 0, y: 0 },
    { x: 1, y: 0 },
    { x: 0, y: 1 },
  ];

  const food = placeFood(snake, 2, fixedRandom(0));
  assert.deepEqual(food, { x: 1, y: 1 });
});
