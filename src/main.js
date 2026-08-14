import * as PIXI from "../pixi/pixi.mjs";
import { HexMap } from "./hexmap.js";
import { MapInfo } from "./mapinfo.js";
import { Units, Unit } from "./units.js";

const sqrt3 = Math.sqrt(3);

// Initialize pixi application to use and load the sprite sheet
const app = new PIXI.Application();
console.log(PIXI.VERSION);
await app.init({
    resizeTo: document.getElementById("pixi-container"),
    background: "#2147c3",
});
await PIXI.Assets.load("resources/hexes.json");
// load the texture cache
const tx = PIXI.Assets.cache.get("resources/hexes.json").textures;

// create PIXI application and set up the layers we need as containers
const hexLayer = new PIXI.Container();
const unitLayer = new PIXI.Container();
const uiLayer = new PIXI.Container();
const world = new PIXI.Container();
app.stage.addChild(world);
world.addChild(hexLayer);
world.addChild(unitLayer);
world.addChild(uiLayer);
// set up the areas of the webpage
const messageArea = document.getElementById("messages");
const actionArea = document.getElementById("action-area");
const pixiArea = document.getElementById("pixi-container");
// put the PIXI app into the page
pixiArea.appendChild(app.canvas);

// I'll delete this later, just a sanity check for now
let width = app.renderer.width;
let height = app.renderer.height;
logMessage(`View Size: ${width}x${height}`);

// These are the sprites on the sheet that can appear on the map
// I may move all the routines that do this into MapInfo, since only it uses it and passes it out
const terrainArray = [
    "grass_05.png",
    "dirt_06.png",
    "sand_07.png",
]
// make a new map with 20 rows and 60 columns
const mapInfo = new MapInfo(20, 60, terrainArray);

// We have everything we need to create the hexMap structure now
let hexMap = new HexMap(hexLayer, tx, mapInfo)
//eventually this will turn into some sort of zoom function, but for now radius 20 hexes
let hexMapParams = {radius: 20}

mapInfo.createMap();

hexMap.drawMap(hexMapParams)

let units = new Units(tx)

let tank = new Unit("tank", "tanks_tankGrey2.png", 5, 5, mapInfo.rowColToIndex(5, 5));
units.add(tank);
units.placeUnits(hexMapParams, unitLayer);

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
    let hexClicked = pixelToHex(x, y, hexMapParams.radius)
    logMessage(`Clicked at (${x}, ${y}) Hex ${hexClicked.col}, ${hexClicked.row}`);
    hexMap.drawSelectedHex(hexClicked.col, hexClicked.row, uiLayer, hexMapParams);
    populateActionArea(hexClicked.col, hexClicked.row);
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

function populateActionArea(col, row) {
    actionArea.innerHTML = "";
    const terrainDiv = document.createElement("div");
    terrainDiv.innerText = "Terrain: " + mapInfo.getTerrain(row, col);
    let unitDiv = document.createElement("div");
    let stack = units.get(mapInfo.rowColToIndex(row, col));// This is a hack for now, there is onlt 1 unit/hex
    if (stack) {
        unitDiv.innerText = "Unit: " + stack.name;
    }
    actionArea.appendChild(terrainDiv);
    actionArea.appendChild(unitDiv);
}
app.stage.interactive=true;
app.stage.on('pointerdown', onStagePointerDown);