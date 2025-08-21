const express = require("express");
const router = express.Router();

const {allUsers, registerAdmin} = require("../controllers/newUserControllers");
const {isAuthenticated, isAuthorized } = require("../middlewares/authMiddleware");

router.get("/all-users",isAuthenticated,isAuthorized("Admin"),allUsers);
router.post("/add/new-admin",isAuthenticated,isAuthorized("Admin"),registerAdmin);


module.exports = router;