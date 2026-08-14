import * as PIXI from "../pixi/pixi.mjs";

// hexes use sqrt(3) everywhere
const sqrt3 = Math.sqrt(3);

export class HexMap {
    constructor(container, textures, mapInfo) {
        this.container = container // PIXI container
        this.textures = textures // PIXI texture cache
        this.mapInfo = mapInfo // class containing info about map
    }

    // The hex ID system I use has flat top hexes. Each column is an X value
    // and rows (y-values) alternate starting point, so 1,0 is to the right and
    // half a hex below 0,0

    placeHex(row, col, params) {

        // I expect the params to have the radius at this point, so params.radius
        // eventually the params will have maybe a zoom level, the screen size, the starting point for this view, etc

        let radius = params.radius

        // calculate the pixel x,y of the hex based on row & column
        let HexX = col * 1.5 * radius;
        let HexY = row * sqrt3 * radius;
        if (col % 2 === 1) {
            HexY += sqrt3 * 0.5 * radius;
        }
        
        var hexTerrain = this.mapInfo.getTerrain(row, col);
        
        var hex = new PIXI.Sprite(this.textures[hexTerrain]);
    
        // both the hex and the border need these calculations
        hex.x = HexX;
        hex.y = HexY;
        hex.width = sqrt3 * radius;
        hex.height = 2 * radius;
        hex.anchor = 0.5;
        hex.rotation = Math.PI/2;

        const border = new PIXI.Graphics();
        border.regularPoly(
            HexX, HexY,    // center position
            radius,          // radius
            6,           // sides
            Math.PI / 6  // rotation (30 degrees), I like flat up hexes
        )
        border.stroke({ width: 2, color: 0x000000 });

        // the hex has the graphics texture, the graphics is the border
        this.container.addChild(hex);
        this.container.addChild(border);
    }

    drawMap(hexMapParams) {
        for (let i=0; i < this.mapInfo.width;i++) {
            for (let j = 0;j< this.mapInfo.height;j++) {
                this.placeHex(i, j, hexMapParams);
            }
        }
    }

    drawSelectedHex(col, row, uiLayer, params) {
        // Visially highlight a selected hex, usually one clicked on.
        uiLayer.removeChildren();
        let radius = params.radius; 

        let HexX = col * 1.5 * radius;
        let HexY = row * sqrt3 * radius;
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
    }
}