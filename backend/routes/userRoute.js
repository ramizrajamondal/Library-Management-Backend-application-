const express = require("express");
const router = express.Router();

const {
    userRegister, verifyOtp, userLogin, 
    userLogout,userDashBoard,forgotPassword,
    resetPassword,changePassword,
} = require("../controllers/userControllers");

const {isAuthenticated} = require("../middlewares/authMiddleware");

router.post("/register",userRegister);
router.post("/verifyotp",verifyOtp);
router.post("/login",userLogin);
router.get("/logout",isAuthenticated,userLogout);
router.get("/Profile",isAuthenticated,userDashBoard);
router.post("/password/forgot",forgotPassword);
router.put("/password/reset/:token",resetPassword);
router.put("/password/update",isAuthenticated,changePassword);

module.exports = router;