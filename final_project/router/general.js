const express = require('express');
const books = require('./booksdb.js');
const public_users = express.Router();
const {isValid, users} = require('./auth_users.js');

public_users.get('/', (req, res) => {
    return res.status(200).json(books);
});

public_users.get('/isbn/:isbn', (req, res) => {
    const book = books[req.params.isbn];
    return book ? res.json(book) : res.status(404).json({message:'Book not found'});
});

public_users.get('/author/:author', (req, res) => {
    const result = Object.values(books).filter(book =>
        book.author.toLowerCase() === req.params.author.toLowerCase()
    );
    return res.json(result);
});

public_users.get('/title/:title', (req, res) => {
    const result = Object.values(books).filter(book =>
        book.title.toLowerCase() === req.params.title.toLowerCase()
    );
    return res.json(result);
});

public_users.get('/review/:isbn', (req, res) => {
    const book = books[req.params.isbn];
    return book ? res.json(book.reviews) : res.status(404).json({message:'Book not found'});
});

public_users.post('/register', (req, res) => {
    const {username, password} = req.body;
    if (!username || !password) {
        return res.status(400).json({message:'Username and password required'});
    }
    if (users.some(user => user.username === username)) {
        return res.status(409).json({message:'User already exists'});
    }
    users.push({username, password});
    return res.status(201).json({message:'User successfully registered'});
});

module.exports.general = public_users;

const axios = require('axios');
const BASE_URL = 'http://localhost:5000';

async function getAllBooks() {
    const response = await axios.get(BASE_URL + '/');
    return response.data;
}

async function getBookByISBN(isbn) {
    const response = await axios.get(BASE_URL + '/isbn/' + isbn);
    return response.data;
}

async function getBooksByAuthor(author) {
    const response = await axios.get(BASE_URL + '/author/' + encodeURIComponent(author));
    return response.data;
}

async function getBooksByTitle(title) {
    const response = await axios.get(BASE_URL + '/title/' + encodeURIComponent(title));
    return response.data;
}

module.exports.getAllBooks = getAllBooks;
module.exports.getBookByISBN = getBookByISBN;
module.exports.getBooksByAuthor = getBooksByAuthor;
module.exports.getBooksByTitle = getBooksByTitle;
