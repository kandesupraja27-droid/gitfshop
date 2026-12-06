
const express = require("express");
const router = express.Router();

const Order = require("../models/Order");
const verifyToken = require("../middleware/authMiddleware");
const verifyAdmin = require("../middleware/adminMiddleware");


// 1. Get all orders (Admin only)
router.get("/", verifyAdmin, async (req, res) => {

    try {

        const orders = await Order.find().sort({ _id: -1 });

        res.status(200).json(orders);

    } catch (error) {

        res.status(500).json({
            message: error.message
        });

    }

});


// 2. Place a new order (Customer login required)
router.post("/", verifyToken, async (req, res) => {

    try {

        const {
            orderId,
            customer,
            products,
            subtotal,
            delivery,
            total,
            payment,
            date
        } = req.body;

        if (!customer || !products || products.length === 0) {
            return res.status(400).json({
                message: "Customer and product details are required."
            });
        }

        // Use the email belonging to the logged-in account
        const newOrder = new Order({

            orderId,

            customer: {
                ...customer,
                email: req.user.email
            },

            products,
            subtotal,
            delivery,
            total,
            payment,
            date

        });

        const savedOrder = await newOrder.save();

        res.status(201).json({

            message: "Order placed successfully!",

            order: savedOrder

        });

    } catch (error) {

        res.status(400).json({
            message: error.message
        });

    }

});


// 3. Update order status (Admin only)
router.put("/:id/status", verifyAdmin, async (req, res) => {

    try {

        const { status } = req.body;

        if (!["Pending", "Shipped", "Delivered"].includes(status)) {

            return res.status(400).json({
                message: "Invalid order status"
            });

        }

        const updatedOrder = await Order.findByIdAndUpdate(

            req.params.id,

            { status },

            { new: true, runValidators: true }

        );

        if (!updatedOrder) {

            return res.status(404).json({
                message: "Order not found"
            });

        }

        res.json({

            message: "Order status updated successfully!",

            order: updatedOrder

        });

    } catch (error) {

        res.status(400).json({
            message: error.message
        });

    }

});


module.exports = router;
