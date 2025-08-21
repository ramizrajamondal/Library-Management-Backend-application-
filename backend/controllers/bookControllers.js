const bookModel = require("../models/bookModel");

const addBook = async (req, res) => {
  const {
    title, author, description, borrowPrice, quantity, available
  } = req.body;

  if (!title || !author || !description || !borrowPrice || !quantity || !available) {
    return res.status(400).json({ message: "title,author,description,borrowPrice,quantity,available are required" });
  }

  try {
  const alreadyExist = await bookModel.findOne({ title, author });
  if (alreadyExist) {
    return res.status(400)
    .json({ message: "this book is already exist" });
  }
  const newBook = await bookModel.create({
    title,
    author,
    description,
    borrowPrice,
    quantity,
    available,
  })
  res.status(200).json({ newBook });
  } 
  catch (error) {
    res.status(500).json({error: error.message});
  }

}

const getAllBooks = async (req, res) => {
  try {
    const allBooks = await bookModel.find();
    res.status(200).json({ allBooks });
  } 
  catch (error) {
    res.status(500).json({error: error.message});
  }
}

const deleteBook = async (req, res) => {
  try {
    const {id} = req.params;
    const book = await bookModel.findById(id);
    if(!book){
      return res.status(400).json({message: "book not found"});
    }
    await book.deleteOne();
    res.status(200).json({message: "book delete sucessfull"});
  }
  catch (error) {
    res.status(500).json({ error: error.message });
  }
}

module.exports = { addBook, deleteBook, getAllBooks };
