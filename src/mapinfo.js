export class MapInfo {
    constructor(width, height, terrainArray) {
        this.width = width;
        this.height = height;
        this.terrain = new Uint8Array(width * height)
        this.terrainTextureNames = terrainArray // texture names corresponding to sprite textures.
    }

    rowColToIndex(row, col) {
        // hashes the row, column of a hex map into the index for all the storage arrays
        return row * this.width + col;
    }

    getTerrain(row, col) {
        // returns the name on the sprite sheet associated with the terrain in this hex
        return this.terrainTextureNames[this.terrain[this.rowColToIndex(row, col)]];
    }

    createMap() {
        // This populates the terrain array with random terrains. This is the current
        // substitute for all the things to make a map, either a good create function
        // or reading a hand built map from a JSON passed from the server, etc.
        // for now just randomize it. JS Math.random can't even take a seed
        for (let i = 0; i < this.width; i++) {
            for (let j = 0; j < this.height; j++) {
                this.terrain[this.rowColToIndex(i,j)] = Math.floor(Math.random() * this.terrainTextureNames.length);
            }
        }
    }
}