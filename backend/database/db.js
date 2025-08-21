const mongoose = require("mongoose");
const dbName = require("../config/dbName.js");
const dbConnection = async () => {
    try {
        const response = await mongoose.connect(`${process.env.MONGODB_URI}/${dbName.dbname}`);
        console.log("database is connected");
    } catch (error) {
        console.log(error);
    }
}
module.exports = dbConnection;