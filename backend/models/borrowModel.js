const mongoose = require("mongoose");

const borrowSchema = new mongoose.Schema({
    user: {
        id: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "userModel",
            required: true,
        },
        name: {
            type: String,
            required: true,
            trim: true,
        },
        email: {
            type: String,
            required: true,
        },
    },

    price: {
        type: Number,
        required: true,
    },

    book:{
        id:{
            type: mongoose.Schema.Types.ObjectId,
            ref: "bookModel",
        },
        borrowDate:{
            type: Date,
            required: true,
            default: Date.now()
        },
        dueDate:{
            type: Date,
            required: true,
        },
        returnDate:{
            type: Date,
            default: null,
        },
        fine:{
            type: Number,
            default: 0,
        },
        notified: {
            type: Boolean,
            default: true,
        }
    }

},{timestamps: true});

const Borrow = mongoose.model("Borrow",borrowSchema);
module.exports = Borrow;