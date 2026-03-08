app.controller(
	"navbarController",
	function ($scope, $location, $rootScope, userService, cartService) {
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
		$scope.cartCount = 0;

		function loadCartCount(user) {
			if (!user) {
				$scope.cartCount = 0;
				return;
			}
			cartService.getCartItems(user.id).then(function (res) {
				$scope.cartCount = res.data.reduce(function (s, i) {
					return s + i.quantity;
				}, 0);
			});
		}

		$scope.$watch(
			function () {
				return $rootScope.activeUser;
			},
			function (newVal) {
				$scope.activeUser = newVal;
				loadCartCount(newVal);
			},
		);

		$scope.$on("$routeChangeSuccess", function () {
			loadCartCount($scope.activeUser);
		});
	},
);
