app.controller("CartController", function ($scope, $location, cartService, userService, toastrService) {

    var DELIVERY_FEE    = 0;
    var FREE_THRESHOLD  = 50;

    // ── State ──────────────────────────────────────────────────────────────
    $scope.currentStep   = 0;
    $scope.steps         = ["Cart", "Delivery", "Payment", "Confirm"];
    $scope.cartItems     = [];
    $scope.loading       = true;
    $scope.placingOrder  = false;
    $scope.orderRef      = null;

    $scope.delivery = {
        firstName:  "",
        lastName:   "",
        email:      "",
        phone:      "",
        street:     "",
        city:       "",
        method:     "standard",
        errors:     {}
    };

    // ── Auth guard ─────────────────────────────────────────────────────────
    var user = userService.activeUser;
    if (!user) {
        toastrService.info("Please log in to view your cart.");
        $location.path("/auth");
        return;
    }

    // ── Init ───────────────────────────────────────────────────────────────
    function init() {
        loadCart();
    }

    function loadCart() {
        $scope.loading = true;
        cartService.getCartItems(user.id).then(
            function (res) {
                $scope.cartItems = res.data;
                $scope.loading   = false;
            },
            function (err) {
                console.error("Cart fetch failed:", err);
                toastrService.error("Failed to load cart.");
                $scope.loading = false;
            }
        );
    }

    // ── Totals ─────────────────────────────────────────────────────────────
    $scope.getSubtotal = function () {
        return $scope.cartItems.reduce(function (sum, item) {
            return sum + (item.medicine.price * item.quantity);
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

    // ── Cart Actions ───────────────────────────────────────────────────────
    $scope.incrementQty = function (item) {
        if (item.quantity >= item.medicine.stock) return;
        var newQty = item.quantity + 1;
        item.quantity = newQty; // optimistic update
        cartService.updateQuantity(item.id, newQty).then(null, function () {
            item.quantity -= 1; // revert on failure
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
        $scope.cartItems.splice(index, 1); // optimistic remove
        cartService.removeItem(item.id).then(null, function () {
            $scope.cartItems.splice(index, 0, item); // revert on failure
            toastrService.error("Failed to remove item.");
        });
    };

    // ── Step Navigation ────────────────────────────────────────────────────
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

    // ── Delivery Validation ────────────────────────────────────────────────
    function validateDelivery() {
        var d      = $scope.delivery;
        var errors = {};
        if (!d.firstName.trim()) errors.firstName = "Required";
        if (!d.lastName.trim())  errors.lastName  = "Required";
        if (!d.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email)) errors.email = "Valid email required";
        if (!d.phone.trim())     errors.phone     = "Required";
        if (!d.street.trim())    errors.street    = "Required";
        if (!d.city.trim())      errors.city      = "Required";
        $scope.delivery.errors = errors;
        return Object.keys(errors).length === 0;
    }

    // ── Place Order ────────────────────────────────────────────────────────
    $scope.placeOrder = function () {
        if ($scope.placingOrder) return;
        $scope.placingOrder = true;

        var total = parseFloat($scope.getTotal().toFixed(2));

        cartService.placeOrder(user.id, total).then(
            function (res) {
                var order = res.data[0];

                var orderItems = $scope.cartItems.map(function (item) {
                    return {
                        order_id:    order.id,
                        medicine_id: item.medicine_id,
                        quantity:    item.quantity,
                        unit_price:  item.medicine.price,
                        subtotal:    parseFloat((item.medicine.price * item.quantity).toFixed(2))
                    };
                });

                cartService.addOrderItems(orderItems).then(
                    function () {
                    cartService.clearCart(user.id).then(function () {
                        // Decrement stock for each ordered item
                        var stockUpdates = $scope.cartItems.map(function (item) {
                            return cartService.decrementStock(item.medicine_id, item.quantity);
                        });

                        Promise.all(stockUpdates).catch(function (err) {
                            console.error("Stock update failed:", err);
                            // Non-blocking — order still completes, admin can reconcile
                        }).finally(function () {
                            $scope.orderRef    = "ORD-" + order.id;
                            $scope.cartItems   = [];
                            $scope.currentStep = 3;
                            $scope.placingOrder = false;
                            window.scrollTo({ top: 0, behavior: "smooth" });
                        });
                    });
                    },
                    function (err) {
                        console.error("Order items failed:", err);
                        toastrService.error("Failed to save order items. Contact support.");
                        $scope.placingOrder = false;
                    }
                );
            },
            function (err) {
                console.error("Order placement failed:", err);
                toastrService.error("Failed to place order. Please try again.");
                $scope.placingOrder = false;
            }
        );
    };

    init();
});