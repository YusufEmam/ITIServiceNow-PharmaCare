// Medicines Service - Fetch products from Supabase database
app.service("productService", function ($http, ENV) {
    

    this.getAllMedicines = function () {
        return $http.get(ENV.API_URL + "medicines", { 
            headers: ENV.HEADER 
        });
    };

    this.getBestsellers = function () {
        return $http.get(ENV.API_URL + "medicines?tag=eq.bestseller", { 
            headers: ENV.HEADER,
            params: {
                select: '*'
            }
        });
    };

    this.getFlashSales = function () {
        return $http.get(ENV.API_URL + "medicines?tag=eq.flash", { 
            headers: ENV.HEADER,
            params: {
                select: '*'
            }
        });
    };

    this.getMedicinesByCategory = function (categoryId) {
        return $http.get(ENV.API_URL + "medicines?category_id=eq." + categoryId, { 
            headers: ENV.HEADER 
        });
    };


    this.getMedicineById = function (medicineId) {
        return $http.get(ENV.API_URL + "medicines?id=eq." + medicineId, { 
            headers: ENV.HEADER 
        });
    };


    this.searchMedicines = function (searchTerm) {
        return $http.get(ENV.API_URL + "medicines?name=ilike.%" + searchTerm + "%", { 
            headers: ENV.HEADER 
        });
    };


    this.getMedicinesPaginated = function (page = 1, limit = 12) {
        var offset = (page - 1) * limit;
        return $http.get(ENV.API_URL + "medicines?order=id.desc&limit=" + limit + "&offset=" + offset, { 
            headers: ENV.HEADER 
        });
    };
});