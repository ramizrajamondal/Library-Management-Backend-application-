const userModel = require("../models/userModel");
const sendEmail = require("../utils/sendEmail");
const sendVerificationCode = require("../utils/sendOtp");
const sendToken = require("../utils/sendToken");
const resetPassTamplate = require("../utils/resetPassTamplate");


const userRegister = async (req, res) => {
    try {
        const { name, email, password } = req.body;
        if (!name || !email || !password) {
            return res.status(400).json({ message: "all the field is required" });
        }
        const alreadyExist = await userModel.findOne({ email, accountVarified: true });
        if (alreadyExist) {
            return res.status(400).json({ message: "user already exist" })
        }
        const registrationAttemd = await userModel.find({ email, accountVarified: false });
        if (registrationAttemd.length > 3) {
            return res.status(401).json({ message: "try again later" })
        }
        if (password.length < 6 || password.length > 12) {
            res.status(400).json({ message: "password should between 6 to 12 character" });
        }
        const hashPassword = await userModel.hashPassword(password);
        const user = await userModel.create({
            name,
            email,
            password: hashPassword,
        })
        if (!user) return res.status(501).json({ message: "user is not created" });
        const verificationCode = user.genverificationCode();
        await user.save();
        await sendVerificationCode(verificationCode, email);
        res.status(201).json({ message: "user registred sucessfully" });
    }
    catch (error) {
        res.status(501).json({ error: error.message });
    }
}

const verifyOtp = async (req, res) => {
    const { email, otp } = req.body;
    if (!email || !otp) {
        return res.status(401).json({ message: "email or otp is not valid" })
    }
    try {
        const allEntries = await userModel.find({
            email,
            accountVarified: false,
        }).sort({ createdAt: -1 })

        if (!allEntries) return res.status(404).json({ message: "user is not found" });

        let user;

        if (allEntries.length > 1) {
            user = allEntries[0];

            await userModel.deleteMany({
                _id: { $ne: user._id },
                email,
                accountVarified: false,
            })

        } else {
            user = allEntries[0];
        }

        if (user.varificationCode !== Number(otp)) {
            return res.status(400).json({ message: "otp is not correct" })
        }

        let currentTime = Date.now();
        const varificationExpire = new Date(
            user.varificationExpire
        ).getTime();

        if (currentTime > varificationExpire) {
            return res.status(401).json({ message: "otp is expired" });
        }

        user.accountVarified = true;
        user.varificationCode = null;
        user.varificationExpire = null;

        await user.save({ validateModifiedOnly: true });

        sendToken(user, res);

    }
    catch (error) {
        res.status(501).json({ error: error.message })
    }
}

const userLogin = async (req, res) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            return res.status(401).json({ message: "email or password is required" });
        }
        const existUser = await userModel.findOne({ email, accountVarified: true }).select("+password");
        if (!existUser) {
            return res.status(400).json({ message: "user is not registered" });
        }
        const isPasswordCorrect = await existUser.isPasswordCorrect(password);
        if (!isPasswordCorrect) {
            return res.status(401).json({ message: "email or password is incorrect" });
        }
        const token = existUser.genAuthToken();
        res.cookie('token', token, { httpOnly: true });
        res.status(201).json({ existUser, token });
    }
    catch (error) {
        res.status(500).json({ error: error.message })
    }
}

const userLogout = (req,res) => {
    try {
        res.status(200).cookie("token","",{
            expiresIn: new Date(Date.now()),
            httpOnly: true,
        }).json({message: "logout sucessfull"});
    } 
    catch (error) {
        res.status(500).json({error: error.message});
    }
}

const userDashBoard = (req, res) => {
    const user = req.user;
    res.status(200).json({ user });
}

const forgotPassword = async (req, res) => {

    const { email } = req.body;
    if (!email) return res.status(400).json({ message: "email is required" });
    const user = await userModel.findOne({ email, accountVarified: true });
    if (!user) return res.status(400).json({ message: "email is not valid" });
    const resetPasswordToken = user.genResetPasswordToken();
    await user.save({ validateBeforeSave: false });
    try {
        const resetPasswordUrl =
            `${process.env.FRONTEND_URL}/password/reset/${resetPasswordToken}`
        const message = resetPassTamplate(resetPasswordUrl);
        await sendEmail({
            email,
            subject: "BookHub Reset Password",
            message,
        });
        res.status(200).json({ message: `email send to ${email} sucessfully` });
    }
    catch (error) {
        this.resetPasswordToken = null;
        this.resetPasswordExpire = null;
        await user.save({ validateBeforeSave: false });
        res.status(500).json({ error: error.message });
    }

}

const resetPassword = async (req,res) => {
   const { token } = req.params;
    const user = await userModel.findOne({
    resetPasswordToken: token,
    resetPasswordExpire: { $gt: Date.now() },
   });
   if(!user){
    return res.status(400).json({
    message: "reset password token is invalid or has been expired"
    })
   }
   const {newpassword, confromPassword} = req.body;
   if(!newpassword || !confromPassword){
    return res.status(400).json({message: "please enter a new password"});
   }

   if(
    newpassword.length < 6 || newpassword.length > 12 
    || confromPassword.length < 6 || confromPassword.length > 12
   ){return res.status(400).json({message: "password should between 6 to 12 character"})}

   if(newpassword !== confromPassword){
    return res.status(400).json({message: "new password or confrom password should same"});
   }

   const hashPassword = await userModel.hashPassword(newpassword);
   user.password = hashPassword;
   user.resetPasswordToken = undefined;
   user.resetPasswordExpire = undefined;
   await user.save();
   
   sendToken(user,res);

}

const changePassword = async (req, res) => {
    try {
        const { email, password, newPassword } = req.body;
        if (!email || !password || !newPassword) {
            return res.status(400).json({ message: "email and current or new passwod is required" });
        }
        const user = await userModel.findOne({ email, accountVarified: true }).select("+password");
        const PasswordCorrect = await user.isPasswordCorrect(password);
        if (!PasswordCorrect) {
            return res.status(400).json({ message: "your current password is not matching" });
        }
        if(newPassword.length < 6 || newPassword.length > 12){
            return res.status(400).json({message: "new password should between 6 to 12 character"});
        }
        const hashPassword = await userModel.hashPassword(newPassword);
        user.password = hashPassword;
        await user.save();
        res.status(200).json({ message: "password has been updated" });
    }
    catch (error) {
        res.status(500).json({ error: error.message });
    }
}

module.exports = {
    userRegister, verifyOtp, userLogin,
    userLogout, userDashBoard, forgotPassword,
    resetPassword,changePassword,
};

