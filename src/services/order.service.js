const Order = require("../models/order.model.js");
const Cart = require("../models/cart.model.js");
const ErrorResponse = require("../utils/ErrorResponse.js");

const placeOrder = async (userId, address, mobile) => {
  const cart = await Cart.findOne({ userId }).populate("items.foodId");

  if (!cart || cart.items.length === 0) {
    throw new ErrorResponse("Cart is empty", 400);
  }

  let totalPrice = 0;
  const orderItems = [];

  // Validate items exist and snapshot price/name/image from DB (never trust frontend totals)
  for (const item of cart.items) {
    if (!item.foodId) {
      throw new ErrorResponse("One or more food items in your cart no longer exist", 400);
    }
    totalPrice += item.foodId.price * item.quantity;
    orderItems.push({
      foodId: item.foodId._id,
      name: item.foodId.name,
      price: item.foodId.price,
      image: item.foodId.image,
      quantity: item.quantity,
    });
  }

  const order = await Order.create({
    userId,
    items: orderItems,
    address,
    mobile,
    totalPrice,
    status: "preparing",
  });

  // Clear cart after successful order
  cart.items = [];
  await cart.save();

  return order;
};

const getUserOrders = async (userId) => {
  return await Order.find({ userId })
    .populate("items.foodId")
    .sort({ createdAt: -1 })
    .lean();
};

const cancelOrder = async (userId, orderId) => {
  const order = await Order.findOne({ _id: orderId, userId });

  if (!order) {
    throw new ErrorResponse("Order not found", 404);
  }

  if (order.status === "cancelled") {
    throw new ErrorResponse("Order is already cancelled", 400);
  }

  if (order.status === "out_for_delivery" || order.status === "delivered") {
    throw new ErrorResponse(
      "This order can no longer be cancelled because it is already on the way or delivered",
      400
    );
  }

  order.status = "cancelled";
  await order.save();

  return await Order.findById(order._id).populate("items.foodId").lean();
};

module.exports = {
  placeOrder,
  getUserOrders,
  cancelOrder,
};
