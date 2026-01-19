// src/components/forms/CourseForm.jsx
import { useState } from "react";
import { useCreateCourse } from "../../hooks/mutations/useCourse";
import axios from "axios";
import { MediaServiceURL } from "../../config";

const CourseForm = ({ onCancel }) => {
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    category: "Frontend",
    level: "Beginner",
    isPaid: false,
    price: "",
  });

  const [thumbnail, setThumbnail] = useState(null);
  const [thumbnailPreview, setThumbnailPreview] = useState("");
  const [resources, setResources] = useState([]);
  const [errors, setErrors] = useState({});
  const [uploading, setUploading] = useState(false);

  const { mutate: createCourse, isPending } = useCreateCourse(() => onCancel());

  const handleChange = (e) => {
    const { name, value } = e.target;

    if (name === "isPaid") {
      const isPaidValue = value === "paid";
      setFormData(prev => ({
        ...prev,
        isPaid: isPaidValue,
        price: isPaidValue ? prev.price : ""
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }

    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ""
      }));
    }
  };

  const handleThumbnailChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const validTypes = ["image/jpeg", "image/jpg", "image/png", "image/webp"];
      if (!validTypes.includes(file.type)) {
        setErrors(prev => ({
          ...prev,
          thumbnail: "Please upload a valid image (JPEG, PNG, or WebP)"
        }));
        return;
      }

      if (file.size > 5 * 1024 * 1024) {
        setErrors(prev => ({
          ...prev,
          thumbnail: "Image size should not exceed 5MB"
        }));
        return;
      }

      setThumbnail(file);
      setThumbnailPreview(URL.createObjectURL(file));

      if (errors.thumbnail) {
        setErrors(prev => ({
          ...prev,
          thumbnail: ""
        }));
      }
    }
  };

  const removeThumbnail = () => {
    setThumbnail(null);
    setThumbnailPreview("");
    const fileInput = document.getElementById("thumbnail-input");
    if (fileInput) fileInput.value = "";
  };

  // Resource Management
  const addResource = () => {
    setResources([...resources, { title: "", description: "", file: null, fileName: "" }]);
  };

  const removeResource = (index) => {
    setResources(resources.filter((_, i) => i !== index));
  };

  const handleResourceChange = (index, field, value) => {
    const updatedResources = [...resources];
    updatedResources[index][field] = value;
    setResources(updatedResources);
  };

  const handleResourceFileChange = (index, e) => {
    const file = e.target.files[0];
    if (file) {
      // Validate file type - PDFs only
      if (file.type !== "application/pdf") {
        setErrors(prev => ({
          ...prev,
          [`resource_${index}`]: "Please upload a PDF file"
        }));
        return;
      }

      // Validate file size (max 10MB for PDFs)
      if (file.size > 10 * 1024 * 1024) {
        setErrors(prev => ({
          ...prev,
          [`resource_${index}`]: "PDF size should not exceed 10MB"
        }));
        return;
      }

      const updatedResources = [...resources];
      updatedResources[index].file = file;
      updatedResources[index].fileName = file.name;
      setResources(updatedResources);

      // Clear error
      if (errors[`resource_${index}`]) {
        setErrors(prev => ({
          ...prev,
          [`resource_${index}`]: ""
        }));
      }
    }
  };

  const uploadThumbnailToMediaService = async () => {
    if (!thumbnail) return null;

    const uploadFormData = new FormData();
    uploadFormData.append("file", thumbnail);
    uploadFormData.append("appName", "Training");
    uploadFormData.append("category", "thumbnail");

    try {
      const response = await axios.post(
        `${MediaServiceURL}/upload`,
        uploadFormData,
        { headers: { "Content-Type": "multipart/form-data" } }
      );

      if (response.data.success) {
        return response.data.data.s3Key;
      } else {
        throw new Error("Invalid response structure from media service");
      }
    } catch (error) {
      console.error("Error uploading thumbnail:", error);
      throw new Error(
        `Failed to upload thumbnail: ${error.response?.data?.message || error.message}`
      );
    }
  };

  const uploadResourceToMediaService = async (file) => {
    const uploadFormData = new FormData();
    uploadFormData.append("file", file);
    uploadFormData.append("appName", "Training");
    uploadFormData.append("category", "resource");

    try {
      const response = await axios.post(
        `${MediaServiceURL}/upload`,
        uploadFormData,
        { headers: { "Content-Type": "multipart/form-data" } }
      );

      if (response.data.success) {
        return response.data.data.s3Key;
      } else {
        throw new Error("Invalid response structure from media service");
      }
    } catch (error) {
      console.error("Error uploading resource:", error);
      throw new Error(
        `Failed to upload resource: ${error.response?.data?.message || error.message}`
      );
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.title.trim()) {
      newErrors.title = "Course title is required";
    }

    if (!formData.description.trim()) {
      newErrors.description = "Course description is required";
    }

    if (!formData.category) {
      newErrors.category = "Course category is required";
    }

    if (!thumbnail) {
      newErrors.thumbnail = "Course thumbnail is required";
    }

    if (formData.isPaid && (!formData.price || formData.price <= 0)) {
      newErrors.price = "Valid price is required for paid courses";
    }

    // Validate resources
    resources.forEach((resource, index) => {
      if (resource.title || resource.description || resource.file) {
        if (!resource.title.trim()) {
          newErrors[`resource_title_${index}`] = "Resource title is required";
        }
        if (!resource.file) {
          newErrors[`resource_${index}`] = "Resource PDF is required";
        }
      }
    });

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setUploading(true);

    try {
      // Upload thumbnail first
      const thumbnailUrl = await uploadThumbnailToMediaService();

      // Upload all resources
      const uploadedResources = [];
      for (let i = 0; i < resources.length; i++) {
        const resource = resources[i];
        if (resource.file && resource.title.trim()) {
          const resourceUrl = await uploadResourceToMediaService(resource.file);
          uploadedResources.push({
            title: resource.title.trim(),
            description: resource.description.trim(),
            url: resourceUrl
          });
        }
      }

      // Prepare data for API
      const submitData = {
        title: formData.title.trim(),
        description: formData.description.trim(),
        category: formData.category,
        level: formData.level,
        isPaid: formData.isPaid,
        price: formData.isPaid ? Number(formData.price) : 0,
        thumbnail: thumbnailUrl,
        resources: uploadedResources
      };

      createCourse(submitData, {
        onSuccess: () => {
          // Reset form
          setFormData({
            title: "",
            description: "",
            category: "Frontend",
            level: "Beginner",
            isPaid: false,
            price: "",
          });
          setThumbnail(null);
          setThumbnailPreview("");
          setResources([]);
          onCancel();
        },
        onError: (error) => {
          console.error("Error creating course:", error);
          setErrors(prev => ({
            ...prev,
            submit: error.message || "Failed to create course"
          }));
        }
      });
    } catch (error) {
      console.error("Error in course creation:", error);
      setErrors(prev => ({
        ...prev,
        submit: error.message || "Error uploading files. Please try again."
      }));
    } finally {
      setUploading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 p-4 max-h-[80vh] overflow-y-auto">
      {/* Error Message */}
      {errors.submit && (
        <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg">
          {errors.submit}
        </div>
      )}

      {/* Thumbnail Upload */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Course Thumbnail *
        </label>
        <div className="space-y-3">
          {thumbnailPreview ? (
            <div className="relative inline-block">
              <img
                src={thumbnailPreview}
                alt="Thumbnail preview"
                className="w-full h-48 object-cover rounded-lg border border-gray-300"
              />
              <button
                type="button"
                onClick={removeThumbnail}
                className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600 transition-colors"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-5 w-5"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                >
                  <path
                    fillRule="evenodd"
                    d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                    clipRule="evenodd"
                  />
                </svg>
              </button>
            </div>
          ) : (
            <label
              htmlFor="thumbnail-input"
              className={`flex flex-col items-center justify-center w-full h-48 border-2 border-dashed rounded-lg cursor-pointer hover:bg-gray-50 transition-colors ${errors.thumbnail ? "border-red-500" : "border-gray-300"
                }`}
            >
              <div className="flex flex-col items-center justify-center pt-5 pb-6">
                <svg
                  className="w-10 h-10 mb-3 text-gray-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
                  ></path>
                </svg>
                <p className="mb-2 text-sm text-gray-500">
                  <span className="font-semibold">Click to upload</span> or drag and drop
                </p>
                <p className="text-xs text-gray-500">PNG, JPG, WEBP (MAX. 5MB)</p>
              </div>
              <input
                id="thumbnail-input"
                type="file"
                className="hidden"
                accept="image/jpeg,image/jpg,image/png,image/webp"
                onChange={handleThumbnailChange}
              />
            </label>
          )}
        </div>
        {errors.thumbnail && (
          <p className="text-red-500 text-sm mt-1">{errors.thumbnail}</p>
        )}
      </div>

      {/* Basic Course Information */}
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Course Title *
          </label>
          <input
            type="text"
            placeholder="Enter Course Title"
            name="title"
            value={formData.title}
            onChange={handleChange}
            className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500 ${errors.title ? "border-red-500" : "border-gray-300"
              }`}
          />
          {errors.title && (
            <p className="text-red-500 text-sm mt-1">{errors.title}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Description *
          </label>
          <textarea
            name="description"
            placeholder="Enter Course Description"
            value={formData.description}
            onChange={handleChange}
            rows="3"
            className={`w-full px-3 resize-none py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500 ${errors.description ? "border-red-500" : "border-gray-300"
              }`}
          />
          {errors.description && (
            <p className="text-red-500 text-sm mt-1">{errors.description}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Category *
          </label>
          <select
            name="category"
            value={formData.category}
            onChange={handleChange}
            className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500 ${errors.category ? "border-red-500" : "border-gray-300"
              }`}
          >
            <option value="Frontend">Frontend</option>
            <option value="Backend">Backend</option>
            <option value="Full Stack">Full Stack</option>
            <option value="DevOps">DevOps</option>
            <option value="Data Science">Data Science</option>
            <option value="Machine Learning">Machine Learning</option>
            <option value="Mobile Development">Mobile Development</option>
            <option value="Cloud Computing">Cloud Computing</option>
            <option value="Cybersecurity">Cybersecurity</option>
            <option value="UI/UX Design">UI/UX Design</option>
          </select>
          {errors.category && (
            <p className="text-red-500 text-sm mt-1">{errors.category}</p>
          )}
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Level *
            </label>
            <select
              name="level"
              value={formData.level}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500"
            >
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Course Type *
            </label>
            <select
              name="isPaid"
              value={formData.isPaid ? "paid" : "free"}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500"
            >
              <option value="free">Free</option>
              <option value="paid">Paid</option>
            </select>
          </div>
        </div>

        {formData.isPaid && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Price (₹) *
            </label>
            <input
              type="number"
              placeholder="Enter course price"
              name="price"
              value={formData.price}
              onChange={handleChange}
              min="0"
              step="0.01"
              className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500 ${errors.price ? "border-red-500" : "border-gray-300"
                }`}
            />
            {errors.price && (
              <p className="text-red-500 text-sm mt-1">{errors.price}</p>
            )}
          </div>
        )}
      </div>

      {/* Resources Section */}
      <div className="border-t pt-4">
        <div className="flex justify-between items-center mb-4">
          <label className="block text-sm font-medium text-gray-700">
            Course Resources (PDFs)
          </label>
          <button
            type="button"
            onClick={addResource}
            className="px-3 py-1 bg-blue-500 text-white text-sm rounded btn hover:bg-blue-600 transition-colors"
          >
            + Add Resource
          </button>
        </div>

        {resources.length > 0 && (
          <div className="space-y-4">
            {resources.map((resource, index) => (
              <div key={index} className="border border-gray-300 rounded-lg p-4 space-y-3">
                <div className="flex justify-between items-center">
                  <h4 className="text-sm font-medium text-gray-700">Resource {index + 1}</h4>
                  <button
                    type="button"
                    onClick={() => removeResource(index)}
                    className="text-red-500 hover:text-red-700"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-5 w-5"
                      viewBox="0 0 20 20"
                      fill="currentColor"
                    >
                      <path
                        fillRule="evenodd"
                        d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z"
                        clipRule="evenodd"
                      />
                    </svg>
                  </button>
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">
                    Resource Title *
                  </label>
                  <input
                    type="text"
                    placeholder="e.g., Introduction to React"
                    value={resource.title}
                    onChange={(e) => handleResourceChange(index, "title", e.target.value)}
                    className={`w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-pink-500 ${errors[`resource_title_${index}`] ? "border-red-500" : "border-gray-300"
                      }`}
                  />
                  {errors[`resource_title_${index}`] && (
                    <p className="text-red-500 text-xs mt-1">{errors[`resource_title_${index}`]}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">
                    Description
                  </label>
                  <textarea
                    placeholder="Brief description of the resource"
                    value={resource.description}
                    onChange={(e) => handleResourceChange(index, "description", e.target.value)}
                    rows="2"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm resize-none focus:outline-none focus:ring-2 focus:ring-pink-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">
                    PDF File *
                  </label>
                  {resource.fileName ? (
                    <div className="flex items-center justify-between bg-gray-50 border border-gray-300 rounded-lg px-3 py-2">
                      <div className="flex items-center space-x-2">
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          className="h-5 w-5 text-red-500"
                          viewBox="0 0 20 20"
                          fill="currentColor"
                        >
                          <path
                            fillRule="evenodd"
                            d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4z"
                            clipRule="evenodd"
                          />
                        </svg>
                        <span className="text-sm text-gray-700 truncate">{resource.fileName}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          const updatedResources = [...resources];
                          updatedResources[index].file = null;
                          updatedResources[index].fileName = "";
                          setResources(updatedResources);
                        }}
                        className="text-red-500 hover:text-red-700 text-xs"
                      >
                        Remove
                      </button>
                    </div>
                  ) : (
                    <label
                      className={`flex items-center justify-center w-full px-3 py-2 border-2 border-dashed rounded-lg cursor-pointer hover:bg-gray-50 transition-colors ${errors[`resource_${index}`] ? "border-red-500" : "border-gray-300"
                        }`}
                    >
                      <div className="flex items-center space-x-2">
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          className="h-5 w-5 text-gray-400"
                          viewBox="0 0 20 20"
                          fill="currentColor"
                        >
                          <path
                            fillRule="evenodd"
                            d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zM6.293 6.707a1 1 0 010-1.414l3-3a1 1 0 011.414 0l3 3a1 1 0 01-1.414 1.414L11 5.414V13a1 1 0 11-2 0V5.414L7.707 6.707a1 1 0 01-1.414 0z"
                            clipRule="evenodd"
                          />
                        </svg>
                        <span className="text-sm text-gray-500">Upload PDF (Max 10MB)</span>
                      </div>
                      <input
                        type="file"
                        className="hidden"
                        accept="application/pdf"
                        onChange={(e) => handleResourceFileChange(index, e)}
                      />
                    </label>
                  )}
                  {errors[`resource_${index}`] && (
                    <p className="text-red-500 text-xs mt-1">{errors[`resource_${index}`]}</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="flex justify-end space-x-3 mt-6 pt-4 border-t">
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2 bg-gray-500 text-white rounded btn hover:bg-gray-600 transition-colors disabled:opacity-50"
          disabled={isPending || uploading}
        >
          Cancel
        </button>
        <button
          type="submit"
          className="px-4 py-2 bg-linear-to-r from-pink-500 to-purple-600 text-white rounded btn transition-all disabled:opacity-50 disabled:cursor-not-allowed hover:shadow-lg"
          disabled={isPending || uploading}
        >
          {uploading ? "Uploading..." : isPending ? "Creating..." : "Create Course"}
        </button>
      </div>
    </form>
  );
};

export default CourseForm;