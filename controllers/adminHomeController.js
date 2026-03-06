app.controller("adminHomeController", function ($scope, userService) {
	$scope.name = userService.activeUser.name;

	$scope.today = new Date().toLocaleDateString("en-US", {
		weekday: "long",
		month: "long",
		day: "numeric",
		year: "numeric",
	});

	$scope.stats = {
		customers: 12,
		activeCustomers: 8,
		pendingOrders: 4,
		outForDelivery: 3,
		medicines: 10,
	};
});
