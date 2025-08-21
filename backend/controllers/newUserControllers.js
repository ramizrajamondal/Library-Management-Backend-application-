const userModel = require("../models/userModel");

const allUsers = async (req, res) => {
  try {
    const all = await userModel.find({accountVarified: true});
    res.status(200).json({all});
  } 
  catch (error) {
    res.status(500).json({error: error.message});
  }
}

const registerAdmin = async (req,res) => {
    try {
        const { name, email, password } = req.body;
        if (!name || !email || !password) {
            return res.status(400).json({ message: "all the field is required" });
        }
        const alreadyExist = await userModel.findOne({ email, accountVarified: true });
        if (alreadyExist) {
            return res.status(400).json({ message: "user already exist" })
        }
        if (password.length < 6 || password.length > 12) {
            res.status(400).json({ message: "password should between 6 to 12 character" });
        }
        const hashPassword = await userModel.hashPassword(password);
        const admin = await userModel.create({
            name,
            email,
            password: hashPassword,
            roll: "Admin",
            accountVarified: true
        })
        if (!admin) return res.status(501).json({ message: "admin is not created" });
        await admin.save();
        res.status(201).json({ message: "admin registred sucessfully", admin });
    }
    catch (error) {
        res.status(501).json({ error: error.message });
    }
}

module.exports = {allUsers, registerAdmin};
