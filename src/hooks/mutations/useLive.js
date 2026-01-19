// api/carts.js
import { useApiMutation, useApiQuery } from "../../api/actions";
import API_URLS from "../../api/urls";
import { toast } from "react-hot-toast";
import { useQueryClient } from "@tanstack/react-query";

// GET ALL Address - PROTECTED
// export const useGetAllCourses = () => useApiQuery(
//     ["live"],
//     API_URLS.GET_ALL_COURSES,
//     {},
//     true
// );

// ADD Address - PROTECTED
export const useJoinRoom = (onDone) => {
    const queryClient = useQueryClient();

    return useApiMutation(
        API_URLS.LIVE_KIT_TOKEN,
        "post",
        {
            onSuccess: (data) => {
                //toast.success(data.message || "Course created successfully");
                queryClient.invalidateQueries({ queryKey: ["live"] });
                // onDone?.();
            },
            onError: (err) => toast.error(err.message || "Something went wrong"),
        },
        true
    );
};

// UPDATE address  - PROTECTED
// export const useUpdateAddress = (id, onDone) => {
//     const queryClient = useQueryClient();

//     return useApiMutation(
//         API_URLS.updateAddress(id), // function that takes id
//         "put",
//         {
//             onSuccess: (data) => {
//                 toast.success(data.message || "Address updated successfully");
//                 queryClient.invalidateQueries({ queryKey: ["addresses"] });
//                 onDone();
//             },
//             onError: (err) => toast.error(err.message || "Something went wrong"),
//         },
//         true
//     );
// };

// // REMOVE address - PROTECTED
// export const useDeleteAddress = (id, onDone) => {
//     const queryClient = useQueryClient();

//     return useApiMutation(
//         API_URLS.deleteAddress(id), // function that takes id
//         "delete",
//         {
//             onSuccess: (data) => {
//                 toast.success(data.message || "Address deleted successfully");
//                 queryClient.invalidateQueries({ queryKey: ["addresses"] });
//                 // onDone?.();
//             },
//             onError: (err) => toast.error(err.message || "Something went wrong"),
//         },
//         true
//     );
// };
// // set default address - PROTECTED
// export const useSetDefaultAddress = (id, onDone) => {
//     const queryClient = useQueryClient();

//     return useApiMutation(
//         API_URLS.setDefaultAddress(id), // function that takes id
//         "patch",
//         {
//             onSuccess: (data) => {
//                 toast.success(data.message || "Default address set successfully");
//                 queryClient.invalidateQueries({ queryKey: ["addresses"] });
//                 // onDone?.();
//             },
//             onError: (err) => toast.error(err.message || "Something went wrong"),
//         },
//         true
//     );
// };