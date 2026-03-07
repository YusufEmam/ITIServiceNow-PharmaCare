app.controller(
	"customersManagementController",
	function ($scope, $timeout, authService, toastrService) {
		$scope.search = "";
		$scope.statusFilter = "";
		$scope.sort = "name";
		$scope.sortDir = true;
		$scope.currentPage = 1;
		$scope.perPage = 8;
		$scope.selected = null;
		$scope.toggleAction = "";
		$scope.customers = [];
		$scope.loading = true;
		$scope.ordersLoading = false;
		$scope.error = null;

		function loadCustomers() {
			$scope.loading = true;
			$scope.error = null;

			authService
				.getAllCustomers()
				.then(function (res) {
					$scope.customers = res.data.map(function (u) {
						return {
							id: u.id,
							name: u.name,
							email: u.email,
							regDate: new Date(u.created_at).toLocaleDateString(
								"en-US",
								{
									month: "short",
									day: "numeric",
									year: "numeric",
								},
							),
							orders: u.orders ? u.orders.length : 0,
							orderHistory: [],
							ordersLoaded: false,
							status: u.is_deleted ? "Deactivated" : "Activated",
							is_deleted: u.is_deleted,
						};
					});
				})
				.catch(function (err) {
					$scope.error =
						"Failed to load customers. " +
						(err.data && err.data.message ? err.data.message : "");
				})
				.finally(function () {
					$scope.loading = false;
				});
		}

		loadCustomers();

		$scope.countStatus = function (s) {
			return $scope.customers.filter(function (c) {
				return c.status === s;
			}).length;
		};

		$scope.totalOrders = function () {
			return $scope.customers.reduce(function (total, c) {
				return total + c.orders;
			}, 0);
		};

		$scope.filteredList = function () {
			var q = ($scope.search || "").toLowerCase();
			return $scope.customers
				.filter(function (c) {
					return (
						(!q ||
							c.name.toLowerCase().includes(q) ||
							c.email.toLowerCase().includes(q)) &&
						(!$scope.statusFilter ||
							c.status === $scope.statusFilter)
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

		var bsDetail, bsOrders, bsConfirm;
		angular.element(document).ready(function () {
			bsDetail = new bootstrap.Modal(
				document.getElementById("custDetailModal"),
			);
			bsOrders = new bootstrap.Modal(
				document.getElementById("custOrdersModal"),
			);
			bsConfirm = new bootstrap.Modal(
				document.getElementById("custConfirmModal"),
			);
		});

		$scope.openDetail = function (c) {
			$scope.selected = c;
			$timeout(function () {
				bsDetail.show();
			});
		};

		$scope.detailFields = function () {
			if (!$scope.selected) return [];
			var s = $scope.selected;
			return [
				{ label: "Email", value: s.email },
				{ label: "Reg. Date", value: s.regDate },
				{ label: "Total Orders", value: s.orders },
				{ label: "Account", value: s.status },
			];
		};

		$scope.openOrders = function (c) {
			$scope.selected = c;
			$scope.ordersLoading = true;

			$timeout(function () {
				bsOrders.show();
			});

			if (c.ordersLoaded) {
				$scope.ordersLoading = false;
				return;
			}

			authService
				.getOrdersByUser(c.id)
				.then(function (res) {
					c.orderHistory = res.data.map(function (o) {
						return {
							id: o.id,
							orderDate: new Date(
								o.created_at,
							).toLocaleDateString("en-US", {
								month: "short",
								day: "numeric",
								year: "numeric",
							}),
							total: parseFloat(o.total_price).toFixed(2),
							status: o.status,
							medicines: (o.order_items || []).map(
								function (item) {
									return {
										name: item.medicine
											? item.medicine.name
											: "Unknown",
										quantity: item.quantity,
									};
								},
							),
						};
					});
					c.ordersLoaded = true;
				})
				.catch(function (err) {
					toastrService.error(
						"Failed to load orders. " +
							(err.data && err.data.message
								? err.data.message
								: ""),
					);
				})
				.finally(function () {
					$scope.ordersLoading = false;
				});
		};

		$scope.confirmToggle = function (c, a) {
			$scope.selected = c;
			$scope.toggleAction = a;
			$timeout(function () {
				bsConfirm.show();
			});
		};

		$scope.executeToggle = function () {
			var newStatus =
				$scope.toggleAction === "deactivate"
					? "Deactivated"
					: "Activated";

			authService
				.setUserStatus($scope.selected.id, newStatus)
				.then(function () {
					$scope.selected.status = newStatus;
					$scope.selected.is_deleted = newStatus === "Deactivated";
					bsConfirm.hide();
					if ($scope.toggleAction === "deactivate") {
						toastrService.warning(
							$scope.selected.name + " has been deactivated.",
						);
					} else {
						toastrService.success(
							$scope.selected.name + " has been activated.",
						);
					}
				})
				.catch(function (err) {
					bsConfirm.hide();
					toastrService.error(
						"Action failed: " +
							(err.data && err.data.message
								? err.data.message
								: "Unknown error."),
					);
				});
		};
	},
);
