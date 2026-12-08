const express = require("express");
const router = express.Router();

const db = require("../config/db");

// ========================================
// 1. GET PRODUCT PRICE HISTORY
// ========================================

router.get("/:productId", async (req, res) => {
    try {
        const productId = Number(req.params.productId);

        if (!Number.isInteger(productId) || productId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid product ID"
            });
        }

        const [history] = await db.execute(
            `SELECT
                ph.history_id,
                ph.product_id,
                ph.seller_id,
                s.seller_name,
                ph.price,
                ph.recorded_at
             FROM price_history ph
             JOIN sellers s
                ON ph.seller_id = s.seller_id
             WHERE ph.product_id = ?
             ORDER BY ph.recorded_at ASC`,
            [productId]
        );

        res.status(200).json({
            success: true,
            count: history.length,
            data: history
        });

    } catch (error) {
        console.error("Price History Error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to retrieve price history"
        });
    }
});


// ========================================
// 2. GET PRICE SUMMARY
// ========================================

router.get("/:productId/summary", async (req, res) => {
    try {
        const productId = Number(req.params.productId);

        if (!Number.isInteger(productId) || productId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid product ID"
            });
        }

        const [result] = await db.execute(
            `SELECT
                p.product_id,
                p.product_name,

                MIN(ph.price) AS lowest_recorded_price,
                MAX(ph.price) AS highest_recorded_price,

                (
                    SELECT MIN(pl.price)
                    FROM price_listings pl
                    WHERE pl.product_id = p.product_id
                    AND pl.availability = 1
                ) AS current_lowest_price,

                COUNT(ph.history_id) AS total_records

             FROM products p

             LEFT JOIN price_history ph
                ON p.product_id = ph.product_id

             WHERE p.product_id = ?

             GROUP BY p.product_id, p.product_name`,
            [productId]
        );

        if (result.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Product not found"
            });
        }

        res.status(200).json({
            success: true,
            data: result[0]
        });

    } catch (error) {
        console.error("Price Summary Error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to retrieve price summary"
        });
    }
});


// ========================================
// 3. GET SELLER-WISE PRICE INFORMATION
// ========================================

router.get("/:productId/sellers", async (req, res) => {
    try {
        const productId = Number(req.params.productId);

        if (!Number.isInteger(productId) || productId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid product ID"
            });
        }

        const [sellers] = await db.execute(
            `SELECT
                s.seller_id,
                s.seller_name,
                MIN(ph.price) AS lowest_recorded_price,
                MAX(ph.price) AS highest_recorded_price,

                (
                    SELECT pl.price
                    FROM price_listings pl
                    WHERE pl.product_id = ?
                    AND pl.seller_id = s.seller_id
                    AND pl.availability = 1
                    LIMIT 1
                ) AS current_price

             FROM price_history ph

             JOIN sellers s
                ON ph.seller_id = s.seller_id

             WHERE ph.product_id = ?

             GROUP BY s.seller_id, s.seller_name

             ORDER BY current_price ASC`,
            [productId, productId]
        );

        res.status(200).json({
            success: true,
            count: sellers.length,
            data: sellers
        });

    } catch (error) {
        console.error("Seller Price Error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to retrieve seller prices"
        });
    }
});

module.exports = router;