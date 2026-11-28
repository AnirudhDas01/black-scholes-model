class GridGenerator {
    val;
    minRange;
    maxRange;
    constructor(val, minRange, maxRange) {
        this.val = val;
        this.minRange = minRange;
        this.maxRange = maxRange;
    }

    generate() {
        const arr = [];
        const COUNT = 31;

        if (this.minRange < 0 || this.maxRange < this.minRange) {
            throw new Error("Invalid Range has been provided");
        }

        const minVal = this.val * this.minRange;
        const maxVal = this.val * this.maxRange;
        const step = (maxVal - minVal) / (COUNT - 1);

        for (let i = 0; i < COUNT; i++) {
            arr.push(Number((minVal + i * step).toFixed(2)));
        }
        return arr;
    }
}

if (require.main === module) {
    const gg = new GridGenerator(1050, 0.5, 1.5).generate();
    console.log(gg);
}

module.exports = GridGenerator;
