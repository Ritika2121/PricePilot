const express = require("express");

const router = express.Router();

const {
    getAllProducts,
    getProductPrices,
    searchProducts
} = require("../controllers/productController");

// GET all products
router.get("/", getAllProducts);

// SEARCH products
router.get("/search", searchProducts);

// GET prices of a particular product
router.get("/:id/prices", getProductPrices);

module.exports = router;