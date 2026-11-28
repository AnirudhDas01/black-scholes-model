const RateConversion = require('./RateConversion.js');
const GridGenerator = require('./GridGenerator.js');

class BlackScholz {
    rate = new RateConversion();
    S;
    K;
    days;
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
        this.days = T;
        this.T = this.rate.daysToYears(T);
        if (this.T <= 0) {
            throw new Error("Time to expiration must be positive");
        }
        this.r = this.rate.rateDecimal(r);
        this.sigma = sigma;
        this.q = q;
    }

    calculate_d1(T = this.T, S = this.S) {
        const A = Math.log(S / this.K);
        const B = (this.r - this.q + (this.sigma ** 2) / 2) * T;
        const C = this.sigma * Math.sqrt(T);
        return (A + B) / C;
    }

    calculate_d2(T = this.T, S = this.S) {
        return this.calculate_d1(T, S) - this.sigma * Math.sqrt(T);
    }

    calculate_call(T = this.T, S = this.S) {
        if (T <= 0) {
            return Math.max(S - this.K, 0);
        }
        const d1 = this.calculate_d1(T, S);
        const d2 = this.calculate_d2(T, S);
        const part1 = S * Math.exp(-this.q * T) * this.rate.normalCDF(d1);
        const part2 = this.K * Math.exp(-this.r * T) * this.rate.normalCDF(d2);
        return part1 - part2;
    }

    calculate_put(T = this.T, S = this.S) {
        if (T <= 0) {
            return Math.max(this.K - S, 0);
        }
        const d1 = this.calculate_d1(T, S);
        const d2 = this.calculate_d2(T, S);
        const part1 = this.K * Math.exp(-this.r * T) * this.rate.normalCDF(-d2);
        const part2 = S * Math.exp(-this.q * T) * this.rate.normalCDF(-d1);
        return part1 - part2;
    }

    priceAt(optionType) {
        const call_grid_stocks = new GridGenerator(this.S, 0.5, 1.5).generate();
        const call_grid_time_expiry = new GridGenerator(this.days, 0, 1).generate();
        const call_option_bs = [];

        for (let j = 0; j < call_grid_time_expiry.length; j++) {
            const tYears = this.rate.daysToYears(call_grid_time_expiry[j]);
            const row = [];
            for (let i = 0; i < call_grid_stocks.length; i++) {
                row.push(this.calculate_call(tYears, call_grid_stocks[i]));
            }
            call_option_bs.push(row);
        }

        return {
            x: call_grid_stocks,
            y: call_grid_time_expiry,
            z: call_option_bs
        };
    }

    graph_render() {
    }
}

module.exports = BlackScholz;
