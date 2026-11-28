const { z } = require('zod');

const BlackScholesSchema = z.object({
    S: z.coerce.number().positive(),
    K: z.coerce.number().positive(),
    T: z.coerce.number().positive(),
    r: z.coerce.number().min(0),
    sigma: z.coerce.number().positive(),
    q: z.coerce.number().min(0).default(0),
    minStockRatio: z.coerce.number().positive().default(0.5),
    maxStockRatio: z.coerce.number().positive().default(1.5),
    gridPoints: z.coerce.number().int().min(5).max(101).default(31)
}).refine((data) => data.maxStockRatio > data.minStockRatio, {
    message: "maxStockRatio must be greater than minStockRatio",
    path: ["maxStockRatio"]
});

module.exports = { BlackScholesSchema };
