import {User} from "../models/user.models.js"
import { ApiResponse } from "../utils/api_response.js";
import { ApiError } from "../utils/api_errors.js";
import { asyncHandler } from "../utils/async-handler.js";
import { emailVerficationContent,forgotPasswordEmailContent,sendEmail } from "../utils/mail.js";
import jwt from "jsonwebtoken"
import crypto from "crypto"



//generating the access and refresh token
const generateAccessAndRefreshTokens=async(userId)=>{
    try{
        const user=await User.findById(userId)
        const accesstoken=user.generateAccessToken();
        const refreshtoken=user.generateRefreshToken();

        user.refreshToken=refreshtoken//going into db
        await user.save({validateBeforeSave:false})//stops validations from running on all fields
        return {accesstoken,refreshtoken}
    }
    catch(error){
        throw new ApiError(500,"Something Went Wrong while generating tokens")
    }
}


//method for regitration
const register=asyncHandler(async(req,res)=>{
    const { email, username, password, role } = req.body;

    const exitstingUser=await User.findOne({
        $or:[{email},{username}]
    })
    if(exitstingUser)
    {
        throw new ApiError(409,"User with Email or Username already Exists",[])
    }
    const user=await User.create({
        email,
        password,
        username,
        isEmailVerified:false
    })

    const { unHashedToken, hashedToken, tokenExpiry } = user.generateTemporaryToken();

    user.emailVerificationToken=hashedToken
    user.emailVerificationExpiry=tokenExpiry

    await user.save({validateBeforeSave:false})


    await sendEmail({
        email:user.email,
        subject:"Please Verify You Email",
        mailgenContent: emailVerficationContent(
            user.username,
            `${req.protocol}://${req.get("host")}/api/v1/auth/verify-email/${unHashedToken}`,
        ),
    })

    const createdUser=await User.findById(user._id).select(
        "-password -refreshToken -emailVerificationToken -emailVerificationExpiry",
    )//prevents from sending sensitive data to frontend

    if(!createdUser)
    {
        throw new ApiError(500,"Something went wrong while registring the user")
    }

    return res.status(201)
                .json(new ApiResponse(
                    200,
                    {user:createdUser},
                    "User registered successfully and verification email has been sent on your email"
                ))
    
})

//method for login and adding in cookies
const login=asyncHandler(async(req,res)=>{
    const {username,email,password}=req.body
    if(!email){
        throw new ApiError(400,"Email is required",)
    }

    const user=await User.findOne({email})
    if(!user)
        throw new ApiError(400,"User Doesn't Exists")
    const isPassWordValid=await user.isPassWordCorrect(password)
    if (!isPassWordValid)
        throw new ApiError(400, "Invalid Credentials")

    const { accesstoken, refreshtoken } =await generateAccessAndRefreshTokens(user._id)

    const loggedInUser = await User.findById(user._id).select(
        "-password -refreshToken -emailVerificationToken -emailVerificationExpiry",
    )//prevents from sending sensitive data to frontend

    const options={
        httpOnly:true,
        secure:true,//can be manipulated by browser only
    }

    return res
    .status(200)
    .cookie("accesstoken",accesstoken,options)
    .cookie("refreshtoken",refreshtoken,options)
    .json(
        new ApiResponse(200,{user:loggedInUser,accesstoken,refreshtoken},"User Logged in Succesfully")
    )
})


//method for logout
const logout=asyncHandler(async(req,res)=>{
    const id=req.user._id
    await User.findByIdAndUpdate(id,{
        $set:{
            refreshToken:"",
        }
    },
{
    new:true
})

const options={
    httpOnly:true,
    secure:true
}
return res
.status(200)
.clearCookie("accesstoken")
.clearCookie("refreshtoken",options)
.json(
    new ApiResponse(200,{},"User logged out")
)//removes all cookie after logout
})


//method for get user
const getCurrentUser=asyncHandler(async(req,res)=>{ 
    return res
    .status(200)
    .json(
        new ApiResponse(200,req.user,"Current User fetched succesfully")
    )
})//middleware will ensure user exists

//verifiying the email
const verifyEmail=asyncHandler(async(req,res)=>{
    const{verificationToken}=req.params//gives access to url and allows to access the url token
    if(!verificationToken)
        throw new ApiError(400,"Email verification token is missing")

    let hashToken=crypto.createHash("sha256").update(verificationToken).digest("hex")

    const user=await User.findOne({
        emailVerificationToken:hashToken,
        emailVerificationExpiry:{$gt:Date.now()}
    })

    if(!user)
        throw new ApiError(400, "Token is invalid or expired")

    user.emailVerificationToken=undefined
    user.emailVerificationExpiry=undefined //cleaning the data
    user.isEmailVerified=true
    await user.save({validateBeforeSave:false})

    res.status(200).json(new ApiResponse(200,{isEmailVerified:true},"Email is Verified"))
})

//email Verification expired
const resendEmailVerification=asyncHandler(async(req,res)=>{
    const user=await User.findById(req.user?._id)
    if(!user)
    {
        throw new ApiError(404,"User doesn't exist")
    }
    if(user.isEmailVerified)
    {
        throw new ApiError(409,"Email is already verified")
    }
    const { unHashedToken, hashedToken, tokenExpiry } = user.generateTemporaryToken();

    user.emailVerificationToken = hashedToken
    user.emailVerificationExpiry = tokenExpiry

    await user.save({ validateBeforeSave: false })


    await sendEmail({
        email: user.email,
        subject: "Please Verify You Email",
        mailgenContent: emailVerficationContent(
            user.username,
            `${req.protocol}://${req.get("host")}/api/v1/auth/verify-email/${unHashedToken}`,
        ),
    })

    return res.status(200).json(new ApiResponse(200,{},"Mail has been sent to your email id"))



})

//Refresh access token using refresh token

const refreshAccessToken=asyncHandler(async(req,res)=>{
    const incomingToken=req.cookies?.refreshtoken||req.body.refreshtoken

    if (!incomingToken)
    {
        throw new ApiError(401,"Unauthorized Access")
    }
    try{
        const decodedToken=jwt.verify(incomingToken, process.env.REFRESH_TOKEN_SECRET)

        const user=await User.findById(decodedToken?._id)

        if(!user){
            throw new ApiError(401, "Invalid refresh token")
        }

        if (incomingToken !== user?.refreshToken) {
            throw new ApiError(401, "Refresh token is expired")
        }

        const options={
            httpOnly:true,
            secure:true
        }
        const { accesstoken, refreshtoken:newRefreshToken }=await generateAccessAndRefreshTokens(user._id)

        user.refreshToken = newRefreshToken
        await user.save({validateBeforeSave:false})

        return res.status(200)
        .cookie("accesstoken",accesstoken,options)
        .cookie("refreshtoken",newRefreshToken,options)
        .json(new ApiResponse
            (200,
            {accesstoken,refreshToken:newRefreshToken},
        "Access token refreshed")
        )
    }
    catch(error){
        throw new ApiError(401,"Invalid Refresh token");
    }
})

//forgot Password Request
const forgotPassword=asyncHandler(async(req,res)=>{
    const {email}=req.body  
    const user=await User.findOne({email})
    if(!user)
        throw new ApiError(404,"User doesn't exist")
    const {unHashedToken,hashedToken,tokenExpiry}=user.generateTemporaryToken()
    user.forgotPasswordToken=hashedToken
    user.forgotPasswordExpiry=tokenExpiry
    await user.save({validateBeforeSave:false})

    await sendEmail({
        email: user?.email,
        subject: "Password reset Request",
        mailgenContent: forgotPasswordEmailContent(
            user.username,
            `${ req.protocol }://${req.get("host")}/api/v1/auth/reset-password/${unHashedToken}`,
        ),
    })
    return res
    .status(200)
    .json(
        new ApiResponse(200,
        {},
        "Password reset mail has been sent to your mail-id"
        )
    )
})

//reset password before logging in
const resetForgotPassword=asyncHandler(async(req,res)=>{
    const {resetToken}=req.params
    const {newPassword}=req.body
    
    let hashedToken=crypto.createHash("sha256").update(resetToken).digest("hex")

    const user=await User.findOne({
        forgotPasswordToken:hashedToken,
        forgotPasswordExpiry:{$gt:Date.now()}
    })

    if(!user)
    {
        throw new ApiError(489,"Token is invalid or expired")
    }

    user.forgotPasswordExpiry=undefined
    user.forgotPasswordToken=undefined

    user.password=newPassword

    await user.save({validateBeforeSave:false})

    return res.status(200).json(new ApiResponse(200,{},"Password Succesfully"))
})

//reset password when logged in
const changeCurrentPassword=asyncHandler(async(req,res)=>{
    const {oldPassword,newPassword}=req.body

    const user=await User.findById(req.user?._id)

    const isPassWordValid=await user.isPassWordCorrect(oldPassword)
    if(!isPassWordValid)
        throw new ApiError(400,"Invalid old Password")
    user.password=newPassword
    await user.save({validateBeforeSave:false})

    return res
    .status(200)
    .json(
        new ApiResponse(
            200,
            {},
            "Password Changed Succesfully"
        )
    )
})  


// const getCurrentUser=asyncHandler(async(req,res)=>{
    
// })


export {
    register, login, logout, getCurrentUser, verifyEmail, resendEmailVerification, refreshAccessToken, forgotPassword,resetForgotPassword,changeCurrentPassword }