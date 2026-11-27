const { z } = require('zod');

const BlackScholesSchema = z.object({ 
    Z: z.string(), 
    S: z.string(),
    K: z.string(),
    T: z.string(),
    r:  z.string(),
    sigma:z.string(),
    q :z.string(),
});

module.export = { BlackScholesSchema };