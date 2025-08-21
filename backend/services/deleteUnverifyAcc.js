const userModel = require("../models/userModel");
const cron = require("node-cron")
const deleteUnVerifyEntry = () => {
    try {
        cron.schedule("*/5 * * * *", async () => {
            const thirtyMinAgo = new Date(Date.now() - 30*60*1000);
            userModel.deleteMany({
                accountVarified: false,
                createdAt: {$lt: thirtyMinAgo}
    
            })
        })
    } 
    catch (error) {
        res.status(500).json({error: error.message});
    }
}

module.exports = deleteUnVerifyEntry;