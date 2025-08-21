const userModel = require("../models/userModel");
const Borrow = require("../models/borrowModel");
const bookModel = require("../models/bookModel");
const calculateFine = require("../utils/calculateFine");

const createBorrowBook = async (req, res) => {
    try {
        const { id } = req.params;
        const { email } = req.body;

        if (!email) {
           return res.status(400).json({ message: "email is required to borrow a book" });
        }

        const book = await bookModel.findById(id);
        if (!book) return res.status(400).json({ message: "book not found" });
        if (book.quantity === 0) {
            return res.status(400).json({ message: "book is not available" });
        }

        const user = await userModel.findOne({ email, accountVarified: true, roll: "User" })
        if (!user) res.status(400).json({ message: "user not found" });

        const alreadyTaken = user.borrowedBooks.find((b) => {
            return b.bookId.toString() === id && b.returned === false
        });

        if (alreadyTaken) {
            return res.status(400).json({ message: "this book is already taken" });
        }
        book.quantity -= 1;
        book.available = book.quantity > 0;
        await book.save();

        user.borrowedBooks.push({
            bookId: book._id,
            bookTitle: book.title,
            borrowedDate: new Date(),
            dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
        })
        await user.save();

        const borrowBook = await Borrow.create({
            user: {
                id: user._id,
                name: user.name,
                email: email,
            },
            price: book.borrowPrice,
            book: {
                id: book._id,
                borrowDate: new Date(),
                dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
            }
        })

        res.status(200).json({ borrowBook, message: "book borrowed sucessfull" });
    }
    catch (error) {
        res.status(500).json({ error: error.message });
    }
}

const borrowedBooks = async (req, res) => {
    const {borrowedBooks} = req.user;
    res.status(200).json({borrowedBooks});
}

const getBorrowedBooksByAdmin = async (req, res) => {
    const borrowed = await Borrow.find();
    res.status(200).json({borrowed});
}

const returnBook = async (req, res) => {
    try {
        const { id } = req.params;
        const { email } = req.body;

        const book = await bookModel.findById(id);
        if (!book) {
            return res.status(400).json({ message: "this book is not found" });
        }

        const user = await userModel.findOne({ email });
        if (!user) {
            return res.status(400).json({ message: "user not found to return a book" });
        }

        const borrowedBook = user.borrowedBooks.find(
            (b) => b.bookId.toString() === id && b.returned === false
        );
        if (!borrowedBook) {
            return res.status(400).json({ message: "you have not borrowed the book" });
        }

        borrowedBook.returned = true;
        await user.save();

        book.quantity += 1;
        book.available = book.quantity > 0;
        await book.save();

        const borrowed = await Borrow.findOne({
            "book.id": id,
            "user.email": email,
        });
        if (!borrowed) {
            return res.status(400).json({ message: "you have not borrowed the book" });
        }

        borrowed.book.returnDate = new Date();
        const fine = calculateFine(borrowed.book.dueDate);
        borrowed.fine = fine;
        await borrowed.save();

        res.status(200).json({ message: "book returned successfully" });
    } 
    catch (error) {
        res.status(500).json({ error: error.message });
    }
}

module.exports = {
    borrowedBooks, createBorrowBook,
    getBorrowedBooksByAdmin, returnBook,
}