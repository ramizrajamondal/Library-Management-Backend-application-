const app = require("./app.js");
const http = require("http");
const dbConnection = require("./database/db.js");
dbConnection();
const port = process.env.PORT || 3000;
const server = http.createServer(app);

server.listen(port,() => {
    console.log("app is running at",port);
})
