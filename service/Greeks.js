class Greeks { 
    model;
    constructor(model){ 
        this.model = model;
    }

    calculate_delta(S, T, type = 'call') {
        if(T < 0 || T === 0) throw new Error("T < 0"); 
        const d1 = this.model.calculate_d1(S, T); 
        const Nd1 = this.model.rate.normalCDF(d1); 
        const disc = Math.exp(-this.model.q * T);

        return type === 'call' ? (disc * Nd1) : (disc * (Nd1 - 1))
    }

    calculate_gamma(S, T){ 
        const {q, sigma} = this.model;
        if( T < 0 || sigma <= 0 || T === 0 ) return 0; 
        const d1 = this.model.calculate_d1(S, T); 
        const phi = this.model.rate.normalPDF(d1);
        return Math.exp(-q * T) * phi / (S * sigma * Math.sqrt(T))
    }
    
    calculate_vega(S, T) {
        if(T < 0 || T === 0) throw new Error("T < 0"); 
        const d1 = this.model.calculate_d1(S, T); 
        const phi = this.model.rate.normalPDF(d1); 
        return S * Math.exp(-this.model.q * T) * phi * Math.sqrt(T)
    }

    calculate_theta(S, T, type = 'call') {
        if (!Number.isFinite(T) || T <= 0) {
            throw new Error("T must be greater than zero");
        }

        if (!Number.isFinite(S) || S <= 0) {
            throw new Error("Invalid stock price");
        }

        const mo = this.model;
        const d1 = mo.calculate_d1(S, T);
        const d2 = mo.calculate_d2(S, T); 
        const phiD1 = mo.rate.normalPDF(d1);
        const Nd1 = mo.rate.normalCDF(d1); 
        const Nd2 = mo.rate.normalCDF(d2);
        const K = mo.K; 
        const r = mo.r; 
        const sigma = mo.sigma; 
        const q = mo.q;

        const A = -(S * Math.exp(-q * T)) * phiD1 * sigma / (2 * Math.sqrt(T));
          if (type === 'call') {
            const B = -(r * K * Math.exp(-r * T) * Nd2);
            const C =  (q * S * Math.exp(-q * T) * Nd1);
            return A + B + C;
        } else {
            const B =  (r * K * Math.exp(-r * T) * mo.rate.normalCDF(-d2));
            const C = -(q * S * Math.exp(-q * T) * mo.rate.normalCDF(-d1));
            return A + B + C;
        }
    }   

    calculate_rho(S, T, type = 'call') {
        const K = this.model.K;
        const d2 = this.model.calculate_d2(S, T);
        const Nd2 = this.model.rate.normalCDF(d2);
        const minusNd2 = this.model.rate.normalCDF(-d2);
        const r = this.model.r; 
        if(type == 'call'){ 
            return (K * T * Math.exp(-r * T) * Nd2);
        }else {
            return -(K * T * Math.exp(-r * T) * minusNd2);
        }
    }

}

module.exports = Greeks;