const Cart = require("../models/cart.model.js");
const Food = require("../models/food.model.js");
const ErrorResponse = require("../utils/ErrorResponse.js");

const sanitizeCart = (cart) => {
  if (!cart) return { items: [] };
  const cartObj = cart.toObject ? cart.toObject() : cart;
  cartObj.items = (cartObj.items || []).filter((item) => item.foodId != null);
  return cartObj;
};

const getCartByUserId = async (userId) => {
  const cart = await Cart.findOne({ userId }).populate("items.foodId").lean();
  // Always return a consistent { success: true, cart: { items: [] } } shape
  if (!cart) {
    return { success: true, cart: { items: [] } };
  }
  return { success: true, cart: sanitizeCart(cart) };
};

const addItemToCart = async (userId, foodId, quantity = 1) => {
  const food = await Food.findById(foodId).lean();
  if (!food) {
    throw new ErrorResponse("Food not found", 404);
  }

  let cart = await Cart.findOne({ userId });

  if (!cart) {
    cart = await Cart.create({
      userId,
      items: [{ foodId, quantity }],
    });
  } else {
    const itemIndex = cart.items.findIndex(
      (item) => item.foodId && item.foodId.toString() === foodId.toString()
    );

    if (itemIndex > -1) {
      cart.items[itemIndex].quantity += quantity;
    } else {
      cart.items.push({ foodId, quantity });
    }

    await cart.save();
  }

  const populatedCart = await Cart.findById(cart._id).populate("items.foodId").lean();
  return sanitizeCart(populatedCart);
};

const updateCartItemQuantity = async (userId, itemId, quantity) => {
  const cart = await Cart.findOne({
    userId,
    "items._id": itemId,
  });

  if (!cart) {
    throw new ErrorResponse("Cart item not found or unauthorized", 404);
  }

  const item = cart.items.id(itemId);
  item.quantity = quantity;

  await cart.save();
  const populatedCart = await Cart.findById(cart._id).populate("items.foodId").lean();
  return sanitizeCart(populatedCart);
};

const removeItemFromCart = async (userId, itemId) => {
  const cart = await Cart.findOne({
    userId,
    "items._id": itemId,
  });

  if (!cart) {
    throw new ErrorResponse("Item not found or unauthorized", 404);
  }

  cart.items.pull(itemId);
  await cart.save();
  const populatedCart = await Cart.findById(cart._id).populate("items.foodId").lean();
  return sanitizeCart(populatedCart);
};

module.exports = {
  getCartByUserId,
  addItemToCart,
  updateCartItemQuantity,
  removeItemFromCart,
};
