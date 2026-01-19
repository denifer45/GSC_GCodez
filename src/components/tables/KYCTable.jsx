import React, { useState } from "react";
import {
    CheckCircle,
    Clock,
    Upload,
    AlertCircle,
    FileText,
    X,
    FileCheck,
    ImageIcon,
    Download,
    Eye,
    ChevronDown,
    ChevronUp,
} from "lucide-react";
import { toast } from "react-hot-toast";
import { useUploadKyc } from "../../hooks/mutations/useKYC";
import API_URLS from "../../api/urls";
import { http } from "../../api/httpClient";

const KYCTable = ({ kycData, onUpload }) => {
    const [files, setFiles] = useState({});
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [selectedFileType, setSelectedFileType] = useState(null);
    const [expandedRow, setExpandedRow] = useState(null);

    const { mutate: uploadKyc } = useUploadKyc();

    const documentTypes = [
        {
            key: "photo",
            label: "Photograph",
            icon: ImageIcon,
            accept: "image/*",
            maxSize: "2MB",
            maxSizeBytes: 2 * 1024 * 1024
        },
        {
            key: "aadhar",
            label: "Aadhar Card",
            icon: FileText,
            accept: ".pdf",
            maxSize: "5MB",
            maxSizeBytes: 5 * 1024 * 1024
        },
        {
            key: "pan",
            label: "PAN Card",
            icon: FileText,
            accept: ".pdf",
            maxSize: "5MB",
            maxSizeBytes: 5 * 1024 * 1024
        },
        {
            key: "degree",
            label: "Degree Certificate",
            icon: FileText,
            accept: ".pdf",
            maxSize: "5MB",
            maxSizeBytes: 5 * 1024 * 1024
        }
    ];

    const handleFileChange = (e, docType) => {
        const file = e.target.files[0];
        if (!file) return;

        const docConfig = documentTypes.find(doc => doc.key === docType);
        if (!docConfig) return;

        // Check file type
        if (docType === "photo") {
            if (!file.type.startsWith("image/")) {
                toast.error("Please upload an image file (JPEG, PNG, etc.)");
                return;
            }
        } else {
            if (file.type !== "application/pdf") {
                toast.error("Please upload a PDF file");
                return;
            }
        }

        // Check file size
        if (file.size > docConfig.maxSizeBytes) {
            toast.error(`File size must be less than ${docConfig.maxSize}`);
            return;
        }

        setFiles({ ...files, [docType]: file });
        setSelectedFileType(docType);
        toast.success(`${docConfig.label} selected successfully`);
    };

    const uploadFileToMediaService = async (file, docType) => {
        const uploadFormData = new FormData();
        uploadFormData.append("file", file);

        // Set category based on document type
        let category = "";
        switch (docType) {
            case "photo": category = "KYC_Photo"; break;
            case "aadhar": category = "KYC_Aadhar"; break;
            case "pan": category = "KYC_PAN"; break;
            case "degree": category = "KYC_Degree"; break;
            default: category = "KYC_Documents";
        }

        uploadFormData.append("category", category);

        try {
            const token = localStorage.getItem("token") || "";

            const response = await http.post(
                API_URLS.UPLOAD_MEDIA,
                uploadFormData,
                {
                    headers: {
                        "Content-Type": "multipart/form-data",
                        "Authorization": `Bearer ${token}`
                    }
                }
            );

            if (response.data.success) {
                return {
                    mediaId: response.data.data.id,
                    url: response.data.data.s3Key, // Use S3 key as URL
                    fileName: file.name,
                    docType: docType
                };
            } else {
                throw new Error("Invalid response from media service");
            }
        } catch (error) {
            console.error(`Error uploading ${docType} to media service:`, error);
            throw new Error(
                `Failed to upload ${docType}: ${error.response?.data?.message || error.message}`
            );
        }
    };

    const handleUploadDocument = async (docType) => {
        const file = files[docType];
        if (!file) {
            toast.error(`Please select a file for ${documentTypes.find(d => d.key === docType)?.label}`);
            return;
        }

        setIsSubmitting(true);

        try {
            // Step 1: Upload to media service
            const mediaData = await uploadFileToMediaService(file, docType);

            if (!mediaData) {
                throw new Error(`Failed to upload ${docType} to media service`);
            }

            // Step 2: Prepare KYC data
            const kycData = {
                // Map document type to correct field
                [`${docType}Url`]: mediaData.url,
                [`${docType}MediaId`]: mediaData.mediaId
            };

            // Step 3: Call KYC upload mutation
            uploadKyc(kycData, {
                onSuccess: () => {
                    toast.success(`${documentTypes.find(d => d.key === docType)?.label} uploaded successfully!`);
                    // Clear the file from state
                    const newFiles = { ...files };
                    delete newFiles[docType];
                    setFiles(newFiles);

                    if (Object.keys(newFiles).length === 0) {
                        setSelectedFileType(null);
                    }

                    // Call onUpload callback if provided
                    if (onUpload) onUpload();
                },
                onError: (error) => {
                    toast.error(`Failed to submit ${docType}: ${error.message}`);
                }
            });

        } catch (error) {
            toast.error(error.message || `Failed to upload ${docType}. Please try again.`);
            console.error(`Upload error for ${docType}:`, error);
        } finally {
            setIsSubmitting(false);
        }
    };

    const getStatusColor = (status) => {
        switch (status) {
            case "Approved":
                return "bg-emerald-50 text-emerald-700 border border-emerald-200";
            case "Rejected":
                return "bg-red-50 text-red-700 border border-red-200";
            case "Processing":
                return "bg-pink-50 text-pink-700 border border-pink-200";
            default:
                return "bg-amber-50 text-amber-700 border border-amber-200";
        }
    };

    const getStatusBadge = (status) => {
        switch (status) {
            case "Approved":
                return { text: "Approved", icon: <CheckCircle className="h-4 w-4" /> };
            case "Rejected":
                return { text: "Rejected", icon: <AlertCircle className="h-4 w-4" /> };
            case "Processing":
                return { text: "Processing", icon: <Clock className="h-4 w-4" /> };
            default:
                return { text: "Pending", icon: <Clock className="h-4 w-4" /> };
        }
    };

    const canUpload = (status, docType) => {
        if (files[docType]) return true; // Allow upload if file is selected
        return status === "Pending" || status === "Rejected";
    };

    const getFileIcon = (docType) => {
        if (docType === "photo") {
            return <ImageIcon className="h-5 w-5" />;
        }
        return <FileText className="h-5 w-5" />;
    };

    const toggleRowExpansion = (key) => {
        setExpandedRow(expandedRow === key ? null : key);
    };

    return (
        <div className="bg-white rounded-xl shadow-lg p-4 md:p-6 border border-gray-100">
            {/* Header */}
            <div className="mb-6 md:mb-8">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-2">
                    <div>
                        <h2 className="text-xl md:text-2xl font-bold text-gray-800">KYC Document Verification</h2>
                        <p className="text-gray-600 text-sm md:text-base mt-1">
                            Upload your documents for verification. All documents must be verified to complete KYC.
                        </p>
                    </div>
                    <div className="bg-pink-50 text-pink-700 px-4 py-2 rounded-lg text-sm">
                        <span className="font-medium">Required: </span>
                        {documentTypes.length} documents
                    </div>
                </div>
            </div>

            {/* Desktop Table View */}
            <div className="hidden lg:block">
                <div className="overflow-x-auto rounded-lg border border-gray-200">
                    <table className="w-full min-w-[800px]">
                        <thead>
                            <tr className="bg-gray-50 border-b border-gray-200">
                                <th className="text-left py-4 px-6 font-semibold text-gray-700 text-sm uppercase tracking-wider">
                                    Document Type
                                </th>
                                <th className="text-left py-4 px-6 font-semibold text-gray-700 text-sm uppercase tracking-wider">
                                    Status
                                </th>
                                <th className="text-left py-4 px-6 font-semibold text-gray-700 text-sm uppercase tracking-wider">
                                    Comment
                                </th>
                                <th className="text-left py-4 px-6 font-semibold text-gray-700 text-sm uppercase tracking-wider">
                                    Action
                                </th>
                            </tr>
                        </thead>
                        <tbody>
                            {documentTypes.map(({ key, label, accept, maxSize }) => {
                                const docData = kycData?.[key] || { status: "Pending", comment: "", url: "" };
                                const statusBadge = getStatusBadge(docData.status);
                                const isUploadAllowed = canUpload(docData.status, key);
                                const hasFile = files[key];

                                return (
                                    <tr key={key} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                                        <td className="py-4 px-6">
                                            <div className="flex items-center gap-3">
                                                <div className="bg-gradient-to-br from-pink-50 to-purple-50 p-2.5 rounded-lg">
                                                    {getFileIcon(key)}
                                                </div>
                                                <div>
                                                    <p className="font-semibold text-gray-800">{label}</p>
                                                    <p className="text-xs text-gray-500 mt-0.5">Max {maxSize} • {accept}</p>
                                                </div>
                                            </div>
                                        </td>

                                        <td className="py-4 px-6">
                                            <span className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium ${getStatusColor(docData.status)}`}>
                                                {statusBadge.icon}
                                                {statusBadge.text}
                                            </span>
                                        </td>

                                        <td className="py-4 px-6">
                                            <p className="text-sm text-gray-600 max-w-xs">
                                                {docData.comment || "No comments yet"}
                                            </p>
                                        </td>

                                        <td className="py-4 px-6">
                                            {isUploadAllowed ? (
                                                hasFile ? (
                                                    <div className="flex items-center gap-3">
                                                        <div className="flex items-center gap-2 bg-emerald-50 px-4 py-2 rounded-lg border border-emerald-200 flex-1 max-w-[200px]">
                                                            <FileCheck className="h-4 w-4 text-emerald-600 flex-shrink-0" />
                                                            <span className="text-sm text-emerald-700 font-medium truncate">
                                                                {files[key].name}
                                                            </span>
                                                        </div>
                                                        <div className="flex items-center gap-2">
                                                            <button
                                                                onClick={() => handleUploadDocument(key)}
                                                                disabled={isSubmitting && selectedFileType === key}
                                                                className="px-4 py-2 bg-gradient-to-r from-pink-600 to-purple-600 text-white rounded-lg hover:from-pink-700 hover:to-purple-700 transition-all text-sm font-medium disabled:from-gray-400 disabled:to-gray-500 disabled:cursor-not-allowed shadow-sm hover:shadow"
                                                            >
                                                                {isSubmitting && selectedFileType === key ? (
                                                                    <span className="flex items-center gap-2">
                                                                        <Clock className="h-3 w-3 animate-spin" />
                                                                        Uploading...
                                                                    </span>
                                                                ) : (
                                                                    "Upload"
                                                                )}
                                                            </button>
                                                            <button
                                                                onClick={() => {
                                                                    const newFiles = { ...files };
                                                                    delete newFiles[key];
                                                                    setFiles(newFiles);
                                                                    if (selectedFileType === key) {
                                                                        setSelectedFileType(null);
                                                                    }
                                                                }}
                                                                className="p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                                                aria-label="Remove file"
                                                            >
                                                                <X className="h-4 w-4" />
                                                            </button>
                                                        </div>
                                                    </div>
                                                ) : (
                                                    <label className="cursor-pointer inline-block">
                                                        <input
                                                            type="file"
                                                            accept={accept}
                                                            onChange={(e) => handleFileChange(e, key)}
                                                            className="hidden"
                                                            disabled={isSubmitting}
                                                        />
                                                        <div className="inline-flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-pink-600 to-purple-600 text-white rounded-lg hover:from-pink-700 hover:to-purple-700 transition-all text-sm font-medium shadow-sm hover:shadow">
                                                            <Upload className="h-4 w-4" />
                                                            {docData.status === "Rejected" ? "Re-upload" : "Upload"}
                                                        </div>
                                                    </label>
                                                )
                                            ) : (
                                                <span className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium ${docData.status === "Approved" ? "bg-emerald-50 text-emerald-700" : "bg-gray-100 text-gray-600"}`}>
                                                    {docData.status === "Approved" ? (
                                                        <>
                                                            <CheckCircle className="h-4 w-4" />
                                                            Verified
                                                        </>
                                                    ) : (
                                                        "Under Review"
                                                    )}
                                                </span>
                                            )}
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Mobile Card View */}
            <div className="lg:hidden space-y-4">
                {documentTypes.map(({ key, label, accept, maxSize }) => {
                    const docData = kycData?.[key] || { status: "Pending", comment: "", url: "" };
                    const statusBadge = getStatusBadge(docData.status);
                    const isUploadAllowed = canUpload(docData.status, key);
                    const hasFile = files[key];
                    const isExpanded = expandedRow === key;

                    return (
                        <div key={key} className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm">
                            <div
                                className="flex items-center justify-between cursor-pointer"
                                onClick={() => toggleRowExpansion(key)}
                            >
                                <div className="flex items-center gap-3">
                                    <div className="bg-gradient-to-br from-pink-50 to-purple-50 p-2 rounded-lg">
                                        {getFileIcon(key)}
                                    </div>
                                    <div>
                                        <p className="font-semibold text-gray-800">{label}</p>
                                        <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium mt-1 ${getStatusColor(docData.status)}`}>
                                            {statusBadge.icon}
                                            {statusBadge.text}
                                        </span>
                                    </div>
                                </div>
                                <button className="text-gray-500">
                                    {isExpanded ? <ChevronUp className="h-5 w-5" /> : <ChevronDown className="h-5 w-5" />}
                                </button>
                            </div>

                            {isExpanded && (
                                <div className="mt-4 pt-4 border-t border-gray-100 space-y-4">
                                    <div>
                                        <p className="text-sm font-medium text-gray-700 mb-1">Requirements</p>
                                        <p className="text-sm text-gray-600">Max {maxSize} • {accept}</p>
                                    </div>

                                    {docData.comment && (
                                        <div>
                                            <p className="text-sm font-medium text-gray-700 mb-1">Comment</p>
                                            <p className="text-sm text-gray-600 bg-gray-50 p-3 rounded-lg">
                                                {docData.comment}
                                            </p>
                                        </div>
                                    )}

                                    <div>
                                        <p className="text-sm font-medium text-gray-700 mb-2">Action</p>
                                        {isUploadAllowed ? (
                                            hasFile ? (
                                                <div className="space-y-3">
                                                    <div className="flex items-center justify-between bg-emerald-50 p-3 rounded-lg border border-emerald-200">
                                                        <div className="flex items-center gap-2 truncate">
                                                            <FileCheck className="h-4 w-4 text-emerald-600 flex-shrink-0" />
                                                            <span className="text-sm text-emerald-700 font-medium truncate">
                                                                {files[key].name}
                                                            </span>
                                                        </div>
                                                        <button
                                                            onClick={() => {
                                                                const newFiles = { ...files };
                                                                delete newFiles[key];
                                                                setFiles(newFiles);
                                                                if (selectedFileType === key) {
                                                                    setSelectedFileType(null);
                                                                }
                                                            }}
                                                            className="text-red-500 hover:text-red-700 flex-shrink-0 ml-2"
                                                        >
                                                            <X className="h-4 w-4" />
                                                        </button>
                                                    </div>
                                                    <button
                                                        onClick={() => handleUploadDocument(key)}
                                                        disabled={isSubmitting && selectedFileType === key}
                                                        className="w-full py-3 bg-gradient-to-r from-pink-600 to-purple-600 text-white rounded-lg hover:from-pink-700 hover:to-purple-700 transition-all font-medium disabled:from-gray-400 disabled:to-gray-500 disabled:cursor-not-allowed"
                                                    >
                                                        {isSubmitting && selectedFileType === key ? (
                                                            <span className="flex items-center justify-center gap-2">
                                                                <Clock className="h-4 w-4 animate-spin" />
                                                                Uploading...
                                                            </span>
                                                        ) : (
                                                            "Upload Document"
                                                        )}
                                                    </button>
                                                </div>
                                            ) : (
                                                <label className="cursor-pointer block">
                                                    <input
                                                        type="file"
                                                        accept={accept}
                                                        onChange={(e) => handleFileChange(e, key)}
                                                        className="hidden"
                                                        disabled={isSubmitting}
                                                    />
                                                    <div className="w-full py-3 bg-gradient-to-r from-pink-600 to-purple-600 text-white rounded-lg hover:from-pink-700 hover:to-purple-700 transition-all font-medium text-center">
                                                        <div className="flex items-center justify-center gap-2">
                                                            <Upload className="h-4 w-4" />
                                                            {docData.status === "Rejected" ? "Re-upload" : "Upload"}
                                                        </div>
                                                    </div>
                                                </label>
                                            )
                                        ) : (
                                            <div className={`p-4 rounded-lg text-center ${docData.status === "Approved" ? "bg-emerald-50 text-emerald-700" : "bg-gray-100 text-gray-600"}`}>
                                                <div className="flex items-center justify-center gap-2">
                                                    {docData.status === "Approved" ? (
                                                        <>
                                                            <CheckCircle className="h-4 w-4" />
                                                            <span className="font-medium">Document Verified</span>
                                                        </>
                                                    ) : (
                                                        <span className="font-medium">Under Review</span>
                                                    )}
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>
            
            {/* Progress Summary (Mobile only) */}
            <div className="lg:hidden mt-6 bg-gray-50 rounded-lg p-4 border border-gray-200">
                <div className="flex items-center justify-between mb-3">
                    <span className="text-sm font-medium text-gray-700">Progress</span>
                    <span className="text-sm text-gray-600">
                        {documentTypes.filter(doc => kycData?.[doc.key]?.status === "Approved").length} of {documentTypes.length} verified
                    </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                        className="bg-emerald-600 h-2 rounded-full transition-all duration-500"
                        style={{
                            width: `${(documentTypes.filter(doc => kycData?.[doc.key]?.status === "Approved").length / documentTypes.length) * 100}%`
                        }}
                    />
                </div>
            </div>

            {/* Footer Information */}
            <div className="mt-6 md:mt-8 p-4 md:p-5 bg-gradient-to-r from-pink-50 to-purple-50 rounded-lg border border-pink-200">
                <div className="flex items-start gap-3">
                    <div className="bg-pink-100 p-2 rounded-lg">
                        <Clock className="h-5 w-5 text-pink-600" />
                    </div>
                    <div className="flex-1">
                        <h4 className="font-semibold text-pink-800 mb-2 text-sm md:text-base">Verification Process</h4>
                        <ul className="text-sm text-pink-700 space-y-1.5">
                            <li className="flex items-start gap-2">
                                <span className="text-pink-500 mt-1">•</span>
                                <span>Verification may take 24–48 hours</span>
                            </li>
                            <li className="flex items-start gap-2">
                                <span className="text-pink-500 mt-1">•</span>
                                <span>Ensure documents are clear and readable</span>
                            </li>
                            <li className="flex items-start gap-2">
                                <span className="text-pink-500 mt-1">•</span>
                                <span>All {documentTypes.length} documents must be approved for KYC completion</span>
                            </li>
                            <li className="flex items-start gap-2">
                                <span className="text-pink-500 mt-1">•</span>
                                <span>You will be notified once verification is complete</span>
                            </li>
                        </ul>
                    </div>
                </div>
            </div>

        </div>
    );
};

export default KYCTable;