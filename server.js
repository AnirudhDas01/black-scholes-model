const express = require('express');

const app = express();

const PORT = process.env.PORT || 3000;

app.set('view engine', 'ejs');
app.set('views', __dirname);
app.use(express.json());
app.get('/', (req,res)=>{
    res.render("views/index", {
        name:"Anirudh Das", 
        age: 25, 
        is_happy: true
    })
}); 

    app.post('/calculate', (req,res) => {
        const BsBody = req.body;
        console.log(BsBody);
        res.render("views/index", { 
            
        })
    });

    app.post('/profile', function (req, res) {
        console.log(req.body);
        res.send();
    });

    app.listen(PORT,()=>{ 
        console.log(`Listening to Port: ${PORT}`);
    })