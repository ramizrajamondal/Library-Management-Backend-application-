const express = require("express");
const router = express.Router();

const {
    addBook, deleteBook, getAllBooks
} = require("../controllers/bookCOntrollers");

const {isAuthenticated, isAuthorized} = require("../middlewares/authMiddleware");

router.post("/admin/add",isAuthenticated,isAuthorized("Admin"),addBook);
router.get("/all",isAuthenticated,getAllBooks);
router.delete("/delete/:id",isAuthenticated,isAuthorized("Admin"),deleteBook);

module.exports = router;