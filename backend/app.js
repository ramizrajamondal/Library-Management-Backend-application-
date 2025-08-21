const dotenv = require("dotenv");
dotenv.config();
const express = require("express");
const cookieParser = require("cookie-parser");
const cors = require("cors");

const deleteUnVerifyEntry = require("./services/deleteUnverifyAcc");

const app = express();

app.use(express.json());
app.use(express.urlencoded({extended: true}));
app.use(cors({
    origin: [process.env.FRONTEND_URL],
    methods: ["GET","POST","PUT","DELETE"],
    credentials: true,
}));
app.use(cookieParser());
deleteUnVerifyEntry();

const userRoute = require("./routes/userRoute");
app.use("/api/v1/auth",userRoute);

const bookRoute = require("./routes/bookRoute");
app.use("/api/v1/book",bookRoute);

const borrowRoute = require("./routes/borrowRoute");
app.use("/api/v1/borrow",borrowRoute);

const adminRoute = require("./routes/newAdminRoute");
app.use("/api/v1/admin",adminRoute);

module.exports = app;