import express from "express"
import cors from "cors"
import cookieParser from "cookie-parser"


const app=express()


//basic configuration
app.use(express.json({limit:"16kb"}))//middleware takes request between the browser and the backend
//we are specifiying that backend can accept .json data of size 16kb
app.use(express.urlencoded({extended:true,limit:"16kb"}))
app.use(express.static("public"))
app.use(cookieParser())


//cors configuration
//cors is responsible for the frontend to able to access the backend
app.use(cors({
    origin:process.env.CORS_ORIGIN?.split(",")||
    "http://localhost:5173",
    credentials:true,
    methods:["GET","POST","PUT","PATCH","DELETE","OPTIONS"],
    allowedHeaders: ["Content-Type","Authorization"]
}))


//import the routes

import healthCheckRouter from "./routes/healthcheck.routes.js"
import authRouter from "./routes/auth.routes.js"
import { contextsKey } from "express-validator/lib/base.js"


app.use("/api/v1/healthcheck",healthCheckRouter);
//api part is our homeroute , after we calling the healrcheck
app.use("/api/v1/auth", authRouter);


app.get("/",(req,res)=>{
    res.send("Hello World!")
})



export default app; 