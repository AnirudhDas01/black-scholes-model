
class RateConversion {
    rateDecimal(val) {
        if (!Number.isFinite(val) || val < 0) {
            throw new Error("Invalid interest rate");
        }

        return val / 100;
    }

    daysToYears(days) {
        if (!Number.isFinite(days) || days < 0) {
            throw new Error("Invalid time period");
        }

        return days / 365;
    }

    normalCDF(x) {
        if (!Number.isFinite(x)) {
            throw new Error("Invalid input for normalCDF");
        }

        const z = x;
        const absZ = Math.abs(z);

        const t = 1 / (1 + 0.2316419 * absZ);

        const d = 0.3989422804 *
                  Math.exp(-0.5 * z * z);

        const probability = d * t * (
            0.319381530 +
            t * (-0.356563782 +
            t * (1.781477937 +
            t * (-1.821255978 +
            t * 1.330274429)))
        );

        return z >= 0 ? 1 - probability : probability;
    }


}

module.exports = RateConversion;
