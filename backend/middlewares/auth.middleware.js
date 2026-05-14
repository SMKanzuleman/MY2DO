const jwt=require("jsonwebtoken");
const User= require("../models/user.model.js");
const dotenv = require("dotenv").config();

const JWT_SECRET = process.env.JWT_SECRET;

const auth = async (req,res,next)=>{
    try {
        let token;
        if(req.headers.authorization && req.headers.authorization.startsWith("Bearer")){
            token = req.headers.authorization.split(" ")[1];
            const decoded = jwt.verify(token, JWT_SECRET);
            req.user = await User.findById(decoded.id).select("-Password");
            if(!req.user.IsVerified){
                return res.status(401).json({message:"Please verify your account to access this resource"})
            }
            next();
        } else {
            throw new Error("Not authorized");
        }
    } catch (error) {
        res.status(401).json({message:"Unauthorized"})
    }
}
module.exports=auth;
