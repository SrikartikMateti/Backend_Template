import mongoose from "mongoose";
 
const connectDB=async()=>{
    try{
        await mongoose.connect(process.env.MONGO_URI)
        console.log("✅ Connection Succesfull");
        
    }
    catch (error){
        console.error('❌ MongoDB Connection error',error)
        process.exit(1)
    }
}   
export default connectDB