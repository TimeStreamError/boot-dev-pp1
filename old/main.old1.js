
console.log(PIXI.VERSION);
const app = new PIXI.Application();
await app.init({
    width: 256,
    height: 256,
    background: "#2147c3",
});
document.body.appendChild(app.canvas);

 const graphics = new PIXI.Graphics();


for (let i = 0; i< 6;i++){
    for (let j = 0; j< 7;j++) {
        placeHex(i,j);
    }
}


app.stage.addChild(graphics);

app.ticker.add((delta) => gameLoop(delta));

function gameLoop(delta) {
    // console.log(delta);
}

function placeHex(row, column) {

    let mapStartPositionX = 30;
    let mapStartPositionY = 30;
    let radius = 20;

    const graphics = new PIXI.Graphics();
 
    let sqrt3 = Math.sqrt(3);
    let HexX = column * 1.5 * radius + mapStartPositionX;
    let HexY = row * sqrt3 * radius + mapStartPositionY;
    if (column % 2 === 1) {
        HexY += sqrt3 * 0.5 * radius;
    }


graphics
    .regularPoly(
        HexX, HexY,    // center position
        radius,          // radius
        6,           // sides
        Math.PI / 6  // rotation (30 degrees)
    )
    .fill({ color: 0x00ff00 })
    .stroke({ width: 2, color: 0x000000 });

    app.stage.addChild(graphics);

    console.log(`Placing hex at ${HexX}, ${HexY}`)

}

