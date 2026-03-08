app.controller(
	"CartController",
	function ($scope, $location, cartService, userService, toastrService) {
		var DELIVERY_FEE = 0;
		var FREE_THRESHOLD = 50;

		$scope.currentStep = 0;
		$scope.steps = ["Cart", "Delivery", "Payment", "Confirm"];
		$scope.cartItems = [];
		$scope.loading = true;
		$scope.placingOrder = false;
		$scope.orderRef = null;

		$scope.delivery = {
			firstName: "",
			lastName: "",
			email: "",
			phone: "",
			street: "",
			city: "",
			method: "standard",
			errors: {},
		};

		var user = userService.activeUser;
		if (!user) {
			toastrService.info("Please log in to view your cart.");
			$location.path("/auth");
			return;
		}

		function init() {
			loadCart();
		}

		function loadCart() {
			$scope.loading = true;
			cartService.getCartItems(user.id).then(
				function (res) {
					$scope.cartItems = res.data;
					$scope.loading = false;
				},
				function (err) {
					console.error("Cart fetch failed:", err);
					toastrService.error("Failed to load cart.");
					$scope.loading = false;
				},
			);
		}

		$scope.getSubtotal = function () {
			return $scope.cartItems.reduce(function (sum, item) {
				return sum + item.medicine.price * item.quantity;
			}, 0);
		};

		$scope.getTotal = function () {
			return $scope.getSubtotal() + DELIVERY_FEE;
		};

		$scope.getItemCount = function () {
			return $scope.cartItems.reduce(function (sum, item) {
				return sum + item.quantity;
			}, 0);
		};

		$scope.getFreeShippingProgress = function () {
			return Math.min(($scope.getSubtotal() / FREE_THRESHOLD) * 100, 100);
		};

		$scope.getFreeShippingRemaining = function () {
			return Math.max(FREE_THRESHOLD - $scope.getSubtotal(), 0);
		};

		$scope.incrementQty = function (item) {
			if (item.quantity >= item.medicine.stock) return;
			var newQty = item.quantity + 1;
			item.quantity = newQty;
			cartService.updateQuantity(item.id, newQty).then(null, function () {
				item.quantity -= 1;
				toastrService.error("Failed to update quantity.");
			});
		};

		$scope.decrementQty = function (item) {
			if (item.quantity <= 1) return;
			var newQty = item.quantity - 1;
			item.quantity = newQty;
			cartService.updateQuantity(item.id, newQty).then(null, function () {
				item.quantity += 1;
				toastrService.error("Failed to update quantity.");
			});
		};

		$scope.removeItem = function (item) {
			var index = $scope.cartItems.indexOf(item);
			$scope.cartItems.splice(index, 1);
			cartService.removeItem(item.id).then(null, function () {
				$scope.cartItems.splice(index, 0, item);
				toastrService.error("Failed to remove item.");
			});
		};

		$scope.goToStep = function (step) {
			if (step === 1 && $scope.cartItems.length === 0) {
				toastrService.warning("Your cart is empty.");
				return;
			}
			if (step === 2 && !validateDelivery()) return;
			$scope.currentStep = step;
			window.scrollTo({ top: 0, behavior: "smooth" });
		};

		$scope.isStepDone = function (index) {
			return index < $scope.currentStep;
		};

		function validateDelivery() {
			var d = $scope.delivery;
			var errors = {};
			if (!d.firstName.trim()) errors.firstName = "Required";
			if (!d.lastName.trim()) errors.lastName = "Required";
			if (!d.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email))
				errors.email = "Valid email required";
			if (!d.phone.trim()) errors.phone = "Required";
			if (!d.street.trim()) errors.street = "Required";
			if (!d.city.trim()) errors.city = "Required";
			$scope.delivery.errors = errors;
			return Object.keys(errors).length === 0;
		}

		$scope.placeOrder = function () {
			if ($scope.placingOrder) return;
			$scope.placingOrder = true;

			var total = parseFloat($scope.getTotal().toFixed(2));

			cartService.placeOrder(user.id, total).then(
				function (res) {
					var order = res.data[0];

					var orderItems = $scope.cartItems.map(function (item) {
						return {
							order_id: order.id,
							medicine_id: item.medicine_id,
							quantity: item.quantity,
							unit_price: item.medicine.price,
							subtotal: parseFloat(
								(item.medicine.price * item.quantity).toFixed(2),
							),
						};
					});

					cartService.addOrderItems(orderItems).then(
						function () {
							cartService.clearCart(user.id).then(function () {
								    $scope.orderSnapshot = $scope.cartItems.slice();
                                // Show invoice first
                                $scope.orderRef = "ORD-" + order.id;
                                $scope.cartItems = [];
                                $scope.currentStep = 3;
                                $scope.placingOrder = false;
                                window.scrollTo({ top: 0, behavior: "smooth" });

                                // decrement stock in the background (non-blocking)
                                orderItems.forEach(function (item) {
                                    cartService.decrementStock(item.medicine_id, item.quantity)
                                        .catch(function (err) {
                                            console.error("Stock decrement failed for medicine " + item.medicine_id, err);
                                        });
                                });
                            });
						},
						function (err) {
							console.error("Order items failed:", err);
							toastrService.error(
								"Failed to save order items. Contact support.",
							);
							$scope.placingOrder = false;
						},
					);
				},
				function (err) {
					console.error("Order placement failed:", err);
					toastrService.error(
						"Failed to place order. Please try again.",
					);
					$scope.placingOrder = false;
				},
			);
		};init();

		$scope.printInvoice = function () {
		var d = $scope.delivery;
		var items = "";
		var cartSnapshot = $scope.orderSnapshot || [];

		cartSnapshot.forEach(function (item) {
			items += "<tr>" +
				"<td style='padding:8px 12px;border-bottom:1px solid #eee'>" + item.medicine.name + "</td>" +
				"<td style='padding:8px 12px;border-bottom:1px solid #eee;text-align:center'>" + item.quantity + "</td>" +
				"<td style='padding:8px 12px;border-bottom:1px solid #eee;text-align:right'>$" + (item.medicine.price).toFixed(2) + "</td>" +
				"<td style='padding:8px 12px;border-bottom:1px solid #eee;text-align:right'>$" + (item.medicine.price * item.quantity).toFixed(2) + "</td>" +
				"</tr>";
		});

		var win = window.open("", "_blank");
		win.document.write(`
			<html><head><title>Invoice - ` + $scope.orderRef + `</title>
			<style>
				body { font-family: sans-serif; padding: 40px; color: #1a1a1a; }
				h1 { color: #0C7779; margin-bottom: 4px; }
				.ref { font-size: 13px; color: #999; margin-bottom: 32px; }
				.section { margin-bottom: 24px; }
				.section-title { font-size: 11px; font-weight: 700; text-transform: uppercase;
					letter-spacing: 1px; color: #0C7779; border-bottom: 2px solid #f0f0f0;
					padding-bottom: 6px; margin-bottom: 12px; }
				.row { display: flex; justify-content: space-between; font-size: 14px; padding: 4px 0; }
				.label { color: #999; }
				table { width: 100%; border-collapse: collapse; font-size: 14px; }
				thead { background: #f8fafb; }
				th { padding: 10px 12px; text-align: left; font-size: 11px;
					text-transform: uppercase; letter-spacing: 0.5px; color: #999; }
				th:last-child, th:nth-child(3), th:nth-child(2) { text-align: right; }
				th:nth-child(2) { text-align: center; }
				.total-row { display: flex; justify-content: space-between;
					font-size: 18px; font-weight: 800; color: #0C7779;
					border-top: 2px solid #eee; padding-top: 12px; margin-top: 8px; }
				.footer { margin-top: 48px; text-align: center; font-size: 12px; color: #999; }
			</style></head><body>
			<h1>PharmaHouse</h1>
			<div class="ref">` + $scope.orderRef + ` &nbsp;·&nbsp; ` + new Date().toLocaleDateString('en-US', {year:'numeric',month:'long',day:'numeric'}) + `</div>

			<div class="section">
				<div class="section-title">Delivery Details</div>
				<div class="row"><span class="label">Name</span><span>` + d.firstName + ` ` + d.lastName + `</span></div>
				<div class="row"><span class="label">Email</span><span>` + d.email + `</span></div>
				<div class="row"><span class="label">Address</span><span>` + d.street + `, ` + d.city + `</span></div>
				<div class="row"><span class="label">Method</span><span style="text-transform:capitalize">` + d.method + `</span></div>
			</div>

			<div class="section">
				<div class="section-title">Order Items</div>
				<table>
					<thead><tr>
						<th>Product</th><th>Qty</th><th>Unit Price</th><th>Subtotal</th>
					</tr></thead>
					<tbody>` + items + `</tbody>
				</table>
			</div>

			<div class="total-row">
				<span>Total Charged</span>
				<span>$` + $scope.getTotal().toFixed(2) + `</span>
			</div>

			<div class="footer">Thank you for shopping with PharmaHouse · All products are 100% authentic</div>
			</body></html>
		`);
		win.document.close();
		win.focus();
		win.print();
};
	},

);