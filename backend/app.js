const express = require("express");
const dotenv=require("dotenv");
const cors=require("cors");
const authRoutes=require('./auth/route');
const userRoutes=require('./user/route');
const feedRoutes=require('./feed/route');
const { swaggerUi, swaggerDocs } = require('./swagger');
const helmet = require("helmet");
const compression = require("compression");

dotenv.config();

require('./database');
const app=express();
app.use(helmet());
app.use(compression());


app.use(cors({
    origin: ['http://localhost:3000', 'http://localhost:3001'],
    credentials: true,
    optionsSuccessStatus: 200,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'Accept']
}));

// Handle preflight requests
app.options('*', cors());

app.use(express.json());

app.use('/api/auth',authRoutes);
app.use('/api/user',userRoutes);
app.use('/api/feed',feedRoutes);
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocs));


const PORT=process.env.PORT || 3001;

app.get('/',(req,res)=>{
    res.send("Hello there");
});

app.listen(PORT,()=>{
    console.log(`Server is running on port ${PORT}`);
});