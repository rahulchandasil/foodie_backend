const Food = require("../models/food.model.js");
const asyncHandler = require("../utils/asyncHandler.js");
const ErrorResponse = require("../utils/ErrorResponse.js");

const addFood = asyncHandler(async (req, res) => {
  const { name, description, price, category, image } = req.body;

  const food = await Food.create({
    name,
    description,
    price,
    category,
    image,
  });

  res.status(201).json({
    success: true,
    message: "Food added successfully",
    food,
  });
});

const getAllFoods = asyncHandler(async (req, res) => {
  const { category, search, page, limit } = req.query;
  const filter = {};

  if (category && category !== "All") {
    filter.category = category;
  }

  if (search && search.trim()) {
    const escaped = search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    filter.$or = [
      { name: { $regex: escaped, $options: "i" } },
      { description: { $regex: escaped, $options: "i" } },
    ];
  }

  const parsedPage = Math.max(parseInt(page, 10) || 1, 1);
  const parsedLimit = limit ? Math.min(Math.max(parseInt(limit, 10) || 20, 1), 100) : 0;

  let query = Food.find(filter).sort({ createdAt: -1 }).lean();
  if (parsedLimit > 0) {
    query = query.skip((parsedPage - 1) * parsedLimit).limit(parsedLimit);
  }

  const [foods, total] = await Promise.all([query, Food.countDocuments(filter)]);

  res.status(200).json({
    success: true,
    count: foods.length,
    total,
    page: parsedPage,
    foods,
  });
});

const getFoodById = asyncHandler(async (req, res, next) => {
  const food = await Food.findById(req.params.id).lean();

  if (!food) {
    return next(new ErrorResponse("Food not found", 404));
  }

  res.status(200).json({
    success: true,
    food,
  });
});

module.exports = {
  addFood,
  getAllFoods,
  getFoodById,
};
