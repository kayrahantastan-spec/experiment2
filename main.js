const player = document.getElementById("player");
const world = document.getElementById("world");

const tileSize = 64;
const mapWidth = 40;
const mapHeight = 40;
const worldTiles = [];

for (let y = 0; y < mapHeight; y++) {
  const row = [];
  for (let x = 0; x < mapWidth; x++) {
    let tile = "G";
    const noise = Math.random();
    if (noise < 0.06) tile = "T";
    else if (noise < 0.10) tile = "R";
    else if (noise < 0.16) tile = "D";
    row.push(tile);
  }
  worldTiles.push(row);
}

for (let i = 0; i < 35; i++) {
  let cx = Math.floor(Math.random() * mapWidth);
  let cy = Math.floor(Math.random() * mapHeight);

  for (let y = -1; y <= 1; y++) {
    for (let x = -1; x <= 1; x++) {
      let nx = cx + x;
      let ny = cy + y;
      if (nx >= 0 && ny >= 0 && nx < mapWidth && ny < mapHeight) {
        if (Math.random() > 0.2) {
          worldTiles[ny][nx] = "W";
        }
      }
    }
  }
}

const tileColors = {
  G: "#3a7a3a",
  D: "#8b6b3f",
  W: "#2a5f9a",
  T: "#1f4d1f",
  R: "#6b6b6b"
};

function drawMap() {
  const fragment = document.createDocumentFragment();
  for (let y = 0; y < mapHeight; y++) {
    for (let x = 0; x < mapWidth; x++) {
      const tile = document.createElement("div");
      tile.style.position = "absolute";
      tile.style.width = tileSize + "px";
      tile.style.height = tileSize + "px";
      tile.style.left = x * tileSize + "px";
      tile.style.top = y * tileSize + "px";
      tile.style.background = tileColors[worldTiles[y][x]];
      fragment.appendChild(tile);
    }
  }
  world.appendChild(fragment);
  world.style.width = mapWidth * tileSize + "px";
  world.style.height = mapHeight * tileSize + "px";
}

drawMap();

const playerPos = { x: 1200, y: 1200 };
const baseSpeed = 2.5;
const sprintMultiplier = 2;
const keys = {};
let lastFootprintTime = 0;
const footprintInterval = 160;

const sprites = {
  front: "assets/front.png",
  back: "assets/back.png",
  left: "assets/left.png",
  right: "assets/right.png"
};

document.addEventListener("keydown", e => keys[e.key.toLowerCase()] = true);
document.addEventListener("keyup", e => keys[e.key.toLowerCase()] = false);

window.addEventListener("keydown", e => {
  if ([" ", "arrowup", "arrowdown", "arrowleft", "arrowright"].includes(e.key.toLowerCase())) {
    e.preventDefault();
  }
});

function createRipple(x, y) {
  const ripple = document.createElement("div");
  ripple.className = "ripple";
  ripple.style.left = x - 10 + "px";
  ripple.style.top = y - 10 + "px";
  world.appendChild(ripple);
  setTimeout(() => ripple.remove(), 600);
}

function createFootprint(x, y) {
  const fp = document.createElement("div");
  fp.className = "footprint";
  fp.style.left = x - 6 + "px";
  fp.style.top = y - 10 + "px";
  world.appendChild(fp);
  setTimeout(() => fp.remove(), 3500);
}

function updateSprite(keys) {
  const up = keys["w"] || keys["arrowup"];
  const down = keys["s"] || keys["arrowdown"];
  const left = keys["a"] || keys["arrowleft"];
  const right = keys["d"] || keys["arrowright"];
  if (left) player.src = sprites.left;
  else if (right) player.src = sprites.right;
  else if (up) player.src = sprites.back;
  else if (down) player.src = sprites.front;
}

function gameLoop() {
  let dx = 0;
  let dy = 0;

  const up = keys["w"] || keys["arrowup"];
  const down = keys["s"] || keys["arrowdown"];
  const left = keys["a"] || keys["arrowleft"];
  const right = keys["d"] || keys["arrowright"];

  if (up) dy -= 1;
  if (down) dy += 1;
  if (left) dx -= 1;
  if (right) dx += 1;

  const isMoving = dx !== 0 || dy !== 0;
  const isSprinting = keys[" "] && isMoving;

  if (isMoving && dx !== 0 && dy !== 0) {
    const len = Math.sqrt(dx * dx + dy * dy);
    dx /= len;
    dy /= len;
  }

  let speed = isSprinting ? baseSpeed * sprintMultiplier : baseSpeed;

  let nextX = playerPos.x + dx * speed;
  let nextY = playerPos.y + dy * speed;

  let tileX = Math.floor(nextX / tileSize);
  let tileY = Math.floor(nextY / tileSize);

  if (tileX >= 0 && tileY >= 0 && tileX < mapWidth && tileY < mapHeight) {
    if (worldTiles[tileY][tileX] === "W") {
      nextX = playerPos.x + dx * speed * 0.4;
      nextY = playerPos.y + dy * speed * 0.4;
      if (Math.random() < 0.2) createRipple(nextX, nextY);
    }
  }

  playerPos.x = nextX;
  playerPos.y = nextY;

  const now = Date.now();
  let currentTileX = Math.floor(playerPos.x / tileSize);
  let currentTileY = Math.floor(playerPos.y / tileSize);

  if (
    isMoving &&
    now - lastFootprintTime > footprintInterval &&
    currentTileX >= 0 && currentTileY >= 0 &&
    currentTileX < mapWidth && currentTileY < mapHeight
  ) {
    const tileType = worldTiles[currentTileY][currentTileX];
    if (tileType === "G" || tileType === "D") {
      createFootprint(playerPos.x, playerPos.y);
      lastFootprintTime = now;
    }
  }

  if (isMoving) updateSprite(keys);

  player.style.left = playerPos.x + "px";
  player.style.top = playerPos.y + "px";

  const cameraX = playerPos.x - window.innerWidth / 2;
  const cameraY = playerPos.y - window.innerHeight / 2;
  world.style.transform = `translate(${-cameraX}px, ${-cameraY}px)`;

  requestAnimationFrame(gameLoop);
}

gameLoop();