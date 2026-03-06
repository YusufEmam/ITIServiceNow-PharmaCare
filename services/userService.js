app.service("userService", function ($rootScope) {
	this.activeUser = JSON.parse(localStorage.getItem("activeUser"));

	this.setUser = function (user) {
		localStorage.setItem("activeUser", JSON.stringify(user));
		$rootScope.activeUser = user;
	};

	this.logout = function () {
		localStorage.removeItem("activeUser");
		$rootScope.activeUser = null;
	};
});
