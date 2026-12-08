const db = require("../config/db");

// Get all products
const getAllProducts = async (req, res) => {
    try {
        const [products] = await db.query(
            `SELECT
                p.product_id,
                p.product_name,
                p.brand,
                p.description,
                c.category_name
             FROM products p
             JOIN categories c
             ON p.category_id = c.category_id`
        );

        res.status(200).json({
            success: true,
            count: products.length,
            products: products
        });

    } catch (error) {
        console.error("Error fetching products:", error);

        res.status(500).json({
            success: false,
            message: "Failed to fetch products"
        });
    }
};

//
// Compare prices of a particular product
const getProductPrices = async (req, res) => {
    try {
        const productId = req.params.id;

        // Validate product ID
        if (!Number.isInteger(Number(productId)) ||
            Number(productId) <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid product ID"
            });
        }

        const [prices] = await db.query(
            `SELECT
                p.product_id,
                p.product_name,
                p.brand,
                s.seller_name,
                pl.price,
                pl.availability,
                pl.product_url

             FROM price_listings pl

             JOIN products p
                ON pl.product_id = p.product_id

             JOIN sellers s
                ON pl.seller_id = s.seller_id

             WHERE p.product_id = ?
             AND pl.availability = TRUE

             ORDER BY pl.price ASC`,
            [productId]
        );

        res.status(200).json({
            success: true,
            count: prices.length,
            lowestPrice: prices.length > 0 ? prices[0] : null,
            prices: prices
        });

    } catch (error) {
        console.error("Price comparison error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to compare product prices"
        });
    }
};

//
// Search products by name or brand
// Search, Filter and Sort Products
const searchProducts = async (req, res) => {
    try {
        const {
            keyword,
            category,
            minPrice,
            maxPrice,
            seller,
            sort
        } = req.query;

        const conditions = [];
        const values = [];

        // Search by product name or brand
        if (keyword && keyword.trim()) {
            conditions.push(`(
                LOWER(p.product_name) LIKE LOWER(?)
                OR LOWER(p.brand) LIKE LOWER(?)
            )`);

            const searchTerm = `%${keyword.trim()}%`;
            values.push(searchTerm, searchTerm);
        }

        // Filter by category
        if (category && category.trim()) {
            conditions.push(`c.category_name = ?`);
            values.push(category.trim());
        }

        // Minimum price
        if (minPrice !== undefined && minPrice !== "") {
            const min = Number(minPrice);

            if (!Number.isFinite(min) || min < 0) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid minimum price"
                });
            }

            conditions.push(`
                EXISTS (
                    SELECT 1
                    FROM price_listings pl
                    WHERE pl.product_id = p.product_id
                    AND pl.availability = TRUE
                    GROUP BY pl.product_id
                    HAVING MIN(pl.price) >= ?
                )
            `);

            values.push(min);
        }

        // Maximum price
        if (maxPrice !== undefined && maxPrice !== "") {
            const max = Number(maxPrice);

            if (!Number.isFinite(max) || max < 0) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid maximum price"
                });
            }

            conditions.push(`
                EXISTS (
                    SELECT 1
                    FROM price_listings pl
                    WHERE pl.product_id = p.product_id
                    AND pl.availability = TRUE
                    GROUP BY pl.product_id
                    HAVING MIN(pl.price) <= ?
                )
            `);

            values.push(max);
        }

        // Filter by seller
        if (seller && seller.trim()) {
            conditions.push(`
                EXISTS (
                    SELECT 1
                    FROM price_listings pl
                    JOIN sellers s
                        ON pl.seller_id = s.seller_id
                    WHERE pl.product_id = p.product_id
                    AND pl.availability = TRUE
                    AND s.seller_name = ?
                )
            `);

            values.push(seller.trim());
        }

        // Sorting
        let orderBy = "p.product_name ASC";

        if (sort === "price_low") {
            orderBy = "lowest_price ASC";
        } else if (sort === "price_high") {
            orderBy = "lowest_price DESC";
        } else if (sort === "name") {
            orderBy = "p.product_name ASC";
        }

        const whereClause = conditions.length
            ? `WHERE ${conditions.join(" AND ")}`
            : "";

        const [products] = await db.query(
            `SELECT
                p.product_id,
                p.product_name,
                p.brand,
                p.description,
                p.image_url,
                c.category_name,

                (
                    SELECT MIN(pl.price)
                    FROM price_listings pl
                    WHERE pl.product_id = p.product_id
                    AND pl.availability = TRUE
                ) AS lowest_price

             FROM products p

             JOIN categories c
                ON p.category_id = c.category_id

             ${whereClause}

             ORDER BY ${orderBy}`,
            values
        );

        res.status(200).json({
            success: true,
            count: products.length,
            products
        });

    } catch (error) {
        console.error("Product search/filter error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to retrieve products"
        });
    }
};


module.exports = {
    getAllProducts,
    getProductPrices,
    searchProducts
};