app.controller("navbarController", function ($scope, $location, userService) {
	$scope.menuOpen = false;
	$scope.isActive = function (path) {
		return $location.path() === path;
	};
	$scope.toggleMenu = function () {
		$scope.menuOpen = !$scope.menuOpen;
	};
	$scope.closeMenu = function () {
		$scope.menuOpen = false;
	};

	$scope.logout = function () {
		userService.logout();
		$scope.menuOpen = false;
	};

	$scope.activeUser = userService.activeUser;

	$scope.logout = function () {
		userService.logout();
		$scope.activeUser = null;
	};
});
