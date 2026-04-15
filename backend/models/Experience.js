const mongoose = require("mongoose");

const ExperienceSchema = new mongoose.Schema({
    destination: { type: String, index: true },
    description: String,
    tips: String,
    rating: { type: Number, index: true }
});

// Compound index for filtering by destination and sorting/filtering by rating
ExperienceSchema.index({ destination: 1, rating: -1 });

module.exports = mongoose.model("Experience", ExperienceSchema);
