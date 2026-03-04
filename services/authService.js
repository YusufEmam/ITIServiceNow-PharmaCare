app.service("authService", function ($http, ENV) {
	this.getUsers = function () {
		return $http.get(ENV.API_URL + "users", { headers: ENV.HEADER });
	};

	this.register = function (registerCredentials) {
		return $http.post(ENV.API_URL + "users", registerCredentials, {
			headers: ENV.HEADER,
		});
	};
});
