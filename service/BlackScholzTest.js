const BlackScholz = require('./BlackScholz.js');

const S = 100;
const K = 100;
const T = 365;
const r = 5;
const sigma = 20;
const q = 0;

const model = new BlackScholz(S, K, T, r, sigma, q);

const callPrice = model.calculate_call();
const putPrice = model.calculate_put();

// Left-hand side: Call - Put
const lhs = callPrice - putPrice;

// Right-hand side: S * e^(-qT) - K * e^(-rT)
const rhs =
    S * Math.exp(-model.q * model.T) -
    K * Math.exp(-model.r * model.T);

// Absolute difference
const difference = Math.abs(lhs - rhs);

console.log("Call Price:", callPrice);
console.log("Put Price:", putPrice);
console.log("LHS:", lhs);
console.log("RHS:", rhs);
console.log("Absolute Difference:", difference);

console.log(
    difference < 0.000001
        ? "Put-Call Parity: PASSED"
        : "Put-Call Parity: FAILED"
);