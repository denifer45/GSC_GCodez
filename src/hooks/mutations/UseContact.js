import { useQueryClient } from "@tanstack/react-query";
import { useApiMutation,useApiQuery } from "../../api/actions";
import API_URLS from "../../api/urls";
import { toast } from "react-hot-toast";

// SUBMIT Contact Form

export const UseSummitContactForm = () => {
  const queryClient = useQueryClient();
  return useApiMutation(
    API_URLS.SUBMIT_CONTACT_FORM,
    "post",
    {
      onSuccess: (data) => {
        toast.success(data.message || "Message sent successfully!");
        queryClient.invalidateQueries({ queryKey: ["contact"] });
      },
      onError: (err) => {
        toast.error(err.message || "Failed to send message. Please try again.");
      },
    },
    true
  );
};

  
// hooks/mutations/UseContact.js
export const UseUpdateContactStatus = (id, onDone) => {
  const queryClient = useQueryClient();
  return useApiMutation(
     API_URLS.UPDATE_CONTACT_STATUS(id), // Fixed: pass id to function
    "put",
    {
      onSuccess: (data) => {
        toast.success(data.message || "Status updated successfully!"); // Fixed message
        queryClient.invalidateQueries({ queryKey: ["contact"] });
        onDone?.();
      },
      onError: (err) => {
        toast.error(err.message || "Failed to update status. Please try again.");
      },
    },
    true
  );
};

export const UseDeleteContactMessage = (id) => {
  const queryClient = useQueryClient();
  return useApiMutation(
    API_URLS.DELETE_CONTACT_MESSAGE(id), // Fixed: pass id to function
    "delete",
    {
      onSuccess: (data) => {
        toast.success(data.message || "Message deleted successfully!");
        queryClient.invalidateQueries({ queryKey: ["contact"] });
      },
      onError: (err) => {
        toast.error(
          err.message || "Failed to delete message. Please try again."
        );
      },
    },
    true
  );
};

export const UseGetAllContactMessages = () => 
  useApiQuery(
    ["contact"],
    API_URLS.GET_ALL_CONTACT_MESSAGES,
    {}, true
  );        
