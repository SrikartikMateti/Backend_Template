import { ApiResponse } from "../utils/api_response.js";
import { asyncHandler } from "../utils/async-handler.js";

//old method (avoiding too many try-catch)
// const healthcheck=(req,res,next)=>{
//     try {
//         res.status(200).json(
//             new ApiResponse(200,{message:"Server is running"})
//         )
//     } catch (error) {
//        next(error)
//     }
// }

//check async-handler file in utils

const healthcheck=asyncHandler(async(req,res)=>{
    res.status(200).json(
        new ApiResponse(200,{message:"Server is Running"})
    )
})


export {healthcheck};