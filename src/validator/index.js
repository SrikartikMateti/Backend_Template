import {body} from "express-validator"

const UserRegisterValidator=()=>{
    return [
        body("email")
        .trim()
        .notEmpty()
        .withMessage("Email is Required")// will give error if just above condition is false
        .isEmail()
        .withMessage("Email is invalid"),
        body("username")
        .trim()
        .notEmpty()
        .withMessage("Username is Required")
        .isLowercase()
        .withMessage("Username must be in lowercase")
        .isLength({min:3})
        .withMessage("Username must be atleast 3 characters long"),
        body("password")
        .trim()
        .notEmpty()
        .withMessage("Password is Required"),
        body("fullName")
        .optional()
        .trim()
        
    ]
}

const UserLoginValidator=()=>{
    return [
        body("email")
        .isEmail()
        .withMessage("Email is Invalid"),
        body("password")
        .notEmpty()
        .withMessage("Password is Required")
    ]
}

const UserChangeCurrentPasswordValidator=()=>{
    return [
        body("oldPassword")
        .notEmpty()
        .withMessage("Old Password is required"),
        body("newPassword")
        .notEmpty()
        .withMessage("New Password is required"),
    ]
}

const UserForgotPasswordValidator=()=>{
    return[
        body("email")
        .notEmpty()
        .withMessage("Email is required")
        .trim()
        .isEmail()
        .withMessage("Email is Invalid")
    ]
}

const UserResetForgotPasswordValidator=()=>{
    return[
        body("newPassword")
        .notEmpty()
        .withMessage("Password is Required")
    ]
}

export { UserRegisterValidator, UserLoginValidator, UserChangeCurrentPasswordValidator, UserForgotPasswordValidator, UserResetForgotPasswordValidator }