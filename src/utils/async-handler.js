const asyncHandler =(requestHandler)=>{

    return (req,res,next)=>{
        Promise.resolve(requestHandler(req,res,next))
        .catch((err)=>next(err))//express inbuilt error
    }
}//higher order function

export {asyncHandler}