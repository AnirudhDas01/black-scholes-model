const RateConversion = require('./RateConversion.js');

class BlackScholz {
    rate = new RateConversion();
    S; 
    K; 
    T; 
    r; 
    sigma; 
    q = 0;
    

    initialize(S,K,T,r,sigma,q) {
        this.S = S; 
        this.K = K; 
        this.T = this.rate.daysToYears(T); 
        this.r = this.rate.rateDecimal(r); 
        this.sigma = sigma; 
        this.q = q;
    }

    calculate_d1() {
        const A = Math.log(this.S/this.K);
        const B = (this.r - this.q + (this.sigma ** 2) / 2) * this.T;
        const C = this.sigma * Math.sqrt(this.T);
        return (A + B) / C;
    }

    calculate_d2() {
        return this.calculate_d1 - this.sigma * Math.sqrt(T)
    }

    calculate_call() {
        var part1 = this.S * Math.exp(-this.q * this.T) * this.rate.normalCDF(this.calculate_d1);
        var part2 = this.K * Math.exp(-r * T) * this.rate.normalCDF(this.calculate_d2);
        return part1 - part2; 
    }
    
    calculate_put() {
        const part1 = this.K * Math.exp(-this.r * this.T) * normalCDF(-this.calculate_d2);
        const part2 =S * Math.exp(-this.q * this.T) * normalCDF(-this.calculate_d1);
        return part1 - part2;
    }
    

}

const bs = BlackScholz()

// module.exports = BlackScholz;
