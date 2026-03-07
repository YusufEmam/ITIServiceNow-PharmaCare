app.service("authService", function ($http, ENV) {
	this.getUsers = function () {
		return $http.get(ENV.API_URL + "users", { headers: ENV.HEADER });
	};

	this.register = function (registerCredentials) {
		return $http.post(ENV.API_URL + "users", registerCredentials, {
			headers: ENV.HEADER,
		});
	};

	this.getAllCustomers = function () {
		return $http.get(
			ENV.API_URL +
				"users?role=eq.CUSTOMER&select=id,name,email,role,is_deleted,created_at,orders(id)",
			{ headers: ENV.HEADER },
		);
	};

	this.getOrdersByUser = function (userId) {
		return $http.get(
			ENV.API_URL +
				"orders?user_id=eq." +
				userId +
				"&select=id,total_price,status,created_at,order_items(id,quantity,unit_price,subtotal,medicine:medicines(id,name))" +
				"&order=created_at.desc",
			{ headers: ENV.HEADER },
		);
	};

	this.setUserStatus = function (userId, status) {
		return $http.patch(
			ENV.API_URL + "users?id=eq." + userId,
			{ is_deleted: status === "Deactivated" },
			{
				headers: ENV.HEADER,
			},
		);
	};
});
