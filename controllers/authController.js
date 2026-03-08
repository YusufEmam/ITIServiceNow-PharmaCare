app.controller(
	"authController",
	function ($scope, toastrService, authService, userService, $location) {
		$scope.view = "login";
		$scope.showLoginPassword = false;
		$scope.showRegisterPassword = false;

		$scope.loginData = { email: "", password: "" };
		$scope.regData = {
			name: "",
			email: "",
			password: "",
			confirmPassword: "",
		};

		$scope.setView = function (viewName) {
			$scope.view = viewName;
		};

		$scope.isDuplicateEmail = function (email) {
			return authService.getUsers().then(function (response) {
				let users = response.data;
				return users.some(
					(u) => u.email.toLowerCase() == email.toLowerCase(),
				);
			});
		};

		$scope.handleLogin = function () {
			authService
				.getUsers()
				.then(function (response) {
					let users = response.data;
					let user = users.find(
						(u) =>
							u.email.toLowerCase() ==
								$scope.loginData.email.toLowerCase() &&
							u.is_deleted == false,
					);

					if (!user) {
						toastrService.error("Invalid email/password!");
						return;
					}

					let bcryptLib = dcodeIO.bcrypt;
					let passwordMatch = bcryptLib.compareSync(
						$scope.loginData.password,
						user.password_hash,
					);

					if (!passwordMatch) {
						toastrService.error("Invalid email/password!");
						return;
					}

					toastrService.success("Login successful!");
					$scope.loginData.email = "";
					$scope.loginData.password = "";

					let activeUser = {
						id: user.id,
						name: user.name,
						role: user.role,
					};

					userService.setUser(activeUser);

					if (user.role == "ADMIN") {
						$location.path("/admin/");
					} else {
						$location.path("/");
					}
				})
				.catch(function () {
					toastrService.error("Login failed, please try again!");
				});
		};

		$scope.handleRegister = function () {
			let bcryptLib = dcodeIO.bcrypt;
			let salt = bcryptLib.genSaltSync(10);
			let hashedPassword = bcryptLib.hashSync(
				$scope.regData.password,
				salt,
			);

			let registerCredentials = {
				name: $scope.regData.name,
				email: $scope.regData.email,
				password_hash: hashedPassword,
				role: "CUSTOMER",
			};

			$scope
				.isDuplicateEmail(registerCredentials.email)
				.then(function (duplicate) {
					if (duplicate) {
						toastrService.error(
							"Email already exists, please use a different email!",
						);
						return;
					}

					authService
						.register(registerCredentials)
						.then(function () {
							toastrService.success("Registration successful!");
							$scope.regData.name = "";
							$scope.regData.email = "";
							$scope.regData.password = "";
							$scope.regData.confirmPassword = "";
						})
						.catch(function () {
							toastrService.error("Registration failed!");
						});
				});
		};
	},
);
