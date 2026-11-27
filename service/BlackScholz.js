const RateConversion = require('./RateConversion.js');

class BlackScholz {
    rate = new RateConversion();
    S;
    K;
    T;
    r;
    sigma;
    q = 0;

    constructor(S, K, T, r, sigma, q = 0) {
        if (!Number.isFinite(S) || S <= 0) {
            throw new Error("Invalid spot price");
        }
        if (!Number.isFinite(K) || K <= 0) {
            throw new Error("Invalid strike price");
        }
        if (!Number.isFinite(sigma) || sigma <= 0) {
            throw new Error("Invalid volatility");
        }
        if (!Number.isFinite(q) || q < 0) {
            throw new Error("Invalid dividend yield");
        }

        this.S = S;
        this.K = K;
        this.T = this.rate.daysToYears(T);
        if (this.T <= 0) {
            throw new Error("Time to expiration must be positive");
        }
        this.r = this.rate.rateDecimal(r);
        this.sigma = sigma;
        this.q = q;
    }

    calculate_d1() {
        const A = Math.log(this.S / this.K);
        const B = (this.r - this.q + (this.sigma ** 2) / 2) * this.T;
        const C = this.sigma * Math.sqrt(this.T);
        return (A + B) / C;
    }

    calculate_d2() {
        return this.calculate_d1() - this.sigma * Math.sqrt(this.T);
    }

    calculate_call() {
        const part1 = this.S * Math.exp(-this.q * this.T) * this.rate.normalCDF(this.calculate_d1());
        const part2 = this.K * Math.exp(-this.r * this.T) * this.rate.normalCDF(this.calculate_d2());
        return part1 - part2;
    }

    calculate_put() {
        const part1 = this.K * Math.exp(-this.r * this.T) * this.rate.normalCDF(-this.calculate_d2());
        const part2 = this.S * Math.exp(-this.q * this.T) * this.rate.normalCDF(-this.calculate_d1());
        return part1 - part2;
    }
}

if (require.main === module) {
    const bs = new BlackScholz(1000, 1050, 20, 6, 0.20, 0);
    const call = bs.calculate_call();
    const put = bs.calculate_put();
    console.log(call, put);
}

module.exports = BlackScholz;
