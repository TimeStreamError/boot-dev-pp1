console.log(PIXI.VERSION);

const messages = document.getElementById("messages");

// create PIXI application and load the texture atlas into the asset cache
const app = new PIXI.Application();
await app.init({
    resizeTo: document.getElementById("pixi-container"),
    background: "#2147c3",
});
await PIXI.Assets.load("resources/hexes.json");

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
logMessage(`Hexes: ${hexesAcross}x${hexesDown}`);

for (let i=0; i < hexesAcross;i++) {
    for (let j = 0;j<hexesDown;j++) {
        placeHex(i,j);
    }
}

function placeHex(col, row) {

    // The hex ID system I use has flat top hexes. Each column is an X value
    // and rows (y-values) alternate. So column 0 is (from the top) [0,0], [0,2], etc

    // for now randomize hex among some sprites on the sheet
    var terrainArray = [
        "grass_11.png",
        "grass_13.png",
        "grass_14.png",
        "grass_15.png",
        "dirt_14.png",
        "dirt_17.png",
        "sand_18.png"
    ]

    const tx = PIXI.Assets.cache.get("resources/hexes.json").textures;
    let mapStartPositionX = 0;
    let mapStartPositionY = 0;

    let HexX = col * 1.5 * radius + mapStartPositionX;
    let HexY = row * sqrt3 * radius + mapStartPositionY;
    if (col % 2 === 1) {
        HexY += sqrt3 * 0.5 * radius;
    }
    
    var terrain = terrainArray[Math.floor(Math.random() * terrainArray.length)];
    var hex = new PIXI.Sprite(tx[terrain]);
   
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
    app.stage.addChild(hex);
    app.stage.addChild(graphics);
}
function logMessage(text) {
    const t = new Date().toLocaleTimeString();
    const p = document.createElement("div");
    p.innerText = `[${t}] ${text}`;
    messages.appendChild(p);
    messages.parentElement.scrollTop = messages.parentElement.scrollHeight;
}
function onStagePointerDown(event) {
    const pos = event.data.global;
    const x = Math.round(pos.x);
    const y = Math.round(pos.y);
    logMessage(`Clicked at ${x}, ${y}`);
}

app.stage.interactive=true;
app.stage.on('pointerdown', onStagePointerDown);