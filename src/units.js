import * as PIXI from "../pixi/pixi.mjs";

const sqrt3 = Math.sqrt(3);

export class Units {
    constructor(textures) {
        this.units = new Map();
        this.textures = textures;
    }

    add(unit) {
        this.units.set(unit.hashValue, unit)
    }

    get(hashValue) {
        return this.units.get(hashValue)
    }

    placeUnits(hexMapParams, unitLayer) {
    for (let [key,unit] of this.units) {
        unit.placeUnit(hexMapParams, this.textures, unitLayer);
    }
}

}

export class Unit {
    constructor(name, texture, col, row, hashValue) {
        this.name = name;
        this.texture = texture;
        this.col = col;
        this.row = row;
        this.hashValue = hashValue
    }

    placeUnit(hexMapParams, textureCache, unitLayer) {
        const row = this.row;
        const col = this.col;
        let radius = hexMapParams.radius

        let HexX = col * 1.5 * radius;
        let HexY = row * sqrt3 * radius;
        if (col % 2 === 1) {
            HexY += sqrt3 * 0.5 * radius;
        }
        
        var unit = new PIXI.Sprite(textureCache[this.texture]);
    
        // both the hex and the border need these calculations
        unit.x = HexX;
        unit.y = HexY;
        unit.width = 1.5* radius;
        unit.height = 1.5 * radius;
        unit.anchor = 0.5;
        unitLayer.addChild(unit);
    }
}