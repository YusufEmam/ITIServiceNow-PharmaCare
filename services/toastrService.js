app.service("toastrService", function () {
	return {
		success: function (message) {
			toastr.success(message);
		},
		error: function (message) {
			toastr.error(message);
		},
		info: function (message) {
			toastr.info(message);
		},
		warning: function (message) {
			toastr.warning(message);
		},
	};
});
