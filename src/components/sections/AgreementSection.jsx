import React, { useState } from "react";
import {
    Download,
    UploadCloud,
    FileCheck,
    Clock,
    X,
    CheckCircle,
} from "lucide-react";
import { toast } from "react-hot-toast";
import { useUploadKyc } from "../../hooks/mutations/useKYC"
import API_URLS from "../../api/urls";
import { http } from "../../api/httpClient";

const AgreementSection = ({ onSubmit, agreementPdfUrl, comment, status }) => {
    const [file, setFile] = useState(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const { mutate: uploadAgreement } = useUploadKyc();

    // Check if upload should be enabled
    const shouldAllowUpload = status === "Pending" || status === "Rejected";
    const isUploadDisabled = !shouldAllowUpload;

    const handleFileChange = (e) => {
        if (isUploadDisabled) return;

        const selected = e.target.files[0];
        if (!selected) return;

        if (selected.type !== "application/pdf") {
            toast.error("Only PDF files are allowed");
            return;
        }

        if (selected.size > 5 * 1024 * 1024) {
            toast.error("File size must be under 5MB");
            return;
        }

        setFile(selected);
    };

    const uploadPdfToMediaService = async () => {
        if (!file) return null;

        const uploadFormData = new FormData();
        uploadFormData.append("file", file);
        uploadFormData.append("category", "KYC_Agreements");

        try {
            // Get auth token (adjust based on your auth setup)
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
                    mediaId: response.data.data.id,    // MongoDB media ID
                    url: response.data.data.url,       // Full URL
                    s3Key: response.data.data.s3Key,   // S3 key (store as URL)
                    fileName: file.name
                };
            } else {
                throw new Error("Invalid response structure from media service");
            }
        } catch (error) {
            console.error("Error uploading PDF to media service:", error);
            throw new Error(
                `Failed to upload PDF: ${error.response?.data?.message || error.message}`
            );
        }
    };

    const handleSubmit = async () => {
        if (isUploadDisabled) return;

        if (!file) {
            toast.error("Please upload signed agreement PDF");
            return;
        }

        setIsSubmitting(true);

        try {
            // Step 1: First upload to media service
            const mediaData = await uploadPdfToMediaService();

            console.log(mediaData);

            if (!mediaData) {
                throw new Error("Failed to upload PDF to media service");
            }

            // Step 2: Now upload to KYC with media ID and S3 key as URL
            const kycData = {
                documentUrl: mediaData.s3Key, // Use S3 key as the URL
                documentMediaId: mediaData.mediaId
            };

            // Call your KYC upload mutation
            uploadAgreement(kycData);

        } catch (error) {
            toast.error(error.message || "Submission failed. Please try again.");
            console.error("Upload error:", error);
        } finally {
            setIsSubmitting(false);
        }
    };

    const getStatusBadgeClass = () => {
        switch (status) {
            case "Pending":
                return "bg-yellow-100 text-yellow-700";
            case "Approved":
                return "bg-green-100 text-green-700";
            case "Rejected":
                return "bg-red-100 text-red-700";
            case "Processing":
                return "bg-blue-100 text-blue-800";
            default:
                return "bg-gray-100 text-gray-800";
        }
    };

    return (
        <div className="bg-white min-h-[70vh] rounded-xl shadow-lg p-6 mb-6">
            <h2 className="text-2xl font-bold text-gray-800 mb-2">Training Agreement</h2>
            <p className="text-gray-600 mb-6">Complete the agreement process to proceed with KYC</p>

            <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-4">
                    <h3 className="font-semibold text-gray-900">Agreement Steps</h3>
                    {["Download Agreement", "Fill & Sign", "Scan & Upload", "Wait for Admin Approval"].map((title, i) => (
                        <div key={i} className="flex gap-3">
                            <div className="h-8 w-8 rounded-lg bg-pink-100 text-pink-700 font-bold flex items-center justify-center text-sm">
                                {i + 1}
                            </div>
                            <div>
                                <p className="font-medium text-gray-900">{title}</p>
                                {i === 0 && (
                                    <a
                                        href={agreementPdfUrl || "/agreement.pdf"}
                                        download
                                        className="inline-flex items-center gap-2 mt-1 text-pink-600 text-sm font-medium hover:underline"
                                    >
                                        <Download className="h-4 w-4" />
                                        Download agreement.pdf
                                    </a>
                                )}
                            </div>
                        </div>
                    ))}
                </div>

                <div>
                    {comment && (
                        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                        
                            <p className="text-red-600">{comment}</p>
                        </div>
                    )}

                    <div className={`${getStatusBadgeClass(status)} px-4 py-2 rounded-xl w-fit font-bold mb-4`}>
                        {status || "Pending"}
                    </div>

                    <h3 className="font-semibold text-gray-900 mb-4">Upload Signed Agreement</h3>

                    {!isUploadDisabled ? (
                        <>
                            <label className={`flex flex-col items-center justify-center border-2 border-dashed border-pink-300 rounded-xl p-8 transition cursor-pointer hover:bg-pink-50`}>
                                <UploadCloud className="h-10 w-10 text-pink-600 mb-3" />
                                <p className="font-medium text-gray-900">Upload signed PDF (Max 5MB)</p>
                                <input
                                    type="file"
                                    accept="application/pdf"
                                    onChange={handleFileChange}
                                    className="hidden"
                                    disabled={isUploadDisabled}
                                />
                            </label>

                            {file && (
                                <div className="mt-4 bg-pink-50 border border-pink-200 rounded-lg p-3">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-2">
                                            <FileCheck className="h-4 w-4 text-green-500" />
                                            <div>
                                                <p className="text-sm text-gray-700 font-medium">{file.name}</p>
                                                <p className="text-xs text-gray-500">{(file.size / (1024 * 1024)).toFixed(2)} MB</p>
                                            </div>
                                        </div>
                                        <button
                                            onClick={() => setFile(null)}
                                            className="text-red-500 hover:text-red-700"
                                            disabled={isUploadDisabled}
                                        >
                                            <X className="h-4 w-4" />
                                        </button>
                                    </div>
                                </div>
                            )}

                            <button
                                onClick={handleSubmit}
                                disabled={!file || isSubmitting || isUploadDisabled}
                                className="w-full mt-4 py-3 bg-pink-600 text-white rounded-lg font-semibold hover:bg-pink-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
                            >
                                {isSubmitting ? "Submitting..." : "Submit Agreement"}
                            </button>
                        </>
                    ) : (
                        <div className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center">
                            <CheckCircle className="h-10 w-10 text-green-500 mx-auto mb-3" />
                            <p className="font-medium text-gray-900 mb-2">
                                {status === "Processing"
                                    ? "Your agreement is being reviewed"
                                    : "Your agreement has been approved"}
                            </p>
                            <p className="text-gray-600 text-sm">
                                {status === "Processing"
                                    ? "You'll be notified once the review is complete"
                                    : "No further action required"}
                            </p>
                        </div>
                    )}

                    <div className="mt-3 flex items-center gap-2 text-gray-500 text-sm">
                        <Clock className="h-4 w-4" />
                        Verification may take 24–48 hours
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AgreementSection;