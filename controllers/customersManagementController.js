app.controller(
	"customersManagementController",
	function ($scope, userService, $timeout) {
		$scope.search = "";
		$scope.statusFilter = "";
		$scope.sort = "name";
		$scope.sortDir = true;
		$scope.currentPage = 1;
		$scope.perPage = 8;
		$scope.selected = null;
		$scope.toggleAction = "";
		$scope.toasts = [];

		var medicinePool = [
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

		function randomMedicines() {
			var shuffled = medicinePool.slice().sort(function () {
				return 0.5 - Math.random();
			});
			var count = Math.floor(Math.random() * 3) + 1;
			return shuffled.slice(0, count).map(function (name) {
				return {
					name: name,
					quantity: Math.floor(Math.random() * 3) + 1,
				};
			});
		}

		function makeOrderHistory(n) {
			var s = ["Delivered", "Pending", "Cancelled", "Out For Delivery"];
			var d = [
				"Jan 5, 2024",
				"Mar 12, 2024",
				"Apr 3, 2024",
				"Jun 18, 2024",
				"Aug 1, 2024",
				"Oct 9, 2024",
			];
			var r = [];
			for (var i = 0; i < Math.min(n, 6); i++) {
				r.push({
					id: "ORD-" + (Math.floor(Math.random() * 90000) + 10000),
					medicines: randomMedicines(),
					orderDate: d[i % d.length],
					total: (Math.random() * 400 + 20).toFixed(2),
					status: s[i % s.length],
				});
			}
			return r;
		}

		var raw = [
			{
				name: "Aisha Okonkwo",
				email: "aisha.o@mail.com",
				phone: "+1 (555) 201-3847",
				regDate: "Jan 12, 2023",
				status: "Active",
				orders: 14,
				account: "Verified",
				location: "Lagos, NG",
				spent: "2,847.00",
				lastActive: "2 hours ago",
			},
			{
				name: "Marcus Chen",
				email: "marcus.chen@webco.io",
				phone: "+1 (555) 384-9021",
				regDate: "Mar 5, 2023",
				status: "Active",
				orders: 8,
				account: "Verified",
				location: "San Jose, US",
				spent: "1,234.50",
				lastActive: "Yesterday",
			},
			{
				name: "Priya Nair",
				email: "priya.n@inbox.dev",
				phone: "+44 7911 123456",
				regDate: "Feb 18, 2023",
				status: "Inactive",
				orders: 3,
				account: "Unverified",
				location: "London, UK",
				spent: "340.00",
				lastActive: "3 weeks ago",
			},
			{
				name: "Lucas Ferreira",
				email: "lucas.f@geemail.br",
				phone: "+55 11 9 8765-4321",
				regDate: "Apr 1, 2023",
				status: "Active",
				orders: 21,
				account: "Verified",
				location: "São Paulo, BR",
				spent: "4,190.00",
				lastActive: "5 mins ago",
			},
			{
				name: "Sofia Andersen",
				email: "sofia.a@nord.dk",
				phone: "+45 2012 3456",
				regDate: "May 22, 2023",
				status: "Pending",
				orders: 1,
				account: "Unverified",
				location: "Copenhagen, DK",
				spent: "89.99",
				lastActive: "1 month ago",
			},
			{
				name: "Kwame Asante",
				email: "kwame.a@quicknet.gh",
				phone: "+233 50 123 4567",
				regDate: "Jun 7, 2023",
				status: "Active",
				orders: 6,
				account: "Verified",
				location: "Accra, GH",
				spent: "780.25",
				lastActive: "3 days ago",
			},
			{
				name: "Yuki Tanaka",
				email: "yuki.t@zamail.jp",
				phone: "+81 90-1234-5678",
				regDate: "Jul 14, 2023",
				status: "Active",
				orders: 33,
				account: "Verified",
				location: "Tokyo, JP",
				spent: "8,650.00",
				lastActive: "Just now",
			},
			{
				name: "Elena Popescu",
				email: "elena.p@rounet.ro",
				phone: "+40 721 234 567",
				regDate: "Aug 3, 2023",
				status: "Inactive",
				orders: 0,
				account: "Unverified",
				location: "Bucharest, RO",
				spent: "0.00",
				lastActive: "Never",
			},
			{
				name: "Diego Morales",
				email: "diego.m@latam.mx",
				phone: "+52 55 1234 5678",
				regDate: "Sep 19, 2023",
				status: "Active",
				orders: 11,
				account: "Verified",
				location: "Mexico City, MX",
				spent: "1,920.75",
				lastActive: "Yesterday",
			},
			{
				name: "Amara Diallo",
				email: "amara.d@afronet.sn",
				phone: "+221 77 123 45 67",
				regDate: "Oct 8, 2023",
				status: "Active",
				orders: 4,
				account: "Verified",
				location: "Dakar, SN",
				spent: "590.00",
				lastActive: "4 days ago",
			},
			{
				name: "Tom Blackwood",
				email: "tom.b@ukpost.co.uk",
				phone: "+44 7700 900123",
				regDate: "Nov 15, 2023",
				status: "Pending",
				orders: 2,
				account: "Unverified",
				location: "Manchester, UK",
				spent: "199.99",
				lastActive: "2 weeks ago",
			},
			{
				name: "Hana Yoshida",
				email: "hana.y@jpmail.jp",
				phone: "+81 80-9876-5432",
				regDate: "Dec 1, 2023",
				status: "Active",
				orders: 18,
				account: "Verified",
				location: "Osaka, JP",
				spent: "3,400.00",
				lastActive: "1 hour ago",
			},
		];

		$scope.customers = raw.map(function (c, i) {
			var p = c.name.split(" ");
			return angular.extend({}, c, {
				id: "C" + (1000 + i),
				initials: p[0][0] + p[1][0],
				orderHistory: makeOrderHistory(c.orders),
			});
		});

		$scope.countStatus = function (s) {
			return $scope.customers.filter(function (c) {
				return c.status === s;
			}).length;
		};
		$scope.totalOrders = function () {
			return $scope.customers.reduce(function (a, c) {
				return a + c.orders;
			}, 0);
		};

		$scope.filteredList = function () {
			var q = ($scope.search || "").toLowerCase();
			return $scope.customers
				.filter(function (c) {
					return (
						(!q ||
							c.name.toLowerCase().includes(q) ||
							c.email.toLowerCase().includes(q) ||
							c.phone.includes(q)) &&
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
		$scope.openOrders = function (c) {
			$scope.selected = c;
			$timeout(function () {
				bsOrders.show();
			});
		};
		$scope.confirmToggle = function (c, a) {
			$scope.selected = c;
			$scope.toggleAction = a;
			$timeout(function () {
				bsConfirm.show();
			});
		};

		$scope.detailFields = function () {
			if (!$scope.selected) return [];
			var s = $scope.selected;
			return [
				{ label: "Email", value: s.email },
				{ label: "Reg. Date", value: s.regDate },
				{ label: "Total Orders", value: s.orders },
				{ label: "Total Spent", value: "$" + s.spent },
				{ label: "Account", value: s.account },
				{ label: "Last Order", value: s.lastActive },
			];
		};

		$scope.executeToggle = function () {
			$scope.selected.status =
				$scope.toggleAction === "deactivate" ? "Inactive" : "Active";
			bsConfirm.hide();
			showToast(
				$scope.selected.name +
					" has been " +
					$scope.toggleAction +
					"d.",
				$scope.toggleAction === "deactivate" ? "danger" : "success",
				$scope.toggleAction === "deactivate" ? "🚫" : "✅",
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
