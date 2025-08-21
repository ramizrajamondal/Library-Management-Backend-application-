const userModel = require("../models/userModel");
const jwt = require("jsonwebtoken");
const isAuthenticated = async (req,res,next) => {
    const {token} = req.cookies;
    if(!token){
        return res.status(401).json({message: "user is unauthorized"});
    }
    try {
        const decode = jwt.verify(token, process.env.AUTH_TOKEN_SECRET);
        const user = await userModel.findById(decode._id);
        req.user = user;
        return next();
    } 
    catch (error) {
        res.status(500).json({error: error.message});
    }
}

const isAuthorized = (...roles) => {
   return (req,res,next) => {
    if(!roles.includes(req.user.roll)){
        return res.status(400).json({
        message: "user with this role is not allow to do the task"
    })
   }
   next();
}
}

module.exports = {isAuthenticated, isAuthorized };