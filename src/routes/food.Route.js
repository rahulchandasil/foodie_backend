const express = require("express");
const { addFood, getAllFoods, getFoodById } = require("../controllers/food.Controller.js");
const { isAuth, isAdmin } = require("../middleware/auth.middleware.js");
const { addFoodValidation } = require("../validations/food.validation.js");
const validate = require("../middleware/validate.middleware.js");

const foodRouter = express.Router();

// Admin-only menu creation
foodRouter.post("/", isAuth, isAdmin, addFoodValidation, validate, addFood);
foodRouter.get("/", getAllFoods);
foodRouter.get("/:id", getFoodById);

module.exports = foodRouter;
