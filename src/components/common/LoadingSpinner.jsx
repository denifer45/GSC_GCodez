// src/components/common/LoadingSpinner.jsx
import React from "react";

const LoadingSpinner = ({ size = 8 }) => (
  <div
    className={`animate-spin rounded-full h-${size} w-${size} border-b-2 border-pink-500`}
  />
);

export default LoadingSpinner;
