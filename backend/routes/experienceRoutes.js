const express = require("express");
const router = express.Router();

const Experience = require("../models/Experience");

router.post("/add", async (req, res) => {
    try {
        const { destination, description, tips, rating } = req.body;

        // Validate required fields
        if (!destination || !description) {
            return res.status(400).json({
                message: "destination and description are required"
            });
        }

        // Validate field types
        if (typeof destination !== "string" || typeof description !== "string") {
            return res.status(400).json({
                message: "destination and description must be strings"
            });
        }

        if (tips !== undefined && typeof tips !== "string") {
            return res.status(400).json({ message: "tips must be a string" });
        }

        // Validate rating
        if (rating !== undefined) {
            if (typeof rating !== "number" || !Number.isFinite(rating)) {
                return res.status(400).json({
                    message: "rating must be a valid number"
                });
            }
            if (rating < 1 || rating > 5) {
                return res.status(400).json({
                    message: "rating must be between 1 and 5"
                });
            }
        }

        const exp = new Experience({ destination, description, tips, rating });
        await exp.save();
        res.status(201).json({ message: "Experience added successfully", data: exp });
    } catch (err) {
        res.status(500).json({ message: "Failed to add experience", error: err.message });
    }
});

router.get("/all", async (req, res) => {
    try {
        const data = await Experience.find();
        res.status(200).json(data);
    } catch (err) {
        res.status(500).json({ message: "Failed to fetch experiences", error: err.message });
    }
});

module.exports = router;
