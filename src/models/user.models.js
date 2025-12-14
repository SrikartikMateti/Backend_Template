import mongoose, {Schema} from "mongoose";
import bcrypt from "bcrypt"
import jwt from "jsonwebtoken"
import crypto from "crypto"


const userSchema=new Schema(
    {
        avatar:{
            type:{
                url:String,//the url of cloud service where it will be stored
                localPath:String,//localstorage path
            },
            default:{//if no path is provided 
                url:`https://placehold.co/200x200`,
                localPath:"",
            }
        },
        username:{
            type:String,
            required:true,
            unique:true,
            lowercase:true,
            trim:true,
            index:true,
        },
        email:{
            type:String,
            required:true,
            unique:true,
            lowercase:true,
            trim:true
        },
        fullName:{
            type:String,
            trim:true
        },
        password:{
            type:String,
            required:[true,"Password is Required"]//we can passs custom error by specifiying int the array
        },
        isEmailVerified:{
            type:Boolean,
            default:false
        },
        refreshToken:{
            type:String
        },
        forgotPasswordToken:{
            type:String
        },
        forgotPasswordExpiry:{
            type:Date
        },
        emailVerificationToken:{
            type:String
        },
        emailVerificationExpiry:{
            type:Date
        }

    },{
        timestamps:true
    },
)

//pre hooks
userSchema.pre("save",async function(){
    if(!this.isModified("password")) return //this acts as safegaurd because bydefault if change any field this hook will also run, this ensure if the only if password field is modified then only to run the pre hook
    this.password=await bcrypt.hash(this.password,10)
   
})

//functions
userSchema.methods.isPassWordCorrect=async function(password){
    return await bcrypt.compare(password,this.password)//return true or false
}

//accesstoken
userSchema.methods.generateAccessToken=function(){
    return jwt.sign({
        _id:this._id,
        email:this.email,
        username:this.username //payload
    },
    process.env.ACCESS_TOKEN_SECRET,
    {expiresIn:process.env.ACCESS_TOKEN_EXPIRY}
)
}

//refresh token(keep less data in payload)
userSchema.methods.generateRefreshToken=function(){
    return jwt.sign({
        _id:this._id,
    },
        process.env.REFRESH_TOKEN_SECRET,
        { expiresIn: process.env.REFRESH_TOKEN_EXPIRY }
    )
}

//non data token or temp token

userSchema.methods.generateTemporaryToken=function(){
   const unHashedToken=crypto.randomBytes(20).toString("hex")

   const hashedToken= crypto.createHash("sha256")
                            .update(unHashedToken)
                            .digest("hex")
    const tokenExpiry=Date.now()+(20*60*100)//20min
    return {unHashedToken,hashedToken,tokenExpiry}
}



export const User=mongoose.model("User",userSchema)