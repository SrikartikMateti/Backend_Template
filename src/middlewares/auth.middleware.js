import { User } from "../models/user.models.js"
import {asyncHandler} from "../utils/async-handler.js"
import {ApiError} from "../utils/api_errors.js"
import jwt from "jsonwebtoken"

export const verifyJwt=asyncHandler(async(req,res,next)=>{
    const encodedToken=req.cookies?.accesstoken || req.header("Authorization")?.replace("Bearer ","") //?is for optional if exits 

    if (!encodedToken) {
        throw new ApiError(401,"Unauthorized Request")
    }

    try{
        const decoded=jwt.verify(encodedToken, process.env.ACCESS_TOKEN_SECRET)
        const user=await User.findById(decoded?._id).select("-password -refreshToken -emailVerificationToken -emailVerificationExpiry")
        if (!user) {
            throw new ApiError(401, "User doesn't exist")
        }
        req.user=user
        next()
    }catch(e){
        throw new ApiError(401, "Invalid Access Token")
    }
})