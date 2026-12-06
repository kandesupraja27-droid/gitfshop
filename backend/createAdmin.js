
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
require("dotenv").config();

const Admin = require("./models/Admin");

async function createAdmin() {

    try {

        await mongoose.connect(process.env.MONGODB_URI);

        console.log("MongoDB Connected!");

        const email = "admin@giftify.com";
        const password = "Giftify@123";

        const hashedPassword = await bcrypt.hash(password, 10);

        await Admin.findOneAndUpdate(
            { email: email },
            {
                name: "Giftify Admin",
                email: email,
                password: hashedPassword
            },
            {
                upsert: true,
                new: true,
                runValidators: true
            }
        );

        console.log("Admin account created successfully!");

    } catch (error) {

        console.log("Error:", error.message);

    } finally {

        await mongoose.disconnect();

    }
}

createAdmin();
