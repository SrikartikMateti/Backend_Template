import { validationResult } from "express-validator";
import {ApiError} from "../utils/api_errors.js"


export const validate=(req,res,next)=>{
    const errors=validationResult(req)//returns an array
    if(errors.isEmpty())
    {
        return next()
    }
    const extractedErrors=[]
    errors.array().map((err)=>extractedErrors.push(
        {[err.path]:err.msg}
    ))
    throw new ApiError(422,"Recieved Data is not valid",extractedErrors)
}