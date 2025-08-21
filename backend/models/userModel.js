const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");

const userSchema = new mongoose.Schema({
    name:{
        type: String,
        trim: true,
        required: true,
    },
    email:{
        type: String,
        lowercase: true,
        required: true,
        trim: true,
    },
    password:{
        type: String,
        trim: true,
        required: true,
        select: false,
    },
    roll:{
        type: String,
        enum: ["User","Admin"],
        default: "User",
    },
    accountVarified:{
        type: Boolean,
        default: false,
    },
    borrowedBooks:[
       {
        bookId:{
            type: mongoose.Schema.Types.ObjectId,
            ref: "bookModel"
        },
        returned:{
            type: Boolean,
            default: false,
        },
        bookTitle:{
            type: String,
        },
        borrowedDate:{
            type: Date,
        },
        dueDate:{
            type: String,
        }

       }
    ],
    varificationCode: Number,
    varificationExpire: Date,
    resetPasswordToken: String,
    resetPasswordExpire: Date,

},{timestamps: true})


userSchema.statics.hashPassword = async function(password){
  return await bcrypt.hash(password, 10);
}
userSchema.methods.isPasswordCorrect = async function(password){
    return await bcrypt.compare(password,this.password);
}
userSchema.methods.genAuthToken = function(){
    const token = jwt.sign(
        {_id: this._id},
        process.env.AUTH_TOKEN_SECRET,
        {expiresIn: process.env.AUTH_TOKEN_EXPIRY}
    )
    return token;
}
userSchema.methods.genverificationCode = function(){
   const otp = Math.floor(Math.random() * 100000) + 1;
   this.varificationCode = otp;
   this.varificationExpire = Date.now() + 10 * 60 * 1000;
   return otp;
}
userSchema.methods.genResetPasswordToken = function(){
    const resetToken = crypto.randomBytes(20).toString("hex");
    this.resetPasswordToken = resetToken;
    this.resetPasswordExpire = Date.now() + 15 * 60 * 1000;
    return resetToken;
}

const userModel = mongoose.model("userModel",userSchema);
module.exports = userModel;