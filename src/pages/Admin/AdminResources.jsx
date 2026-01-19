import React, { useState } from "react";
import {
  useGetAllResources,
  useCreateResource,
  useDeleteResource,
  useUpdateResource,
} from "../../hooks/mutations/useResource";

import ConfirmationModal from "../../components/modal/ConfirmationModal";
import { Pencil, Trash2, Plus } from "lucide-react";
import toast from "react-hot-toast";

const AdminResources = () => {
  const { data = [], isLoading, isError } = useGetAllResources();
  const createResource = useCreateResource();
  const updateResource = useUpdateResource();
  const deleteResource = useDeleteResource();

  const [isPopupOpen, setIsPopupOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [editId, setEditId] = useState(null);

  const [resourceForm, setResourceForm] = useState({
    name: "",
    description: "",
    url: "",
  });

  const [deleteId, setDeleteId] = useState(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

  const extractVideoId = (url) => {
    try {
      if (url.includes("youtu.be/")) return url.split("youtu.be/")[1];
      if (url.includes("watch?v=")) return url.split("watch?v=")[1];
      return null;
    } catch {
      return null;
    }
  };

  const handleAddResource = () => {
    if (!resourceForm.name || !resourceForm.url) {
      toast.error("Resource Name and URL are required.");
      return;
    }

    createResource.mutate(resourceForm, {
      onSuccess: () => {
        closePopup();
        toast.success("Resource created successfully");
      },
      onError: (error) => {
        toast.error(error.message || "Failed to create resource");
      },
    });
  };

  const handleUpdateResource = () => {
    if (!resourceForm.name || !resourceForm.url) {
      toast.error("Resource Name and URL are required.");
      return;
    }

    if (!editId) {
      toast.error("Resource ID is required for update");
      return;
    }

    const updatePayload = {
      id: editId,
      body: resourceForm,
    };

    updateResource.mutate(updatePayload, {
      onSuccess: () => {
        closePopup();
        toast.success("Resource updated successfully");
      },
      onError: (error) => {
        toast.error(error.message || "Failed to update resource");
      },
    });
  };

  const openEditPopup = (item, e) => {
    e.stopPropagation();
    setIsEditMode(true);
    setEditId(item._id);
    setResourceForm({
      name: item.name,
      description: item.description || "",
      url: item.url,
    });
    setIsPopupOpen(true);
  };

  const confirmDelete = (id, e) => {
    e.stopPropagation();
    setDeleteId(id);
    setIsDeleteModalOpen(true);
  };

  const handleDeleteConfirmed = () => {
    if (!deleteId) return;

    deleteResource.mutate(deleteId, {
      onSuccess: () => {
        setIsDeleteModalOpen(false);
        setDeleteId(null);
        toast.success("Resource deleted successfully");
      },
      onError: (error) => {
        toast.error(error.message || "Failed to delete resource");
      },
    });
  };

  const closePopup = () => {
    setIsPopupOpen(false);
    setIsEditMode(false);
    setEditId(null);
    setResourceForm({ name: "", description: "", url: "" });
  };

  const openResource = (url) => {
    if (url) window.open(url, "_blank");
  };

  if (isLoading) return <p>Loading resources...</p>;
  if (isError) return <p>Failed to load resources.</p>;

  return (
    <div className="space-y-6">
      {/* HEADER */}
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-800">Resources</h1>

        <button
          onClick={() => setIsPopupOpen(true)}
          className="bg-gradient-to-r from-pink-600 to-purple-600 text-white px-4 py-2 rounded-lg shadow flex items-center gap-2 hover:opacity-90 transition-opacity"
        >
          <Plus size={18} /> Add Resource
        </button>
      </div>

      {/* GRID */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {data?.data?.map((item) => {
          const videoId = extractVideoId(item.url);
          const thumbnail = videoId
            ? `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`
            : "https://via.placeholder.com/400x250?text=No+Thumbnail";

          return (
            <div
              key={item._id}
              className="relative bg-white shadow rounded-xl overflow-hidden border cursor-pointer hover:scale-105 transition-transform duration-200"
              onClick={() => openResource(item.url)}
            >
              <div className="h-40 overflow-hidden">
                <img
                  src={thumbnail}
                  alt={item.name}
                  className="h-full w-full object-cover"
                  onError={(e) => {
                    e.target.src =
                      "https://via.placeholder.com/400x250?text=No+Thumbnail";
                  }}
                />
              </div>

              <div className="p-4">
                <h2 className="text-lg font-semibold">{item.name}</h2>
                <p className="text-gray-600 text-sm mt-1">{item.description}</p>
              </div>

              {/* Action Buttons */}
              <div className="absolute top-2 right-2 flex gap-2">
                <button
                  className="p-2 bg-blue-600 text-white rounded-full hover:bg-blue-700 transition-colors"
                  onClick={(e) => openEditPopup(item, e)}
                >
                  <Pencil size={16} />
                </button>

                <button
                  className="p-2 bg-red-600 text-white rounded-full hover:bg-red-700 transition-colors"
                  onClick={(e) => confirmDelete(item._id, e)}
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* ADD / EDIT FORM */}
      {isPopupOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur flex items-center justify-center z-50">
          <div className="bg-white w-[90%] max-w-lg p-6 rounded-xl shadow-xl">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold">
                {isEditMode ? "Edit Resource" : "Add Resource"}
              </h2>

              <button className="text-red-500 text-xl" onClick={closePopup}>
                ×
              </button>
            </div>

            <div className="space-y-4">
              <input
                type="text"
                placeholder="Resource Name *"
                value={resourceForm.name}
                onChange={(e) =>
                  setResourceForm({ ...resourceForm, name: e.target.value })
                }
                className="w-full border px-3 py-2 rounded focus:outline-none border-gray-300 focus:ring-2 focus:ring-pink-600"
              />

              <textarea
                placeholder="Description"
                value={resourceForm.description}
                onChange={(e) =>
                  setResourceForm({
                    ...resourceForm,
                    description: e.target.value,
                  })
                }
                className="w-full border px-3 py-2 rounded focus:outline-none border-gray-300 focus:ring-2 focus:ring-pink-500"
                rows={3}
              />

              <input
                type="text"
                placeholder="Video URL *"
                value={resourceForm.url}
                onChange={(e) =>
                  setResourceForm({ ...resourceForm, url: e.target.value })
                }
                className="w-full border px-3 py-2 rounded focus:outline-none border-gray-300 focus:ring-2 focus:ring-pink-500"
              />

              <div className="flex gap-2">
                <button
                  onClick={closePopup}
                  className="w-1/2 border border-gray-300 text-gray-700 py-2 rounded-lg hover:bg-gray-200 transition"
                >
                  Cancel
                </button>
                <button
                  onClick={
                    isEditMode ? handleUpdateResource : handleAddResource
                  }
                  className="w-1/2 bg-gradient-to-r from-purple-500 to-pink-500 text-white py-2 rounded-lg shadow hover:opacity-90 transition"
                  disabled={
                    createResource.isLoading || updateResource.isLoading
                  }
                >
                  {isEditMode
                    ? updateResource.isLoading
                      ? "Updating..."
                      : "Update Resource"
                    : createResource.isLoading
                    ? "Creating..."
                    : "Add Resource"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION MODAL */}
      <ConfirmationModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={handleDeleteConfirmed}
        title="Delete Resource"
        message="Are you sure you want to delete this resource? This action cannot be undone."
        confirmText={deleteResource.isLoading ? "Deleting..." : "Delete"}
        cancelText="Cancel"
        type="danger"
        isConfirming={deleteResource.isLoading}
      />
    </div>
  );
};

export default AdminResources;
