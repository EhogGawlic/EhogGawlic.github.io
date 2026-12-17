// proposed order:
// Paper+pen | ENIAC | TI-83 | intel 4004 | hacked NES | arduino uno | Raspberry Pi Pico | Raspberry Pi Zero
// old macintosh | iphone 1 | apple watch | iphone 18 | chromebook | macbook | windows laptop | gaming laptop
// work pc | gaming pc (rtx 4090) | gaming pc (rtx 5090) | a server | a server rack filled with servers
// El Capitan | nokia | Majorana 1 | Majorana 2 | cybiko wireless handheld computer for teens 2000
//thats kind of a lot but ok...

const canvas = document.getElementById("canvas")
let cWid, acHei
/**
 * @type {CanvasRenderingContext2D}
 */
const ctx = canvas.getContext("2d", { alpha: false })
const pdata = new Image()
pdata.src =
    "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAQAAAAICAYAAADeM14FAAAAPklEQVR4AUSNgQkAIAgEz7Zo/+Ea4/MqSDyU48XBrfQQFMkCUSp6/lZUTRCgFN4WIFG48Ook3E3J/dLGlGQDAAD//yfIOgcAAAAGSURBVAMAQ4YOD9RHy5AAAAAASUVORK5CYII="
const cellMap = [
    {
        color: [64, 64, 64],
        name: "rock",
    },
    {
        color: [255, 255, 0],
        name: "coin",
    },
    {
        color: [100, 200, 255],
        name: "air",
    },
]
let viewX = 0
let playerX = 16
let playerY = 0
let playerVX = 0
let playerVY = 0
const PLAYER_W = 4
const PLAYER_H = 8
let onGround = false
let cachedWidth = 0
let imgData = null
let out32 = null
let keys = {
    d: false,
    a: false,
    " ": false,
}
const packedColors = new Uint32Array(cellMap.length)
for (let i = 0; i < cellMap.length; i++) {
    const [r, g, b] = cellMap[i].color
    packedColors[i] = (255 << 24) | (b << 16) | (g << 8) | r
}
const grid = new Uint8Array(131072) // 131kb, thats fine i guess.
function setGrid(x, y, value) {
    const index = y * 512 + x
    if (index > 131071)
        throw new Error(
            "Grid value out of range. [setGrid] x=" + x + ", y=" + y,
        )
    grid[index] = value
}
function getGrid(x, y) {
    const index = y * 512 + x
    if (index > 131071)
        throw new Error(
            "Grid value out of range. [getGrid] x=" + x + ", y=" + y,
        )
    return grid[index]
}
function unmap(index) {
    return {
        x: index & 511, //bit hacking
        y: index >>> 9, //also bit hacking
    }
}
function resizeCanvas() {
    const bbox = canvas.getBoundingClientRect()
    const arat = bbox.width / bbox.height
    canvas.height = 64
    canvas.width = Math.round(64 * arat)
    cWid = Math.round(64 * arat)
}
function drawPlayer() {
    ctx.drawImage(
        pdata,
        Math.round(Math.round(playerX) - viewX),
        Math.round(playerY),
    )
}
function hasSolidCollision(xPos, yPos) {
    const minX = Math.max(0, Math.floor(xPos))
    const maxX = Math.min(511, Math.floor(xPos + PLAYER_W - 0.001))
    const minY = Math.max(0, Math.floor(yPos))
    const maxY = Math.min(63, Math.floor(yPos + PLAYER_H - 0.001))
    for (let y = minY; y <= maxY; y++) {
        const rowOffset = y << 9
        for (let x = minX; x <= maxX; x++) {
            if (grid[rowOffset + x] === 0) return true
        }
    }
    return false
}
function handleGridCollisions(axis, canStepUp = false) {
    const minX = Math.max(0, Math.floor(playerX))
    const maxX = Math.min(511, Math.floor(playerX + PLAYER_W - 0.001))
    const minY = Math.max(0, Math.floor(playerY))
    const maxY = Math.min(63, Math.floor(playerY + PLAYER_H - 0.001))
    for (let y = minY; y <= maxY; y++) {
        const rowOffset = y << 9
        for (let x = minX; x <= maxX; x++) {
            const tile = grid[rowOffset + x]

            if (tile === 1) {
                grid[rowOffset + x] = 2
            } else if (tile === 0) {
                if (axis === "x") {
                    if (canStepUp && !hasSolidCollision(playerX, playerY - 1)) {
                        playerY -= 1
                        return
                    }
                    if (playerVX > 0) playerX = x - PLAYER_W
                    else if (playerVX < 0) playerX = x + 1
                    playerVX = 0
                } else {
                    if (playerVY > 0) {
                        playerY = y - PLAYER_H
                        onGround = true
                    } else if (playerVY < 0) {
                        playerY = y + 1
                    }
                    playerVY = 0
                }
            }
        }
    }
}
function updPlayer() {
    const wasOnGround = onGround
    onGround = false
    playerVX *= 0.97
    playerX += playerVX
    playerX = Math.max(0, Math.min(512 - PLAYER_W, playerX))
    handleGridCollisions("x", wasOnGround)
    playerVY += 0.005
    playerY += playerVY
    if (playerY < 0) {
        playerY = 0
        playerVY = 0
    }
    handleGridCollisions("y")
    const hw = cWid >> 1
    viewX = Math.max(0, Math.min(512 - cWid, playerX - hw))
    if (keys["d"]) playerVX = 0.2
    if (keys["a"]) playerVX = -0.2
    if (keys[" "] && onGround) playerVY = -0.5
}
function updateImgData() {
    // very super optimized
    const height = 64
    if (cWid !== cachedWidth) {
        cachedWidth = cWid
        imgData = ctx.createImageData(cWid, height)
        out32 = new Uint32Array(imgData.data.buffer)
    }
    const vx = Math.floor(viewX)
    const startX = Math.max(0, vx)
    const endX = Math.min(512, vx + cWid)
    if (vx < 0 || vx + cWid > 512) {
        out32.fill(0)
    }
    for (let y = 0; y < height; y++) {
        const gridRowOffset = y << 9
        const outRowOffset = y * cWid - vx
        for (let x = startX; x < endX; x++) {
            out32[outRowOffset + x] = packedColors[grid[gridRowOffset + x]]
        }
    }
    return imgData
}
function applyImgData(data) {
    ctx.putImageData(data, 0, 0)
}
function updateGraphics() {
    applyImgData(updateImgData())
    drawPlayer()
}
const hash = (n) => {
    const s = Math.sin(n * 127.1) * 43758.5453123
    return s - Math.floor(s)
}
const hash2D = (x, y) => {
    const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123
    return s - Math.floor(s)
}

function noise(x) {
    const i = Math.floor(x)
    const f = x - i
    const u = f * f * (3 - 2 * f)
    return hash(i) * (1 - u) + hash(i + 1) * u
}
function noise2D(x, y) {
    const ix = Math.floor(x)
    const iy = Math.floor(y)
    const fx = x - ix
    const fy = y - iy
    const ux = fx * fx * (3 - 2 * fx)
    const uy = fy * fy * (3 - 2 * fy)
    const a = hash2D(ix, iy)
    const b = hash2D(ix + 1, iy)
    const c = hash2D(ix, iy + 1)
    const d = hash2D(ix + 1, iy + 1)
    return (a * (1 - ux) + b * ux) * (1 - uy) + (c * (1 - ux) + d * ux) * uy
}
for (let x = 0; x < 512; x++) {
    const th = Math.round(noise(x / 40 - 64) * 25)
    for (let y = 0; y < 50 - th; y++) {
        setGrid(x, y, 2)
    }
    const tt = 50 - th
    for (let y = tt; y < 64; y++) {
        if (noise2D(x / 16, y / 16) * 0.2 + Math.random() * 0.8 > 0.85) {
            setGrid(x, y, 1)
        }
    }
}
resizeCanvas()
addEventListener("resize", resizeCanvas)
addEventListener("keydown", (e) => {
    if (e.key in keys) {
        keys[e.key] = true
    }
})
addEventListener("keyup", (e) => {
    if (e.key in keys) {
        keys[e.key] = false
    }
})
function loop() {
    updateGraphics()
    updPlayer()
    requestAnimationFrame(loop)
}
loop()
