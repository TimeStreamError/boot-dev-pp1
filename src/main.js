console.log(PIXI.VERSION);
class Unit {
    constructor(name, texture, col, row) {
        this.name = name;
        this.texture = texture;
        this.col = col;
        this.row = row;
    }
}

const mapHeight = 20
const mapWidth = 60
const terrain = new Uint8Array(mapWidth * mapHeight);

// for now randomize hex among some sprites on the sheet
const terrainArray = [
    "grass_05.png",
    "dirt_06.png",
    "sand_07.png",
]

createMap();

// create PIXI application and load the texture atlas into the asset cache
const app = new PIXI.Application();
await app.init({
    resizeTo: document.getElementById("pixi-container"),
    background: "#2147c3",
});
await PIXI.Assets.load("resources/hexes.json");
const hexLayer = new PIXI.Container();
const unitLayer = new PIXI.Container();
const uiLayer = new PIXI.Container();
const world = new PIXI.Container();
app.stage.addChild(world);
world.addChild(hexLayer);
world.addChild(unitLayer);
world.addChild(uiLayer);
const units = new Map();
let tank = new Unit("tank", "tanks_tankGrey2.png", 5, 5);
units.set(xyToIndex(5,5), tank);
console.log(units);
const messages = document.getElementById("messages");
const actionArea = document.getElementById("action-area");

// hexes use sqrt(3) everywhere
const sqrt3 = Math.sqrt(3);
//eventually this will turn into some sort of zoom function, but for now radius 20 hexes
const radius = 20;

// put the PIXI app into the page
document.getElementById("pixi-container").appendChild(app.canvas);

let width = app.renderer.width;
let height = app.renderer.height;
let hexesAcross = Math.round(1.5 * width/(2 * radius)) + 1;
let hexesDown = Math.round(height/(sqrt3 * radius)) + 1;

logMessage(`View Size: ${width}x${height}`);
logMessage(`Hexes in view: ${hexesAcross}x${hexesDown}`);

for (let i=0; i < mapWidth;i++) {
    for (let j = 0;j<mapHeight;j++) {
        placeHex(i,j);
    }
}

placeUnits();

function placeHex(col, row) {

    // The hex ID system I use has flat top hexes. Each column is an X value
    // and rows (y-values) alternate starting point, so 1,0 is to the right and
    // half a hex below 0,0


    const tx = PIXI.Assets.cache.get("resources/hexes.json").textures;
    let mapStartPositionX = 0;
    let mapStartPositionY = 0;

    let HexX = col * 1.5 * radius + mapStartPositionX;
    let HexY = row * sqrt3 * radius + mapStartPositionY;
    if (col % 2 === 1) {
        HexY += sqrt3 * 0.5 * radius;
    }
    
    var hexTerrain = terrainArray[terrain[xyToIndex(col, row)]];
    
    //console.log(`${col},${row}: ${terrain[xyToIndex(col, row)]}=${terrainArray[terrain[xyToIndex(col, row)]]}`)
    var hex = new PIXI.Sprite(tx[hexTerrain]);
  
    // both the hex and the border need these calculations
    hex.x = HexX;
    hex.y = HexY;
    hex.width = sqrt3 * radius;
    hex.height = 2 * radius;
    hex.anchor = 0.5;
    hex.rotation = Math.PI/2;

    const graphics = new PIXI.Graphics();
    graphics
    .regularPoly(
        HexX, HexY,    // center position
        radius,          // radius
        6,           // sides
        Math.PI / 6  // rotation (30 degrees), I like flat up hexes
    )
    .stroke({ width: 2, color: 0x000000 });

    // the hex has the graphics texture, the graphics is the border
    hexLayer.addChild(hex);
    hexLayer.addChild(graphics);
}
function placeUnits() {
    for (let [key,item] of units) {
        placeUnit(item);
    }
}
function placeUnit(item) {
    const row = item.row;
    const col = item.col;
    logMessage(`Placing unit at ${col},${row}`);
    const tx = PIXI.Assets.cache.get("resources/hexes.json").textures;
    let mapStartPositionX = 0;
    let mapStartPositionY = 0;

    let HexX = col * 1.5 * radius + mapStartPositionX;
    let HexY = row * sqrt3 * radius + mapStartPositionY;
    if (col % 2 === 1) {
        HexY += sqrt3 * 0.5 * radius;
    }
    
    var unit = new PIXI.Sprite(tx[item.texture]);
   
    // both the hex and the border need these calculations
    unit.x = HexX;
    unit.y = HexY;
    unit.width = 1.5* radius;
    unit.height = 1.5 * radius;
    unit.anchor = 0.5;
    unitLayer.addChild(unit);
}
function logMessage(text) {
    const t = new Date().toLocaleTimeString();
    const p = document.createElement("div");
    p.innerText = `[${t}] ${text}`;
    messages.appendChild(p);
    messages.parentElement.scrollTop = messages.parentElement.scrollHeight;
}
function onStagePointerDown(event) {
    if (event.button != 0) {
        return;
    }
    const pos = event.data.global;
    const x = Math.round(pos.x);
    const y = Math.round(pos.y);
    let hexClicked = pixelToHex(x, y, radius)
    logMessage(`Clicked at (${x}, ${y}) Hex ${hexClicked.col}, ${hexClicked.row}`);
    drawSelectedHex(hexClicked.col, hexClicked.row);
}

function pixelToHex(x, y, radius) {
    // Red Blog games algorithm
    
    // Pixel -> fractional axial
    const q = (2.0 / 3.0 * x) / radius;
    const r = (-1.0 / 3.0 * x + sqrt3/3.0 * y) / radius;

    // Axial -> cube
    let cx = q;
    let cz = r;
    let cy = -cx-cz;

    // Round cube coordinates
    let rx = Math.round(cx);
    let ry = Math.round(cy);
    let rz = Math.round(cz);

    const dx = Math.abs(rx - cx);
    const dy = Math.abs(ry - cy);
    const dz = Math.abs(rz - cz);

    if (dx > dy && dx > dz) {
        rx = -ry - rz;
    } else  if (dy > dz) {
        ry = -rx - rz;
    } else {
        rz = -rx - ry;
    }

    // cube to even-q offset (flat top, even columns downshifted)
    const col = rx;
    let row = rz + ((rx + (rx & 1)) >> 1);

    // adjust because my odd rows are shifted down one
    if (col % 2 == 1) {
        row--;
    }

    return {col: col, row: row};

}
function drawSelectedHex(col, row) {

    uiLayer.removeChildren();

    let mapStartPositionX = 0;
    let mapStartPositionY = 0;

    let HexX = col * 1.5 * radius + mapStartPositionX;
    let HexY = row * sqrt3 * radius + mapStartPositionY;
    if (col % 2 === 1) {
        HexY += sqrt3 * 0.5 * radius;
    }

    const graphics = new PIXI.Graphics();
    graphics
    .regularPoly(
        HexX, HexY,    // center position
        radius,          // radius
        6,           // sides
        Math.PI / 6  // rotation (30 degrees), I like flat up hexes
    )
    .fill({color: 0xff0000, alpha: 0.25 });
    uiLayer.addChild(graphics);
    populateActionArea(col, row);
}
function createMap() {
    for (let i = 0; i< mapWidth; i++) {
        for (let j=0;j<mapHeight;j++) {
            terrain[xyToIndex(i,j)] = Math.floor(Math.random() * terrainArray.length);
        }
    }
}
function xyToIndex(x, y) {
    return y * mapWidth + x;
}
function populateActionArea(col, row) {
    actionArea.innerHTML = "";
    const terrainDiv = document.createElement("div");
    terrainDiv.innerText = "Terrain: " + terrainArray[terrain[xyToIndex(col, row)]];
    let unitDiv = document.createElement("div");
    let stack = units.get(xyToIndex(col, row));
    if (stack) {
        unitDiv.innerText = "Unit: " + stack.name;
    }
    actionArea.appendChild(terrainDiv);
    actionArea.appendChild(unitDiv);
}
app.stage.interactive=true;
app.stage.on('pointerdown', onStagePointerDown);