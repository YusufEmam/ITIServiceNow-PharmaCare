app.service("cartService", function ($http, ENV) {
	// ── Cart Items ─────────────────────────────────────────────────────────
	// Fetch all cart items for a user, joined with medicine details
	this.getCartItems = function (userId) {
		return $http.get(
			ENV.API_URL +
				"cart_items?user_id=eq." +
				userId +
				"&select=*,medicine:medicines(*)",
			{
				headers: ENV.HEADER,
			},
		);
	};

	// Add item or increment quantity (upsert)
	this.addItem = function (userId, medicineId, quantity) {
		return $http.post(
			ENV.API_URL + "cart_items",
			{
				user_id: userId,
				medicine_id: medicineId,
				quantity: quantity || 1,
			},
			{
				headers: angular.extend({}, ENV.HEADER, {
					Prefer: "resolution=merge-duplicates,return=representation",
				}),
			},
		);
	};

	// Update quantity for a specific cart row
	this.updateQuantity = function (cartItemId, quantity) {
		return $http.patch(
			ENV.API_URL + "cart_items?id=eq." + cartItemId,
			{ quantity: quantity },
			{ headers: ENV.HEADER },
		);
	};

	// Remove one item from cart
	this.removeItem = function (cartItemId) {
		return $http.delete(ENV.API_URL + "cart_items?id=eq." + cartItemId, {
			headers: ENV.HEADER,
		});
	};

	// Clear entire cart for a user (called after order placed)
	this.clearCart = function (userId) {
		return $http.delete(ENV.API_URL + "cart_items?user_id=eq." + userId, {
			headers: ENV.HEADER,
		});
	};

	// ── Orders ─────────────────────────────────────────────────────────────

	this.placeOrder = function (userId, totalPrice) {
		return $http.post(
			ENV.API_URL + "orders",
			{
				user_id: userId,
				total_price: totalPrice,
				status: "PENDING",
			},
			{ headers: ENV.HEADER },
		);
	};

	this.addOrderItems = function (orderItems) {
		return $http.post(ENV.API_URL + "order_items", orderItems, {
			headers: ENV.HEADER,
		});
	};

	this.getAllOrders = function () {
		return $http.get(
			ENV.API_URL +
				"orders" +
				"?select=id,status,total_price,created_at," +
				"user:users(id,name)," +
				"order_items(id,quantity,medicine:medicines(id,name))" +
				"&order=created_at.desc",
			{ headers: ENV.HEADER },
		);
	};

	this.updateOrderStatus = function (orderId, status) {
		return $http.patch(
			ENV.API_URL + "orders?id=eq." + orderId,
			{ status: status },
			{
				headers: ENV.HEADER,
			},
		);
	};
});

    this.decrementStock = function (medicineId, quantity) {
    // Supabase doesn't support relative updates via REST directly,
    // so we fetch current stock first, then PATCH the new value
    return $http.get(ENV.API_URL + "medicines?id=eq." + medicineId, {
        headers: ENV.HEADER
    }).then(function (res) {
        var current = res.data[0].stock;
        var newStock = Math.max(current - quantity, 0);
        return $http.patch(
            ENV.API_URL + "medicines?id=eq." + medicineId,
            { stock: newStock },
            { headers: ENV.HEADER }
        );
    });
};
});
