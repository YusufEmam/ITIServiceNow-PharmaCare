app.service("categoriesService", function ($http, ENV) {
    this.getCategories = function () {
        return $http.get(ENV.API_URL + "categories", { headers: ENV.HEADER });
    };
    this.getCategoryById = function (categoryId) {
        return $http.get(ENV.API_URL + "categories?id=eq." + categoryId, { headers: ENV.HEADER });
    };
});