app.controller(
	"ordersManagementController",
	function ($scope, userService, $timeout) {
		$scope.search = "";
		$scope.statusFilter = "";
		$scope.sort = "date";
		$scope.sortDir = false;
		$scope.currentPage = 1;
		$scope.perPage = 8;
		$scope.selectedOrder = null;
		$scope.toasts = [];

		var customers = [
			"Aisha Okonkwo",
			"Marcus Chen",
			"Priya Nair",
			"Lucas Ferreira",
			"Sofia Andersen",
			"Kwame Asante",
			"Yuki Tanaka",
			"Elena Popescu",
			"Diego Morales",
			"Amara Diallo",
			"Tom Blackwood",
			"Hana Yoshida",
		];
		var initials = [
			"AO",
			"MC",
			"PN",
			"LF",
			"SA",
			"KA",
			"YT",
			"EP",
			"DM",
			"AD",
			"TB",
			"HY",
		];
		var medPool = [
			"Amoxicillin 500mg",
			"Paracetamol 500mg",
			"Ibuprofen 400mg",
			"Metformin 850mg",
			"Atorvastatin 20mg",
			"Omeprazole 20mg",
			"Cetirizine 10mg",
			"Azithromycin 250mg",
			"Losartan 50mg",
			"Salbutamol Inhaler",
		];
		var statuses = [
			"Pending",
			"Pending",
			"Out for Delivery",
			"Pending",
			"Out for Delivery",
			"Delivered",
			"Cancelled",
			"Pending",
			"Out for Delivery",
			"Pending",
			"Pending",
			"Out for Delivery",
		];
		var dates = [
			"Jan 15",
			"Feb 3",
			"Mar 8",
			"Apr 2",
			"May 19",
			"Jun 11",
			"Jul 4",
			"Aug 22",
			"Sep 7",
			"Oct 1",
			"Nov 13",
			"Dec 5",
		];

		function randMeds() {
			return medPool
				.slice()
				.sort(function () {
					return 0.5 - Math.random();
				})
				.slice(0, Math.floor(Math.random() * 3) + 1);
		}

		$scope.orders = customers.map(function (c, i) {
			return {
				id: "ORD-" + (20000 + i * 7),
				customer: c,
				initials: initials[i],
				medicines: randMeds(),
				date: dates[i] + ", 2024",
				status: statuses[i],
			};
		});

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
							o.id.toLowerCase().includes(q) ||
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
			return ($scope.currentPage - 1) * $scope.perPage + 1;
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

		$scope.setStatus = function (o, s) {
			o.status = s;
			showToast(
				"Order #" + o.id + " marked as " + s + ".",
				"success",
				s === "Delivered" ? "✅" : "🚚",
			);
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
			$scope.selectedOrder.status = "Cancelled";
			bsCancel.hide();
			showToast(
				"Order #" + $scope.selectedOrder.id + " cancelled.",
				"danger",
				"❌",
			);
		};

		function showToast(msg, type, icon) {
			var t = { msg: msg, type: type, icon: icon };
			$scope.toasts.push(t);
			$timeout(function () {
				$scope.toasts.splice($scope.toasts.indexOf(t), 1);
			}, 3000);
		}
	},
);
