app.controller(
	"navbarController",
	function ($scope, $location, $rootScope, userService) {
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

		$scope.$watch(
			function () {
				return $rootScope.activeUser;
			},
			function (newVal) {
				$scope.activeUser = newVal;
			},
		);
	},
);
