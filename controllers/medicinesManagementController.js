app.controller(
	"medicinesManagementController",
	function ($scope, $timeout, productService, toastrService) {
		$scope.search = "";
		$scope.catFilter = "";
		$scope.deletedFilter = "";
		$scope.categories = [];
		$scope.medicines = [];
		$scope.selectedMed = null;
		$scope.editMode = false;
		$scope.form = {};
		$scope.formError = "";
		$scope.loading = true;
		$scope.error = null;
		$scope.currentPage = 1;
		$scope.perPage = 9;

		function loadMedicines() {
			$scope.loading = true;
			$scope.error = null;

			productService
				.getAll()
				.then(function (response) {
					$scope.medicines = response.data.map(function (m) {
						return angular.extend({}, m, {
							category_name: m.categories
								? m.categories.name
								: "—",
						});
					});

					// console.log($scope.medicines);
				})
				.catch(function (err) {
					$scope.error =
						"Failed to load medicines. " +
						(err.data && err.data.message ? err.data.message : "");

					toastrService.error(
						"Failed to load medicines." +
							(err.data && err.data.message
								? err.data.message
								: ""),
					);
				})
				.finally(function () {
					$scope.loading = false;
				});
		}

		function loadCategories() {
			productService
				.getCategories()
				.then(function (response) {
					$scope.categories = response.data;
				})
				.catch(function (err) {
					console.error("Failed to load categories", err);
				});
		}

		loadMedicines();
		loadCategories();

		$scope.filteredMeds = function () {
			var q = ($scope.search || "").toLowerCase();
			return $scope.medicines.filter(function (m) {
				var matchSearch =
					!q ||
					m.name.toLowerCase().includes(q) ||
					m.category_name.toLowerCase().includes(q);

				var matchCat =
					!$scope.catFilter ||
					(m.categories &&
						String(m.categories.id) === String($scope.catFilter));

				var matchDeleted =
					!$scope.deletedFilter ||
					($scope.deletedFilter === "deleted" && m.is_deleted) ||
					($scope.deletedFilter === "active" && !m.is_deleted);

				return matchSearch && matchCat && matchDeleted;
			});
		};

		$scope.totalPages = function () {
			return (
				Math.ceil($scope.filteredMeds().length / $scope.perPage) || 1
			);
		};

		$scope.pages = function () {
			var r = [];
			for (var i = 1; i <= $scope.totalPages(); i++) r.push(i);
			return r;
		};

		$scope.pagedList = function () {
			var start = ($scope.currentPage - 1) * $scope.perPage;
			return $scope.filteredMeds().slice(start, start + $scope.perPage);
		};

		$scope.pageStart = function () {
			return $scope.filteredMeds().length === 0
				? 0
				: ($scope.currentPage - 1) * $scope.perPage + 1;
		};

		$scope.pageEnd = function () {
			return Math.min(
				$scope.currentPage * $scope.perPage,
				$scope.filteredMeds().length,
			);
		};

		$scope.prevPage = function () {
			if ($scope.currentPage > 1) $scope.currentPage--;
		};

		$scope.nextPage = function () {
			if ($scope.currentPage < $scope.totalPages()) $scope.currentPage++;
		};

		$scope.goPage = function (p) {
			$scope.currentPage = p;
		};

		$scope.$watch("search", function () {
			$scope.currentPage = 1;
		});

		$scope.$watch("catFilter", function () {
			$scope.currentPage = 1;
		});

		$scope.$watch("deletedFilter", function () {
			$scope.currentPage = 1;
		});

		var bsForm, bsToggle;
		angular.element(document).ready(function () {
			bsForm = new bootstrap.Modal(
				document.getElementById("medFormModal"),
			);
			bsToggle = new bootstrap.Modal(
				document.getElementById("medToggleModal"),
			);
		});

		$scope.openForm = function (m) {
			$scope.formError = "";
			if (m) {
				$scope.editMode = true;
				$scope.selectedMed = m;
				$scope.form = {
					name: m.name,
					category_id: String(m.category_id),
					description: m.description,
					price: m.price,
					stock: m.stock,
					img_url: m.img_url || "",
					tag: m.tag || "",
					is_deleted: m.is_deleted,
				};
			} else {
				$scope.editMode = false;
				$scope.selectedMed = null;
				$scope.form = {
					name: "",
					category_id: "",
					description: "",
					price: null,
					stock: null,
					img_url: "",
					tag: "",
					is_deleted: false,
				};
			}
			$timeout(function () {
				bsForm.show();
			});
		};

		$scope.saveForm = function () {
			if (
				!$scope.form.name ||
				!$scope.form.category_id ||
				!$scope.form.price ||
				!$scope.form.stock
			) {
				$scope.formError =
					"Name, category, price and stock are required.";
				return;
			}

			var payload = {
				name: $scope.form.name,
				category_id: $scope.form.category_id,
				description: $scope.form.description,
				price: $scope.form.price,
				stock: $scope.form.stock,
				img_url: $scope.form.img_url,
				tag: $scope.form.tag,
				is_deleted: $scope.form.is_deleted || false,
			};

			if ($scope.editMode) {
				productService
					.update($scope.selectedMed.id, payload)
					.then(function () {
						bsForm.hide();
						loadMedicines();
						toastrService.success(
							payload.name + " updated successfully.",
							"Success",
						);
					})
					.catch(function (err) {
						$scope.formError =
							"Update failed: " +
							(err.data && err.data.message
								? err.data.message
								: "Unknown error.");

						toastrService.error(
							"Update failed: " +
								(err.data && err.data.message
									? err.data.message
									: "Unknown error."),
						);
					});
			} else {
				productService
					.create(payload)
					.then(function () {
						bsForm.hide();
						loadMedicines();
						toastrService.success(
							payload.name + " added to catalogue.",
						);
					})
					.catch(function (err) {
						$scope.formError =
							"Create failed: " +
							(err.data && err.data.message
								? err.data.message
								: "Unknown error.");

						toastrService.error(
							"Create failed: " +
								(err.data && err.data.message
									? err.data.message
									: "Unknown error."),
						);
					});
			}
		};

		$scope.confirmToggleDelete = function (m) {
			$scope.selectedMed = m;
			$timeout(function () {
				bsToggle.show();
			});
		};

		$scope.executeToggleDelete = function () {
			var newState = !$scope.selectedMed.is_deleted;

			productService
				.toggleDeleted($scope.selectedMed.id, newState)
				.then(function () {
					$scope.selectedMed.is_deleted = newState;
					var action = newState ? "deleted" : "restored";
					bsToggle.hide();
					toastrService.success(
						$scope.selectedMed.name + " has been " + action + ".",
					);
				})
				.catch(function (err) {
					bsToggle.hide();
					$scope.error =
						"Action failed: " +
						(err.data && err.data.message
							? err.data.message
							: "Unknown error.");

					toastrService.error(
						"Action failed: " +
							(err.data && err.data.message
								? err.data.message
								: "Unknown error."),
					);
				});
		};
	},
);
