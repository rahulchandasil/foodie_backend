const mongoose = require("mongoose");

const foodSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      required: true,
    },
    price: {
      type: Number,
      required: true,
      min: 0,
    },
    category: {
      type: String,
      required: true,
      enum: ["Pizza", "Burger", "Biryani", "Chinese", "Drinks", "Desserts"],
    },
    image: {
      type: String,
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

foodSchema.index({ category: 1 });
foodSchema.index({ name: "text", description: "text", category: "text" });

module.exports = mongoose.model("Food", foodSchema);
