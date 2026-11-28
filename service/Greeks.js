class Greeks { 
    model;
    constructor(model){ 
        this.model = model;
    }

    calculate_delta(S, T) {

    }

    calculate_gamma(S, T){ 

    }
    
    calculate_vega(S, T) {
        if(T < 0 || T === 0) throw new Error("T < 0"); 
        const d1 = this.model.calculate_d1(S, T); 
        const phi = this.model.rate.normalPDF(d1); 
        return S * Math.exp(-this.model.q * T) * phi * Math.sqrt(T)
    }

    calculate_theta(S, T) {

    }

    calculate_rho(S, T) {

    }

}

module.exports = Greeks;