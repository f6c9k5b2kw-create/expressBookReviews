const express = require('express');
const jwt = require('jsonwebtoken');
const books = require('./booksdb.js');
const regd_users = express.Router();
const users = [];

const isValid = (username) => {
    return users.some(user => user.username === username);
};

regd_users.post('/login', (req, res) => {
    const {username, password} = req.body;
    const user = users.find(u =>
        u.username === username && u.password === password
    );

    if (!user) {
        return res.status(401).json({message: 'Invalid credentials'});
    }

    const token = jwt.sign({username}, 'book-review-secret', {
        expiresIn: '1h'
    });

    return res.status(200).json({
        message: 'Login successful',
        token
    });
});

regd_users.use('/auth', (req, res, next) => {
    try {
        const token = req.headers.authorization?.split(' ')[1];
        req.user = jwt.verify(token, 'book-review-secret');
        next();
    } catch (error) {
        return res.status(401).json({message: 'Unauthorized'});
    }
});

regd_users.put('/auth/review/:isbn', (req, res) => {
    const book = books[req.params.isbn];

    if (!book) {
        return res.status(404).json({message: 'Book not found'});
    }

    const review = req.query.review || req.body.review;

    if (!review) {
        return res.status(400).json({message: 'Review required'});
    }

    book.reviews[req.user.username] = review;

    return res.json({
        message: 'Review added or updated successfully',
        reviews: book.reviews
    });
});

regd_users.delete('/auth/review/:isbn', (req, res) => {
    const book = books[req.params.isbn];

    if (!book) {
        return res.status(404).json({message: 'Book not found'});
    }

    delete book.reviews[req.user.username];

    return res.json({
        message: 'Review deleted successfully',
        reviews: book.reviews
    });
});

module.exports.authenticated = regd_users;
module.exports.isValid = isValid;
module.exports.users = users;
