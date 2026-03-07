app.controller(
	"ordersManagementController",
	function ($scope, $timeout, cartService, toastrService) {
		$scope.search = "";
		$scope.statusFilter = "";
		$scope.sort = "date";
		$scope.sortDir = false;
		$scope.currentPage = 1;
		$scope.perPage = 8;
		$scope.selectedOrder = null;
		$scope.orders = [];
		$scope.loading = true;
		$scope.error = null;

		function loadOrders() {
			$scope.loading = true;
			$scope.error = null;

			cartService
				.getAllOrders()
				.then(function (res) {
					$scope.orders = res.data.map(function (o) {
						return {
							id: o.id,
							customer: o.user ? o.user.name : "Unknown",
							medicines: (o.order_items || []).map(
								function (item) {
									return item.medicine
										? item.medicine.name
										: "Unknown";
								},
							),
							date: new Date(o.created_at).toLocaleDateString(
								"en-US",
								{
									month: "short",
									day: "numeric",
									year: "numeric",
								},
							),
							total: parseFloat(o.total_price).toFixed(2),
							status: o.status,
						};
					});
				})
				.catch(function (err) {
					$scope.error =
						"Failed to load orders. " +
						(err.data && err.data.message ? err.data.message : "");
				})
				.finally(function () {
					$scope.loading = false;
				});
		}

		loadOrders();

		$scope.countStatus = function (s) {
			return $scope.orders.filter(function (o) {
				return o.status === s;
			}).length;
		};

		$scope.filteredList = function () {
			var q = ($scope.search || "").toLowerCase();
			return $scope.orders
				.filter(function (o) {
					return (
						(!q ||
							String(o.id).toLowerCase().includes(q) ||
							o.customer.toLowerCase().includes(q)) &&
						(!$scope.statusFilter ||
							o.status === $scope.statusFilter)
					);
				})
				.sort(function (a, b) {
					var va = a[$scope.sort],
						vb = b[$scope.sort];
					if (typeof va === "string") {
						va = va.toLowerCase();
						vb = vb.toLowerCase();
					}
					return $scope.sortDir
						? va > vb
							? 1
							: -1
						: va < vb
							? 1
							: -1;
				});
		};

		$scope.totalPages = function () {
			return (
				Math.ceil($scope.filteredList().length / $scope.perPage) || 1
			);
		};

		$scope.pages = function () {
			var r = [];
			for (var i = 1; i <= $scope.totalPages(); i++) r.push(i);
			return r;
		};

		$scope.pagedList = function () {
			var s = ($scope.currentPage - 1) * $scope.perPage;
			return $scope.filteredList().slice(s, s + $scope.perPage);
		};

		$scope.pageStart = function () {
			return $scope.filteredList().length === 0
				? 0
				: ($scope.currentPage - 1) * $scope.perPage + 1;
		};

		$scope.pageEnd = function () {
			return Math.min(
				$scope.currentPage * $scope.perPage,
				$scope.filteredList().length,
			);
		};

		$scope.prevPage = function () {
			if ($scope.currentPage > 1) $scope.currentPage--;
		};

		$scope.nextPage = function () {
			if ($scope.currentPage < $scope.totalPages()) $scope.currentPage++;
		};

		$scope.goPage = function (p) {
			$scope.currentPage = p;
		};

		$scope.sortBy = function (col) {
			$scope.sort === col
				? ($scope.sortDir = !$scope.sortDir)
				: (($scope.sort = col), ($scope.sortDir = true));
			$scope.currentPage = 1;
		};

		$scope.si = function (col) {
			return $scope.sort === col ? ($scope.sortDir ? "▲" : "▼") : "";
		};

		$scope.$watch("search", function () {
			$scope.currentPage = 1;
		});

		$scope.$watch("statusFilter", function () {
			$scope.currentPage = 1;
		});

		$scope.setStatus = function (o, newStatus) {
			cartService
				.updateOrderStatus(o.id, newStatus)
				.then(function () {
					var order = $scope.orders.find(function (x) {
						return x.id === o.id;
					});
					if (order) order.status = newStatus;
					toastrService.success(
						"Order #" + o.id + " marked as " + newStatus + ".",
					);
				})
				.catch(function (err) {
					toastrService.error(
						"Failed to update order. " +
							(err.data && err.data.message
								? err.data.message
								: ""),
					);
				});
		};

		var bsCancel;
		angular.element(document).ready(function () {
			bsCancel = new bootstrap.Modal(
				document.getElementById("cancelOrderModal"),
			);
		});

		$scope.confirmCancel = function (o) {
			$scope.selectedOrder = o;
			$timeout(function () {
				bsCancel.show();
			});
		};

		$scope.executeCancelOrder = function () {
			var orderId = $scope.selectedOrder.id;

			cartService
				.updateOrderStatus(orderId, "CANCELLED")
				.then(function () {
					bsCancel.hide();
					$timeout(function () {
						var order = $scope.orders.find(function (x) {
							return x.id === orderId;
						});
						if (order) order.status = "CANCELLED";
						toastrService.error(
							"Order #" + orderId + " has been cancelled.",
						);
					}, 300);
				})
				.catch(function (err) {
					bsCancel.hide();
					toastrService.error(
						"Failed to cancel order. " +
							(err.data && err.data.message
								? err.data.message
								: ""),
					);
				});
		};
	},
);
