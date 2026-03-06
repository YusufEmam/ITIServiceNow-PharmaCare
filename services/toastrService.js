app.service("toastrService", function () {
	toastr.options = {
		closeButton: true,
		positionClass: "toast-top-right",
		timeOut: "1000",
	};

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
