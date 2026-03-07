app.service("productService", function ($http, ENV) {
	this.getCategories = function () {
		return $http.get(ENV.API_URL + "categories", {
			headers: ENV.HEADER,
		});
	};

	this.getAll = function () {
		return $http.get(
			ENV.API_URL +
				"medicines?select=*,categories(id,name)&order=created_at.desc",
			{ headers: ENV.HEADER },
		);
	};

	this.getAllMedicines = function () {
		return $http.get(ENV.API_URL + "medicines", {
			headers: ENV.HEADER,
		});
	};

	this.getBestsellers = function () {
		return $http.get(ENV.API_URL + "medicines?tag=eq.bestseller", {
			headers: ENV.HEADER,
		});
	};

	this.getFlashSales = function () {
		return $http.get(ENV.API_URL + "medicines?tag=eq.flash", {
			headers: ENV.HEADER,
		});
	};

	this.getMedicinesByCategory = function (categoryId) {
		return $http.get(
			ENV.API_URL + "medicines?category_id=eq." + categoryId,
			{
				headers: ENV.HEADER,
			},
		);
	};

	this.getById = function (id) {
		return $http.get(
			ENV.API_URL + "medicines?select=*,categories(id,name)&id=eq." + id,
			{ headers: ENV.HEADER },
		);
	};

	this.getMedicineById = function (medicineId) {
		return $http.get(ENV.API_URL + "medicines?id=eq." + medicineId, {
			headers: ENV.HEADER,
		});
	};

	this.searchMedicines = function (searchTerm) {
		return $http.get(
			ENV.API_URL + "medicines?name=ilike.%" + searchTerm + "%",
			{
				headers: ENV.HEADER,
			},
		);
	};

	this.getMedicinesPaginated = function (page, limit) {
		page = page || 1;
		limit = limit || 12;
		var offset = (page - 1) * limit;
		return $http.get(
			ENV.API_URL +
				"medicines?order=id.desc&limit=" +
				limit +
				"&offset=" +
				offset,
			{
				headers: ENV.HEADER,
			},
		);
	};

	this.create = function (payload) {
		return $http.post(ENV.API_URL + "medicines", payload, {
			headers: ENV.HEADER,
		});
	};

	this.update = function (id, payload) {
		return $http.patch(ENV.API_URL + "medicines?id=eq." + id, payload, {
			headers: ENV.HEADER,
		});
	};

	this.toggleDeleted = function (id, isDeleted) {
		return $http.patch(
			ENV.API_URL + "medicines?id=eq." + id,
			{ is_deleted: isDeleted },
			{
				headers: ENV.HEADER,
			},
		);
	};
});
