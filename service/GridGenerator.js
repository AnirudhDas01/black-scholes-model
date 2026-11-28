class GridGenerator {
    val;
    minRange;
    maxRange;
    count;

    constructor(val, minRange, maxRange, count = 31) {
        this.val = val;
        this.minRange = minRange;
        this.maxRange = maxRange;
        this.count = count;
    }

    generate() {
        const arr = [];
        const COUNT = this.count;

        if (!Number.isInteger(COUNT) || COUNT < 2) {
            throw new Error("Invalid grid count provided");
        }
        if (this.minRange < 0 || this.maxRange < this.minRange) {
            throw new Error("Invalid Range has been provided");
        }

        const minVal = this.val * this.minRange;
        const maxVal = this.val * this.maxRange;
        const step = (maxVal - minVal) / (COUNT - 1);
        const decimals = step > 0 && step < 0.1 ? 4 : 2;

        for (let i = 0; i < COUNT; i++) {
            arr.push(Number((minVal + i * step).toFixed(decimals)));
        }
        return arr;
    }
}

if (require.main === module) {
    const gg = new GridGenerator(1050, 0.5, 1.5).generate();
    console.log(gg);
}

module.exports = GridGenerator;
