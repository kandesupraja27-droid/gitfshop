
const express = require("express");
const router = express.Router();

const Product = require("../models/Product");
const verifyAdmin = require("../middleware/adminMiddleware");

// 1. Get all products (Public)
router.get("/", async (req, res) => {
    try {
        const products = await Product.find();
        res.status(200).json(products);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// 2. Add a new product (Admin only)
router.post("/", verifyAdmin, async (req, res) => {
    try {
        const { name, price, category, image, description } = req.body;

        const newProduct = new Product({
            name,
            price,
            category,
            image,
            description
        });

        const savedProduct = await newProduct.save();

        res.status(201).json({
            message: "Product added successfully!",
            product: savedProduct
        });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// 3. Update a product (Admin only)
router.put("/:id", verifyAdmin, async (req, res) => {
    try {
        const updatedProduct = await Product.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );

        if (!updatedProduct) {
            return res.status(404).json({ message: "Product not found" });
        }

        res.json({
            message: "Product updated successfully!",
            product: updatedProduct
        });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// 4. Delete a product (Admin only)
router.delete("/:id", verifyAdmin, async (req, res) => {
    try {
        const deletedProduct = await Product.findByIdAndDelete(req.params.id);

        if (!deletedProduct) {
            return res.status(404).json({ message: "Product not found" });
        }

        res.json({ message: "Product deleted successfully!" });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

module.exports = router;
