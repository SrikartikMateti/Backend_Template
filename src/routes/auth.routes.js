import { Router } from "express";
import { register, login, logout, getCurrentUser, verifyEmail, resendEmailVerification, refreshAccessToken, forgotPassword, resetForgotPassword, changeCurrentPassword } from "../controllers/auth.controllers.js"
import { validate } from "../middlewares/validators.middleware.js"
import { verifyJwt } from "../middlewares/auth.middleware.js"
import { UserRegisterValidator, UserLoginValidator, UserChangeCurrentPasswordValidator, UserForgotPasswordValidator, UserResetForgotPasswordValidator } from  "../validator/index.js"


const router = Router()

//unsecure routes
router.route("/register").post(UserRegisterValidator(),validate,register)
router.route("/login").post(UserLoginValidator(),validate,login)
router.route("/verify-email/:verificationToken").get(verifyEmail)
router.route("/refresh-token").post(refreshAccessToken)
router.route("/forgot-password").post(UserForgotPasswordValidator(),validate, forgotPassword)
router.route("/reset-password/:resetToken").post(UserResetForgotPasswordValidator(),validate,resetForgotPassword)


//secure routes 
router.route("/logout").post(verifyJwt,logout)//get or post same
router.route("/current-user").get(verifyJwt, getCurrentUser)//get or post same
router.route("/change-password").post(verifyJwt,UserChangeCurrentPasswordValidator(),validate, changeCurrentPassword)//get or post same
router.route("/resend-email-verification").post(verifyJwt, resendEmailVerification)//get or post same





export default router
