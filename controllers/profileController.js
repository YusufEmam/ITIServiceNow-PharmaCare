app.controller("profileController", function ($scope, $location, $http, ENV, userService, toastrService) {

    var activeUser = userService.activeUser;

    if (!activeUser) {
        toastrService.info("Please log in to view your profile.");
        $location.path("/auth");
        return;
    }

    // ── State ─────────────────────────────────────────────────────────────
    $scope.user          = { name: activeUser.name, email: "", role: activeUser.role };
    $scope.memberSince   = "";
    $scope.orders        = [];
    $scope.ordersLoading = true;
    $scope.ordersError   = null;
    $scope.statusFilter  = "";

    // ── Load full user from DB (for email + created_at) ───────────────────
    $http.get(ENV.API_URL + "users?id=eq." + activeUser.id, {
        headers: ENV.HEADER
    }).then(function (res) {
        var u = res.data[0];
        if (!u) return;
        $scope.user = { name: u.name, email: u.email, role: u.role };
        if (u.created_at) {
            $scope.memberSince = new Date(u.created_at)
                .toLocaleDateString("en-US", { year: "numeric", month: "long" });
        }
    });

    // ── Load orders with items + medicine info ────────────────────────────
    $http.get(
        ENV.API_URL +
        "orders?user_id=eq." + activeUser.id +
        "&select=id,status,total_price,created_at," +
        "order_items(id,quantity,unit_price,subtotal,medicine:medicines(id,name,img_url))" +
        "&order=created_at.desc",
        { headers: ENV.HEADER }
    ).then(
        function (res) {
            $scope.orders        = res.data;
            $scope.ordersLoading = false;
        },
        function (err) {
            console.error("Failed to fetch orders:", err);
            $scope.ordersError   = "Failed to load orders. Please try again.";
            $scope.ordersLoading = false;
        }
    );

    // ── Helpers ───────────────────────────────────────────────────────────
    $scope.getInitials = function () {
        if (!$scope.user || !$scope.user.name) return "?";
        return $scope.user.name
            .split(" ")
            .slice(0, 2)
            .map(function (w) { return w[0].toUpperCase(); })
            .join("");
    };

    $scope.countByStatus = function (status) {
        return $scope.orders.filter(function (o) { return o.status === status; }).length;
    };

    $scope.getTotalSpent = function () {
        return $scope.orders
            .filter(function (o) { return o.status !== "CANCELLED"; })
            .reduce(function (sum, o) { return sum + parseFloat(o.total_price); }, 0);
    };

    $scope.getFilteredOrders = function () {
        if (!$scope.statusFilter) return $scope.orders;
        return $scope.orders.filter(function (o) { return o.status === $scope.statusFilter; });
    };

    // Tracker: returns true if currentStatus is PAST the given step
    var STATUS_ORDER = ["PENDING", "OUT FOR DELIVERY", "DELIVERED"];
    $scope.isStepDone = function (currentStatus, stepStatus) {
        return STATUS_ORDER.indexOf(currentStatus) > STATUS_ORDER.indexOf(stepStatus);
    };
});