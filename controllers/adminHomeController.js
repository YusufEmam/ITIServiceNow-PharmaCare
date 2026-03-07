app.controller(
	"adminHomeController",
	function (
		$scope,
		$q,
		userService,
		authService,
		cartService,
		productService,
	) {
		$scope.name = userService.activeUser
			? userService.activeUser.name
			: "Admin";

		$scope.today = new Date().toLocaleDateString("en-US", {
			weekday: "long",
			month: "long",
			day: "numeric",
			year: "numeric",
		});

		$scope.stats = {
			customers: "0",
			pendingOrders: "0",
			outForDelivery: "0",
			medicines: "0",
		};

		$q.all([
			authService.getAllCustomers(),
			cartService.getAllOrders(),
			productService.getAllMedicines(),
		])
			.then(function (results) {
				var customers = results[0].data;
				var orders = results[1].data;
				var medicines = results[2].data;

				$scope.stats.customers = customers.length;
				$scope.stats.pendingOrders = orders.filter(function (o) {
					return o.status === "PENDING";
				}).length;
				$scope.stats.outForDelivery = orders.filter(function (o) {
					return o.status === "OUT FOR DELIVERY";
				}).length;
				$scope.stats.medicines = medicines.filter(function (m) {
					return !m.is_deleted;
				}).length;
			})
			.catch(function (err) {
				console.error("Failed to load dashboard stats", err);
			});
	},
);
