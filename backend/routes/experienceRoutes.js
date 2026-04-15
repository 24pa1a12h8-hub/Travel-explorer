const express = require("express");
const router = express.Router();

const Experience = require("../models/Experience");

/* ---------------- INPUT VALIDATION ---------------- */

function validateExperience(body) {
    const errors = [];

    if (!body.destination || typeof body.destination !== "string" || body.destination.trim().length === 0) {
        errors.push("Destination is required");
    } else if (body.destination.length > 200) {
        errors.push("Destination must be under 200 characters");
    }

    if (body.description && typeof body.description === "string" && body.description.length > 2000) {
        errors.push("Description must be under 2000 characters");
    }

    if (body.tips && typeof body.tips === "string" && body.tips.length > 1000) {
        errors.push("Tips must be under 1000 characters");
    }

    if (body.rating !== undefined && body.rating !== null && body.rating !== "") {
        const rating = Number(body.rating);
        if (isNaN(rating) || rating < 1 || rating > 5) {
            errors.push("Rating must be a number between 1 and 5");
        }
    }

    return errors;
}

/* ---------------- ADD EXPERIENCE ---------------- */

router.post("/add", async (req, res) => {
    try {
        const errors = validateExperience(req.body);
        if (errors.length > 0) {
            return res.status(400).json({ message: errors.join(", ") });
        }

        // Whitelist only expected fields (prevent mass assignment)
        const exp = new Experience({
            destination: req.body.destination.trim(),
            description: req.body.description ? req.body.description.trim() : "",
            tips: req.body.tips ? req.body.tips.trim() : "",
            rating: req.body.rating ? Number(req.body.rating) : undefined
        });

        await exp.save();
        res.status(201).json({ message: "Experience Added" });
    } catch (err) {
        console.error("Error adding experience:", err.message);
        res.status(500).json({ message: "Error adding experience" });
    }
});

/* ---------------- GET ALL EXPERIENCES ---------------- */

router.get("/all", async (req, res) => {
    try {
        const data = await Experience.find().select("-__v");
        res.json(data);
    } catch (err) {
        console.error("Error fetching experiences:", err.message);
        res.status(500).json({ message: "Error fetching experiences" });
    }
});

module.exports = router;
