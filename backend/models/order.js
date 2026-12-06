
const mongoose = require("mongoose");

const orderSchema = new mongoose.Schema({

    orderId: {
        type: String,
        required: true,
        unique: true
    },

    customer: {
        name: {
            type: String,
            required: true
        },
        email: {
            type: String,
            required: true
        },
        phone: {
            type: String,
            required: true
        },
        address: {
            type: String,
            required: true
        },
        city: {
            type: String,
            required: true
        },
        postal: {
            type: String,
            required: true
        }
    },

    products: [{
        name: String,
        price: Number,
        quantity: Number,
        image: String,
        category: String
    }],

    subtotal: {
        type: Number,
        required: true
    },

    delivery: {
        type: Number,
        required: true
    },

    total: {
        type: Number,
        required: true
    },

    payment: {
        type: String,
        required: true
    },

    status: {
        type: String,
        enum: ["Pending", "Shipped", "Delivered"],
        default: "Pending"
    },

    date: {
        type: String,
        default: () => new Date().toLocaleString()
    }

});

module.exports = mongoose.model("Order", orderSchema);
