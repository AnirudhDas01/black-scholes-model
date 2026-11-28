const express = require('express');
const BlackScholz = require('./service/BlackScholz.js');
const Greeks = require('./service/Greeks.js');
const { BlackScholesSchema } = require('./model/black_scholes_model.js');

const app = express();

const PORT = process.env.PORT || 3000;

app.set('view engine', 'ejs');
app.set('views', __dirname);
app.use(express.json());

const DEFAULT_INPUTS = {
    S: 100,
    K: 100,
    T: 180,
    r: 5,
    sigma: 25,
    q: 0,
    minStockRatio: 0.5,
    maxStockRatio: 1.5,
    gridPoints: 31
};

function buildCalculationPayload(inputs) {
    const { S, K, T, r, sigma, q, minStockRatio, maxStockRatio, gridPoints } = inputs;
    const bs = new BlackScholz(S, K, T, r, sigma, q);
    const greeks = new Greeks(bs);
    const gridOptions = { minStockRatio, maxStockRatio, count: gridPoints };

    return {
        inputs: { S, K, T, r, sigma, q, minStockRatio, maxStockRatio, gridPoints },
        call: {
            price: bs.calculate_call(),
            delta: greeks.calculate_delta(bs.S, bs.T, 'call'),
            gamma: greeks.calculate_gamma(bs.S, bs.T),
            vega: greeks.calculate_vega(bs.S, bs.T),
            theta: greeks.calculate_theta(bs.S, bs.T, 'call'),
            rho: greeks.calculate_rho(bs.S, bs.T, 'call')
        },
        put: {
            price: bs.calculate_put(),
            delta: greeks.calculate_delta(bs.S, bs.T, 'put'),
            gamma: greeks.calculate_gamma(bs.S, bs.T),
            vega: greeks.calculate_vega(bs.S, bs.T),
            theta: greeks.calculate_theta(bs.S, bs.T, 'put'),
            rho: greeks.calculate_rho(bs.S, bs.T, 'put')
        },
        surfaces: {
            call: bs.render_graph('call', gridOptions).surface,
            put: bs.render_graph('put', gridOptions).surface
        }
    };
}

app.get('/', (req, res) => {
    const initialData = buildCalculationPayload(DEFAULT_INPUTS);
    res.render('views/index', { initialData });
});

app.post('/calculate', (req, res) => {
    const parsed = BlackScholesSchema.safeParse(req.body);
    if (!parsed.success) {
        return res.status(400).json({
            error: 'Invalid Black-Scholes parameters',
            issues: parsed.error.issues
        });
    }

    try {
        const result = buildCalculationPayload(parsed.data);
        return res.status(200).json(result);
    } catch (err) {
        return res.status(400).json({ error: err.message });
    }
});

if (require.main === module) {
    app.listen(PORT, () => {
        console.log(`Listening to Port: ${PORT}`);
    });
}

module.exports = app;
