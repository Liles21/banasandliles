import Swal from "sweetalert2";

export const confirmDelete = async (title = "Are you sure?", text = "This action cannot be undone!") => {
  const result = await Swal.fire({
    title,
    text,
    icon: "warning",
    showCancelButton: true,
    confirmButtonText: "Yes, delete it!",
    cancelButtonText: "Cancel",
  });
  return result.isConfirmed;
};

export const successAlert = (msg = "Success!") =>
  Swal.fire({ icon: "success", title: msg, timer: 1500, showConfirmButton: false });

export const errorAlert = (msg = "Something went wrong!") =>
  Swal.fire({ icon: "error", title: "Error", text: msg });
