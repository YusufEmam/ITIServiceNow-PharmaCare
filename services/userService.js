app.service("userService", function ($rootScope) {
	$rootScope.activeUser = JSON.parse(localStorage.getItem("activeUser"));

	this.activeUser = $rootScope.activeUser;

	this.setUser = function (user) {
		localStorage.setItem("activeUser", JSON.stringify(user));
		$rootScope.activeUser = user;
		this.activeUser = user;
	};

	this.logout = function () {
		localStorage.removeItem("activeUser");
		$rootScope.activeUser = null;
		this.activeUser = null;
	};
});
