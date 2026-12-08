const db = require("../config/db");

// GET: Fetch the logged-in user's wishlist
const getWishlist = async (req, res) => {
    try {
        const userId = req.user.userId;

        const [wishlist] = await db.execute(
            `SELECT
                w.wishlist_id,
                w.product_id,
                w.added_at,
                p.product_name,
                p.brand,
                p.description,
                c.category_name
             FROM wishlists w
             JOIN products p
                ON w.product_id = p.product_id
             LEFT JOIN categories c
                ON p.category_id = c.category_id
             WHERE w.user_id = ?
             ORDER BY w.added_at DESC`,
            [userId]
        );

        res.status(200).json({
            success: true,
            count: wishlist.length,
            wishlist
        });

    } catch (error) {
        console.error("Get wishlist error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to fetch wishlist."
        });
    }
};


// POST: Add a product to wishlist
const addToWishlist = async (req, res) => {
    try {
        const userId = req.user.userId;
        const productId = Number(req.params.productId);

        if (!Number.isInteger(productId) || productId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid product ID."
            });
        }

        // Check whether the product exists
        const [products] = await db.execute(
            "SELECT product_id FROM products WHERE product_id = ?",
            [productId]
        );

        if (products.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Product not found."
            });
        }

        // INSERT IGNORE prevents duplicate wishlist entries
        const [result] = await db.execute(
            `INSERT IGNORE INTO wishlists (user_id, product_id)
             VALUES (?, ?)`,
            [userId, productId]
        );

        if (result.affectedRows === 0) {
            return res.status(200).json({
                success: true,
                message: "Product is already in your wishlist."
            });
        }

        res.status(201).json({
            success: true,
            message: "Product added to wishlist."
        });

    } catch (error) {
        console.error("Add wishlist error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to add product to wishlist."
        });
    }
};


// DELETE: Remove a product from wishlist
const removeFromWishlist = async (req, res) => {
    try {
        const userId = req.user.userId;
        const productId = Number(req.params.productId);

        if (!Number.isInteger(productId) || productId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid product ID."
            });
        }

        const [result] = await db.execute(
            `DELETE FROM wishlists
             WHERE user_id = ? AND product_id = ?`,
            [userId, productId]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: "Product was not found in your wishlist."
            });
        }

        res.status(200).json({
            success: true,
            message: "Product removed from wishlist."
        });

    } catch (error) {
        console.error("Remove wishlist error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to remove product from wishlist."
        });
    }
};


module.exports = {
    getWishlist,
    addToWishlist,
    removeFromWishlist
};