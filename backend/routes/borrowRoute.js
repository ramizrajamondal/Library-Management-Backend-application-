const express = require("express");
const router = express.Router();

const {
    borrowedBooks,createBorrowBook,
    getBorrowedBooksByAdmin, returnBook,
} = require("../controllers/borrowControllers");

const {isAuthenticated, isAuthorized} = require("../middlewares/authMiddleware");

router.post("/record/borrowed-book/:id",isAuthenticated,createBorrowBook);
router.get("/borrowed-book",isAuthenticated,borrowedBooks);
router.get("/admin/borrowed-book",isAuthenticated,isAuthorized("Admin"),getBorrowedBooksByAdmin);
router.put("/return-book/:id",isAuthenticated,returnBook);

module.exports = router;