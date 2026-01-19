// src/pages/admin/CourseInput.jsx
import React, { useState, useEffect } from "react";
import Button from "../../components/buttons/Button";
import {
  X,
  BookOpen,
  Tag,
  DollarSign,
  Calendar,
  Globe,
  Upload,
  ChartNoAxesColumnIcon,
  Percent,
  User,
} from "lucide-react";
import toast from "react-hot-toast";
import API_URLS from "../../api/urls";
import { http } from "../../api/httpClient";
import { useGetAllTrainers } from "../../hooks/mutations/useTrainer";

const CourseInput = ({
  setShowForm,
  editData,
  isEdit = false,
  onSubmit,
  isLoading = false,
}) => {
  const [formData, setFormData] = useState({
    title: "",
    thumbnail: "",
    description: "",
    saccode: "",
    category: "Frontend",
    price: "",
    level: "Beginner",
    isPaid: false,
    startDate: "",
    language: "Tamil",
    isFreeForMembers: false,
    gstPercentage: 18,
    trainerId: "", // Added trainer field
  });

  const [thumbnailFile, setThumbnailFile] = useState(null);
  const [thumbnailPreview, setThumbnailPreview] = useState("");
  const [uploading, setUploading] = useState(false);
  const [errors, setErrors] = useState({});

  // Fetch trainers
  const { data: trainersData = {}, isLoading: trainersLoading } =
    useGetAllTrainers();
  const trainers = trainersData?.data || [];

  useEffect(() => {
    if (isEdit && editData) {
      // Handle price correctly - if price is 0 or falsy, show empty string
      const price = editData.price > 0 ? editData.price.toString() : "";
      const startDate = editData.startDate
        ? new Date(editData.startDate).toISOString().split("T")[0]
        : "";

      setFormData({
        title: editData.title || "",
        thumbnail: editData.thumbnail || "",
        description: editData.description || "",
        saccode: editData.saccode || "",
        category: editData.category || "Frontend",
        price: price,
        level: editData.level || "Beginner",
        isPaid: editData.price > 0,
        startDate: startDate,
        language: editData.language || "Tamil",
        isFreeForMembers: editData.isFreeForMembers || false,
        gstPercentage: editData.gstPercentage || 18,
        trainerId: editData.trainerId || "", // Set trainer from edit data
      });

      // Set thumbnail preview if it exists
      if (editData.thumbnail) {
        setThumbnailPreview(editData.thumbnail);
      }
    }
  }, [isEdit, editData]);

  const categoryOptions = [
    "Frontend",
    "Backend",
    "Full Stack",
    "DevOps",
    "Data Science",
    "Machine Learning",
    "Mobile Development",
    "Cloud Computing",
    "Cybersecurity",
    "UI/UX Design",
  ];

  const levelOptions = [
    { value: "Beginner", label: "Beginner" },
    { value: "Intermediate", label: "Intermediate" },
    { value: "Advanced", label: "Advanced" },
  ];

  const languageOptions = [
    { value: "Tamil", label: "Tamil" },
    { value: "English", label: "English" },
  ];

  // Handle thumbnail image selection
  const handleThumbnailChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Validate file type
    const validTypes = ["image/jpeg", "image/png", "image/jpg", "image/webp"];
    if (!validTypes.includes(file.type)) {
      toast.error("Please upload a valid image (JPEG, PNG, WebP)");
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image size should be less than 5MB");
      return;
    }

    setThumbnailFile(file);

    // Create preview
    const previewUrl = URL.createObjectURL(file);
    setThumbnailPreview(previewUrl);

    // Clear thumbnail URL from form data when uploading new image
    setFormData((prev) => ({
      ...prev,
      thumbnail: "",
    }));

    // Clear error if exists
    if (errors.thumbnail) {
      setErrors((prev) => ({
        ...prev,
        thumbnail: "",
      }));
    }
  };

  // Remove thumbnail
  const removeThumbnail = () => {
    if (thumbnailPreview && !thumbnailPreview.startsWith("http")) {
      URL.revokeObjectURL(thumbnailPreview);
    }
    setThumbnailFile(null);
    setThumbnailPreview("");
    setFormData((prev) => ({
      ...prev,
      thumbnail: "",
    }));
  };

  // Upload image to media service
  const uploadThumbnailToMediaService = async () => {
    if (!thumbnailFile) return null;

    const uploadFormData = new FormData();
    uploadFormData.append("file", thumbnailFile);
    uploadFormData.append("appName", "Training");
    uploadFormData.append("category", "Course_thumbnail");

    try {
      const response = await http.post(API_URLS.UPLOAD_MEDIA, uploadFormData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      if (response.data.success) {
        return response.data.data.s3Key; // Return the S3 key/URL
      } else {
        throw new Error("Invalid response structure from media service");
      }
    } catch (error) {
      console.error("Error uploading thumbnail:", error);
      throw new Error(
        `Failed to upload thumbnail: ${error.response?.data?.message || error.message
        }`
      );
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.title.trim()) {
      newErrors.title = "Course title is required";
    } else if (formData.title.length < 3) {
      newErrors.title = "Title must be at least 3 characters";
    }

    if (!formData.description.trim()) {
      newErrors.description = "Description is required";
    } else if (formData.description.length < 10) {
      newErrors.description = "Description must be at least 10 characters";
    }

    if (!formData.category) {
      newErrors.category = "Category is required";
    }

    if (!formData.level) {
      newErrors.level = "Level is required";
    }

    if (!formData.startDate) {
      newErrors.startDate = "Start date is required";
    } else {
      const selectedDate = new Date(formData.startDate);
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      if (selectedDate < today) {
        newErrors.startDate = "Start date must be in the future";
      }
    }

    if (!formData.language) {
      newErrors.language = "Language is required";
    }

    // Trainer validation
    if (!formData.trainerId) {
      newErrors.trainerId = "Trainer is required";
    }

    // SAC Code validation - must be 6 digits
    // if (!formData.saccode.trim()) {
    //   newErrors.saccode = "SAC Code is required";
    // } else if (!/^\d{6}$/.test(formData.saccode)) {
    //   newErrors.saccode = "SAC Code must be exactly 6 digits";
    // }

    if (formData.isPaid) {
      if (!formData.price || formData.price.trim() === "") {
        newErrors.price = "Price is required for paid courses";
      } else if (parseFloat(formData.price) <= 0) {
        newErrors.price = "Price must be greater than 0 for paid courses";
      }

      // GST percentage validation
      if (!formData.gstPercentage && formData.gstPercentage !== 0) {
        newErrors.gstPercentage = "GST percentage is required";
      } else if (parseFloat(formData.gstPercentage) < 0) {
        newErrors.gstPercentage = "GST percentage cannot be negative";
      } else if (parseFloat(formData.gstPercentage) > 100) {
        newErrors.gstPercentage = "GST percentage cannot exceed 100%";
      }
    }

    // Validate thumbnail - either preview (new upload) or existing URL
    if (!thumbnailPreview && !formData.thumbnail) {
      newErrors.thumbnail = "Course thumbnail is required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    // For SAC Code, only allow numbers and limit to 6 digits
    if (name === "saccode") {
      // Remove non-numeric characters
      const numericValue = value.replace(/\D/g, "");
      // Limit to 6 digits
      const limitedValue = numericValue.slice(0, 6);

      setFormData((prev) => ({
        ...prev,
        [name]: limitedValue,
      }));
    }
    // For GST percentage, allow numbers and decimal points
    else if (name === "gstPercentage") {
      // Allow numbers and one decimal point
      const decimalValue = value.replace(/[^0-9.]/g, "");
      // Ensure only one decimal point
      const parts = decimalValue.split(".");
      const formattedValue =
        parts.length > 1
          ? parts[0] + "." + parts.slice(1).join("").slice(0, 2)
          : parts[0];

      setFormData((prev) => ({
        ...prev,
        [name]: formattedValue,
      }));
    } else {
      setFormData((prev) => ({
        ...prev,
        [name]: type === "checkbox" ? checked : value,
      }));
    }

    // Clear error when user starts typing
    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: "",
      }));
    }
  };

  const handlePaidToggle = (isPaid) => {
    setFormData((prev) => ({
      ...prev,
      isPaid,
      price: "", // Always set to empty string when toggling
    }));

    if (errors.price) {
      setErrors((prev) => ({
        ...prev,
        price: "",
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setUploading(true);

    try {
      let thumbnailUrl = formData.thumbnail;

      // Upload new thumbnail if a file was selected
      if (thumbnailFile) {
        thumbnailUrl = await uploadThumbnailToMediaService();
        if (!thumbnailUrl) {
          throw new Error("Failed to upload thumbnail");
        }
      }

      // Prepare submission data - send data as-is to API
      const submitData = {
        title: formData.title,
        thumbnail: thumbnailUrl,
        saccode: formData.saccode,
        description: formData.description,
        category: formData.category,
        level: formData.level,
        isPaid: formData.isPaid,
        price: formData.isPaid ? parseFloat(formData.price) : 0,
        gstPercentage: formData.isPaid ? parseFloat(formData.gstPercentage) : 0,
        startDate: formData.startDate,
        language: formData.language,
        isFreeForMembers: formData.isFreeForMembers,
        trainerId: formData.trainerId || "123456789",



      };
      // Call the parent onSubmit with the data
      onSubmit(submitData);
    } catch (error) {
      console.error("Error in form submission:", error);
      toast.error(error.message || "Error creating course. Please try again.");
    } finally {
      setUploading(false);
    }
  };



  return (
    <div className="fixed inset-0 bg-black/50 z-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-lg bg-gradient-to-r from-pink-500 to-purple-600 flex items-center justify-center text-white">
                <BookOpen size={20} />
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-900">
                  {isEdit ? "Edit Course" : "Add New Course"}
                </h2>
                <p className="text-sm text-gray-600">
                  {isEdit
                    ? "Update course information"
                    : "Fill in the course details below"}
                </p>
              </div>
            </div>
            <button
              onClick={() => setShowForm(false)}
              className="p-2 hover:bg-gray-100 rounded-full transition-colors"
              disabled={isLoading || uploading}
            >
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Title */}
            <div className="col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Course Title *
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <BookOpen size={18} className="text-gray-400" />
                </div>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  className={`w-full pl-10 pr-4 py-3 border ${errors.title ? "border-red-500" : "border-gray-300"
                    } rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-600 focus:border-transparent transition-colors`}
                  placeholder="Enter course title"
                  disabled={isLoading || uploading}
                />
              </div>
              {errors.title && (
                <p className="mt-2 text-sm text-red-600">{errors.title}</p>
              )}
            </div>

            {/* Thumbnail Upload */}
            <div className="col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Course Thumbnail *
              </label>

              {thumbnailPreview ? (
                <div className="relative group">
                  <div className="w-full max-w-full h-48 rounded-lg overflow-hidden border border-gray-300">
                    <img
                      src={thumbnailPreview}
                      alt="Thumbnail preview"
                      className="w-full h-full object-contain"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={removeThumbnail}
                    className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1.5 opacity-0 group-hover:opacity-100 transition-opacity"
                    disabled={isLoading || uploading}
                  >
                    <X size={14} />
                  </button>
                </div>
              ) : (
                <>
                  <label
                    htmlFor="course-thumbnail"
                    className="flex flex-col items-center justify-center w-full max-w-full h-48 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:border-pink-400 transition-all bg-gray-50 hover:bg-gray-100"
                  >
                    <Upload className="w-12 h-12 text-gray-400 mb-4" />
                    <span className="text-lg font-medium text-gray-700">
                      Upload Thumbnail
                    </span>
                    <span className="text-xs text-gray-500 mt-2">
                      JPG, PNG, WebP • Max 5MB
                    </span>
                  </label>
                  <input
                    id="course-thumbnail"
                    type="file"
                    accept="image/*"
                    onChange={handleThumbnailChange}
                    className="hidden"
                    disabled={isLoading || uploading}
                  />
                </>
              )}

              {errors.thumbnail && (
                <p className="mt-2 text-sm text-red-600">{errors.thumbnail}</p>
              )}

              {isEdit && formData.thumbnail && !thumbnailFile && (
                <p className="mt-2 text-sm text-gray-600">
                  Using existing thumbnail. Upload a new image to replace it.
                </p>
              )}
            </div>

            {/* Category */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Category *
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Tag size={18} className="text-gray-400" />
                </div>
                <select
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  className={`w-full pl-10 pr-4 py-3 border ${errors.category ? "border-red-500" : "border-gray-300"
                    } rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-transparent transition-colors appearance-none bg-white`}
                  disabled={isLoading || uploading}
                >
                  {categoryOptions.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </div>
              {errors.category && (
                <p className="mt-2 text-sm text-red-600">{errors.category}</p>
              )}
            </div>

            {/* Trainer */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Trainer *
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <User size={18} className="text-gray-400" />
                </div>
                <select
                  name="trainerId"
                  value={formData.trainerId}
                  onChange={handleChange}
                  className={`w-full pl-10 pr-4 py-3 border ${errors.trainerId ? "border-red-500" : "border-gray-300"
                    } rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-transparent transition-colors appearance-none bg-white`}
                  disabled={isLoading || uploading || trainersLoading}
                >
                  <option value="">Select Trainer</option>
                  {trainers.map((trainer) => (
                    <option key={trainer._id} value={trainer._id}>
                      {trainer.name}
                    </option>
                  ))}
                </select>
              </div>
              {errors.trainerId && (
                <p className="mt-2 text-sm text-red-600">{errors.trainerId}</p>
              )}
              {trainersLoading && (
                <p className="mt-2 text-sm text-gray-500">
                  Loading trainers...
                </p>
              )}
            </div>

            {/* Level */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Level *
              </label>
              <select
                name="level"
                value={formData.level}
                onChange={handleChange}
                className={`w-full px-4 py-3 border ${errors.level ? "border-red-500" : "border-gray-300"
                  } rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-transparent transition-colors appearance-none bg-white`}
                disabled={isLoading || uploading}
              >
                {levelOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
              {errors.level && (
                <p className="mt-2 text-sm text-red-600">{errors.level}</p>
              )}
            </div>

            {/* Start Date */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Start Date *
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Calendar size={18} className="text-gray-400" />
                </div>
                <input
                  type="date"
                  name="startDate"
                  value={formData.startDate}
                  onChange={handleChange}
                  className={`w-full pl-10 pr-4 py-3 border ${errors.startDate ? "border-red-500" : "border-gray-300"
                    } rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-transparent transition-colors`}
                  disabled={isLoading || uploading}
                  min={new Date().toISOString().split("T")[0]}
                />
              </div>
              {errors.startDate && (
                <p className="mt-2 text-sm text-red-600">{errors.startDate}</p>
              )}
            </div>

            {/* Language */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Language *
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Globe size={18} className="text-gray-400" />
                </div>
                <select
                  name="language"
                  value={formData.language}
                  onChange={handleChange}
                  className={`w-full pl-10 pr-4 py-3 border ${errors.language ? "border-red-500" : "border-gray-300"
                    } rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-transparent transition-colors appearance-none bg-white`}
                  disabled={isLoading || uploading}
                >
                  {languageOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
              {errors.language && (
                <p className="mt-2 text-sm text-red-600">{errors.language}</p>
              )}
            </div>

            {/* Price Toggle */}
            <div className="col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Course Pricing *
              </label>
              <div className="flex flex-col space-y-4">
                {/* Toggle Buttons */}
                <div className="flex border border-gray-300 rounded-lg overflow-hidden w-fit">
                  <button
                    type="button"
                    onClick={() => handlePaidToggle(false)}
                    className={`px-6 py-2.5 text-sm font-medium transition-colors ${!formData.isPaid
                        ? "bg-pink-600 text-white"
                        : "bg-gray-100 text-gray-700 hover:bg-gray-50"
                      }`}
                    disabled={isLoading || uploading}
                  >
                    Free Course
                  </button>
                  <button
                    type="button"
                    onClick={() => handlePaidToggle(true)}
                    className={`px-6 py-2.5 text-sm font-medium cursor-pointer transition-colors ${formData.isPaid
                        ? "bg-pink-600 text-white"
                        : "bg-gray-100 text-gray-700 hover:bg-gray-50"
                      }`}
                    disabled={isLoading || uploading}
                  >
                    Paid Course
                  </button>
                </div>

                {/* Price Input and GST for Paid Courses */}
                {formData.isPaid && (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {/* Base Price */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Base Price (₹)
                        </label>
                        <div className="relative">
                          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <DollarSign size={18} className="text-gray-400" />
                          </div>
                          <input
                            type="number"
                            name="price"
                            value={formData.price}
                            onChange={handleChange}
                            onWheel={(e) => e.target.blur()}
                            className={`w-full pl-10 pr-4 py-3 border ${errors.price
                                ? "border-red-500"
                                : "border-gray-300"
                              } rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-transparent transition-colors`}
                            placeholder="0"
                            disabled={isLoading || uploading}
                          />
                        </div>
                        {errors.price && (
                          <p className="mt-2 text-sm text-red-600">
                            {errors.price}
                          </p>
                        )}
                      </div>

                      {/* GST Percentage */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          GST Percentage (%)
                        </label>
                        <div className="relative">
                          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <Percent size={18} className="text-gray-400" />
                          </div>
                          <input
                            type="number"
                            name="gstPercentage"
                            value={formData.gstPercentage}
                            onChange={handleChange}
                            onWheel={(e) => e.target.blur()}
                            step="0.01"
                            min="0"
                            max="100"
                            className={`w-full pl-10 pr-4 py-3 border ${errors.gstPercentage
                                ? "border-red-500"
                                : "border-gray-300"
                              } rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-transparent transition-colors`}
                            placeholder="18"
                            disabled={isLoading || uploading}
                          />
                        </div>
                        {errors.gstPercentage && (
                          <p className="mt-2 text-sm text-red-600">
                            {errors.gstPercentage}
                          </p>
                        )}
                      </div>
                      {/* SAC Code */}
                      <div className="col-span-2 md:col-span-1">
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          SAC Code *
                        </label>
                        <div className="relative">
                          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <ChartNoAxesColumnIcon
                              size={18}
                              className="text-gray-400"
                            />
                          </div>
                          <input
                            type="text"
                            name="saccode"
                            value={formData.saccode}
                            onChange={handleChange}
                            maxLength={6}
                            className={`w-full pl-10 pr-4 py-3 border ${errors.saccode
                                ? "border-red-500"
                                : "border-gray-300"
                              } rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-transparent transition-colors`}
                            placeholder="Enter 6-digit SAC Code"
                            disabled={isLoading || uploading}
                          />
                        </div>
                        {errors.saccode && (
                          <p className="mt-2 text-sm text-red-600">
                            {errors.saccode}
                          </p>
                        )}
                        <p className="mt-1 text-xs text-gray-500">
                          Must be exactly 6 digits (e.g., 925684)
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Free course indicator */}
                {!formData.isPaid && (
                  <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
                    <p className="text-sm text-green-800 font-medium">
                      <span className="font-bold">Free Course</span> - This
                      course will be available to Associates for free
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Free for Members Toggle */}
            {formData.isPaid && (
              <div className="col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Member Access
                </label>
                <div className="flex items-center space-x-3 p-4 bg-gray-50 border border-gray-200 rounded-lg">
                  <input
                    type="checkbox"
                    name="isFreeForMembers"
                    checked={formData.isFreeForMembers}
                    onChange={handleChange}
                    className="w-5 h-5 text-purple-600 border-gray-300 rounded focus:ring-2 focus:ring-pink-500"
                    disabled={isLoading || uploading}
                  />
                  <div className="flex-1">
                    <label className="text-sm font-medium text-gray-900 cursor-pointer">
                      Free for Members
                    </label>
                    <p className="text-xs text-gray-600 mt-0.5">
                      Allow members to access this course without payment
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Description *
            </label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows={4}
              className={`w-full px-4 py-3 border ${errors.description ? "border-red-500" : "border-gray-300"
                } rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-transparent transition-colors resize-none`}
              placeholder="Describe your course in detail..."
              disabled={isLoading || uploading}
            />
            {errors.description && (
              <p className="mt-2 text-sm text-red-600">{errors.description}</p>
            )}
          </div>

          {/* Info Box */}
          <div className="p-4 bg-pink-50 border border-pink-200 rounded-lg">
            <div className="flex items-start gap-3">
              <Calendar
                size={20}
                className="text-pink-600 mt-0.5 flex-shrink-0"
              />
              <div>
                <p className="text-sm font-medium text-gray-600">
                  Course Schedule Information
                </p>
                <p className="text-sm text-pink-700 mt-1">
                  This course will be held on{" "}
                  <strong>
                    {formData.startDate
                      ? new Date(formData.startDate).toLocaleDateString(
                        "en-US",
                        {
                          weekday: "long",
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                        }
                      )
                      : "selected date"}
                  </strong>{" "}
                  in <strong>{formData.language}</strong>. Default time slots
                  (09:00-10:30, 11:00-12:30, 14:00-15:30, 16:00-17:30) with 100
                  seats each will be available.
                </p>
              </div>
            </div>
          </div>
        </form>

        {/* Footer */}
        <div className="p-6 border-t border-gray-200 bg-gray-50">
          <div className="flex justify-end space-x-3">
            <Button
              text="Cancel"
              onSubmit={() => setShowForm(false)}
              style="px-5 py-2.5 text-sm font-medium text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-200 transition-colors"
              disabled={isLoading || uploading}
            />
            <button
              type="submit"
              onClick={handleSubmit}
              disabled={isLoading || uploading}
              className="px-5 py-2.5 text-sm cursor-pointer font-medium text-white bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg hover:shadow transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
            >
              {uploading && (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              )}
              <span>
                {uploading
                  ? "Uploading..."
                  : isLoading
                    ? isEdit
                      ? "Updating..."
                      : "Creating..."
                    : isEdit
                      ? "Update Course"
                      : "Create Course"}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CourseInput;