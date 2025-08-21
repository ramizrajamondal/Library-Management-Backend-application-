const mongoose = require("mongoose");
const bookSchema = new mongoose.Schema({
    title:{
        type: String,
        required: true,
        trim: true,
    },
    author:{
        type: String,
        required: true,
        trim: true,
    },
    description:{
        type: String,
        required: true,
    },
    borrowPrice:{
        type: Number,
        required: true,
    },
    quantity:{
        type: Number,
        required: true,
    },
    available:{
        type: Boolean,
        default: true,
    }
},{timestamps: true})


const bookModel = mongoose.model("bookModel",bookSchema);
module.exports = bookModel;