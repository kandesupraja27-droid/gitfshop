
const verifyToken = require("./authMiddleware");

function verifyAdmin(req, res, next) {

    verifyToken(req, res, () => {

        if (req.user.role !== "admin") {
            return res.status(403).json({
                message: "Access denied. Admin only."
            });
        }

        next();

    });

}

module.exports = verifyAdmin;
