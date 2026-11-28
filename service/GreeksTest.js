const assert = require('node:assert/strict');
const BlackScholz = require('./BlackScholz.js');
const Greeks = require('./Greeks.js');

const S = 100;
const K = 100;
const T = 365;
const r = 5;
const sigma = 20;
const q = 0;

const model = new BlackScholz(S, K, T, r, sigma, q);
const greeks = new Greeks(model);

const callDelta = greeks.calculate_delta(model.S, model.T, 'call');
const putDelta = greeks.calculate_delta(model.S, model.T, 'put');

// Numerical finite-difference verification: dV / dS
const h = 0.01;
const numCallDelta =
    (model.calculate_call(model.S + h, model.T) -
        model.calculate_call(model.S - h, model.T)) /
    (2 * h);
const numPutDelta =
    (model.calculate_put(model.S + h, model.T) -
        model.calculate_put(model.S - h, model.T)) /
    (2 * h);

const callDiff = Math.abs(callDelta - numCallDelta);
const putDiff = Math.abs(putDelta - numPutDelta);

// Identity check: Call Delta - Put Delta = e^(-qT)
const deltaIdentityDiff = Math.abs(
    callDelta - putDelta - Math.exp(-model.q * model.T)
);

console.log("Call Delta:", callDelta);
console.log("Numerical Call Delta:", numCallDelta);
console.log("Call Delta Difference:", callDiff);

console.log("Put Delta:", putDelta);
console.log("Numerical Put Delta:", numPutDelta);
console.log("Put Delta Difference:", putDiff);

console.log("Delta Identity Difference:", deltaIdentityDiff);

// Domain bounds & invalid T checks
assert(callDelta > 0 && callDelta < 1, "Call delta must be in (0, 1)");
assert(putDelta > -1 && putDelta < 0, "Put delta must be in (-1, 0)");
assert.throws(() => greeks.calculate_delta(model.S, 0, 'call'), /T < 0/);
assert.throws(() => greeks.calculate_delta(model.S, -0.5, 'put'), /T < 0/);

const passed =
    callDiff < 1e-5 &&
    putDiff < 1e-5 &&
    deltaIdentityDiff < 1e-6;

console.log(passed ? "Calculate Delta: PASSED" : "Calculate Delta: FAILED");
if (!passed) {
    process.exitCode = 1;
}

// --- Gamma Benchmark ---
const gamma = greeks.calculate_gamma(model.S, model.T);
const numGammaCall =
    (greeks.calculate_delta(model.S + h, model.T, 'call') -
        greeks.calculate_delta(model.S - h, model.T, 'call')) /
    (2 * h);
const numGammaPut =
    (greeks.calculate_delta(model.S + h, model.T, 'put') -
        greeks.calculate_delta(model.S - h, model.T, 'put')) /
    (2 * h);

const gammaCallDiff = Math.abs(gamma - numGammaCall);
const gammaPutDiff = Math.abs(gamma - numGammaPut);

console.log("\nGamma:", gamma);
console.log("Numerical Gamma (from Call Delta):", numGammaCall);
console.log("Numerical Gamma (from Put Delta):", numGammaPut);
console.log("Gamma Call Diff:", gammaCallDiff);
console.log("Gamma Put Diff:", gammaPutDiff);

assert(gamma > 0, "Gamma must be positive");
assert.strictEqual(greeks.calculate_gamma(model.S, 0), 0);
assert.strictEqual(greeks.calculate_gamma(model.S, -0.5), 0);

const gammaPassed = gammaCallDiff < 1e-5 && gammaPutDiff < 1e-5;
console.log(gammaPassed ? "Calculate Gamma: PASSED" : "Calculate Gamma: FAILED");
if (!gammaPassed) {
    process.exitCode = 1;
}

// --- Vega Benchmark ---
{
    const h = 0.0001;
    const vega = greeks.calculate_vega(model.S, model.T);

    // BlackScholz constructor expects sigma in %, so ±h in decimal sigma is ±(h * 100) in %
    const modelUp = new BlackScholz(S, K, T, r, sigma + h * 100, q);
    const modelDown = new BlackScholz(S, K, T, r, sigma - h * 100, q);

    const numVegaCall =
        (modelUp.calculate_call() - modelDown.calculate_call()) / (2 * h);
    const numVegaPut =
        (modelUp.calculate_put() - modelDown.calculate_put()) / (2 * h);

    const vegaCallDiff = Math.abs(vega - numVegaCall);
    const vegaPutDiff = Math.abs(vega - numVegaPut);

    console.log("\nAnalytical Vega:", vega);
    console.log("Numerical Call Vega:", numVegaCall);
    console.log("Numerical Put Vega:", numVegaPut);
    console.log("Vega Call Diff:", vegaCallDiff);
    console.log("Vega Put Diff:", vegaPutDiff);

    assert(vega > 0, "Vega must be positive");
    assert.throws(() => greeks.calculate_vega(model.S, 0), /T < 0/);
    assert.throws(() => greeks.calculate_vega(model.S, -0.5), /T < 0/);

    const vegaPassed = vegaCallDiff < 1e-3 && vegaPutDiff < 1e-3;
    console.log(vegaPassed ? "Calculate Vega: PASSED" : "Calculate Vega: FAILED");
    if (!vegaPassed) {
        process.exitCode = 1;
    }
}

// --- Theta Benchmark (Annualized Call Theta) ---
{
    const h = 0.0001;
    const thetaAnnualized = greeks.calculate_theta(model.S, model.T);

    // Theta = dC / dt = -dC / dT (since T is remaining time to expiry)
    const numCallTheta =
        (model.calculate_call(model.S, model.T - h) -
            model.calculate_call(model.S, model.T + h)) /
        (2 * h);

    const thetaDiff = Math.abs(thetaAnnualized - numCallTheta);
    const benchmarkDiff = Math.abs(thetaAnnualized - (-6.4140));

    console.log("\nAnalytical Annualized Call Theta:", thetaAnnualized);
    console.log("Numerical Annualized Call Theta:", numCallTheta);
    console.log("Theta Numerical Diff:", thetaDiff);
    console.log("Diff from -6.4140 benchmark:", benchmarkDiff);

    assert(thetaAnnualized < 0, "Long call theta should be negative");
    assert.throws(() => greeks.calculate_theta(model.S, 0), /T must be greater than zero/);
    assert.throws(() => greeks.calculate_theta(model.S, -0.5), /T must be greater than zero/);
    assert.throws(() => greeks.calculate_theta(0, model.T), /Invalid stock price/);

    const thetaPassed = thetaDiff < 1e-3 && benchmarkDiff < 1e-3;
    console.log(thetaPassed ? "Calculate Theta: PASSED" : "Calculate Theta: FAILED");
    if (!thetaPassed) {
        process.exitCode = 1;
    }
}

// --- Rho Benchmark ---
{
    const h = 0.0001;
    const callRho = greeks.calculate_rho(model.S, model.T, 'call');
    const putRho = greeks.calculate_rho(model.S, model.T, 'put');

    // BlackScholz constructor expects r in %, so ±h in decimal r is ±(h * 100) in %
    const modelUp = new BlackScholz(S, K, T, r + h * 100, sigma, q);
    const modelDown = new BlackScholz(S, K, T, r - h * 100, sigma, q);

    const numCallRho =
        (modelUp.calculate_call() - modelDown.calculate_call()) / (2 * h);
    const numPutRho =
        (modelUp.calculate_put() - modelDown.calculate_put()) / (2 * h);

    const rhoCallDiff = Math.abs(callRho - numCallRho);
    const rhoPutDiff = Math.abs(putRho - numPutRho);

    // Identity check: Call Rho - Put Rho = K * T * e^(-rT)
    const rhoIdentityDiff = Math.abs(
        callRho - putRho - model.K * model.T * Math.exp(-model.r * model.T)
    );

    console.log("\nAnalytical Call Rho:", callRho);
    console.log("Numerical Call Rho:", numCallRho);
    console.log("Call Rho Diff:", rhoCallDiff);

    console.log("Analytical Put Rho:", putRho);
    console.log("Numerical Put Rho:", numPutRho);
    console.log("Put Rho Diff:", rhoPutDiff);

    console.log("Rho Identity Diff:", rhoIdentityDiff);

    assert(callRho > 0, "Call rho must be positive");
    assert(putRho < 0, "Put rho must be negative");

    const rhoPassed =
        rhoCallDiff < 1e-3 &&
        rhoPutDiff < 1e-3 &&
        rhoIdentityDiff < 1e-6;
    console.log(rhoPassed ? "Calculate Rho: PASSED" : "Calculate Rho: FAILED");
    if (!rhoPassed) {
        process.exitCode = 1;
    }
}
