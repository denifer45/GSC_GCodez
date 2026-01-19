import React, { useMemo, useState, useEffect } from "react";
import {
  Edit,
  Trash2,
  Eye,
  CopyPlus,
  ChevronDown,
  ChevronUp,
  ChevronLeft,
  ChevronRight,
  Download,
  Settings,
  Check,
} from "lucide-react";
import { FaRegFaceFrownOpen } from "react-icons/fa6";

const EnhancedDynamicTable = ({
  data = [],
  columns = [],
  onEdit,
  onDelete,
  extraActions = [],
  onView,
  title = "",
  enablePagination = true,
  itemsPerPageOptions = [10, 25, 50],
  defaultItemsPerPage = 10,
  showHeader = true,
  showExport = true,
  onExport,
  emptyStateMessage = "No data found",
  emptyStateSubMessage = "Try adjusting your search criteria",
  isLoading = false,
  compact = false,
  columnResizable = true,
  showRowNumbers = false,
}) => {
  // State management
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(defaultItemsPerPage);
  const [columnWidths, setColumnWidths] = useState({});
  const [isResizing, setIsResizing] = useState(null);
  const [sortConfig, setSortConfig] = useState({ key: null, direction: "asc" });
  const [showItemsPerPageDropdown, setShowItemsPerPageDropdown] =
    useState(false);

  // Initialize column widths
  useEffect(() => {
    const initialWidths = {};
    columns.forEach((col) => {
      initialWidths[col.key] = col.width || 150;
    });
    setColumnWidths(initialWidths);
  }, [columns]);

  // Handle column resize
  useEffect(() => {
    const handleMouseMove = (e) => {
      if (isResizing) {
        const delta = e.clientX - isResizing.startX;
        const newWidth = Math.max(100, isResizing.startWidth + delta);
        setColumnWidths((prev) => ({
          ...prev,
          [isResizing.columnKey]: newWidth,
        }));
      }
    };

    const handleMouseUp = () => {
      setIsResizing(null);
      document.body.style.cursor = "";
    };

    if (isResizing) {
      document.addEventListener("mousemove", handleMouseMove);
      document.addEventListener("mouseup", handleMouseUp);
      return () => {
        document.removeEventListener("mousemove", handleMouseMove);
        document.removeEventListener("mouseup", handleMouseUp);
      };
    }
  }, [isResizing]);

  const handleResizeStart = (columnKey, e) => {
    e.preventDefault();
    setIsResizing({
      columnKey,
      startX: e.clientX,
      startWidth: columnWidths[columnKey] || 150,
    });
    document.body.style.cursor = "col-resize";
  };

  // Apply sorting
  const processedData = useMemo(() => {
    let result = [...data];

    if (sortConfig.key) {
      result.sort((a, b) => {
        let aValue = a[sortConfig.key];
        let bValue = b[sortConfig.key];

        if (typeof aValue === "string") {
          aValue = aValue.toLowerCase();
          bValue = bValue.toLowerCase();
        }

        if (sortConfig.direction === "asc") {
          return aValue < bValue ? -1 : aValue > bValue ? 1 : 0;
        } else {
          return aValue > bValue ? -1 : aValue < bValue ? 1 : 0;
        }
      });
    }

    return result;
  }, [data, sortConfig]);

  // Pagination logic
  const totalPages = enablePagination
    ? Math.ceil(processedData.length / itemsPerPage)
    : 1;

  const paginatedData = useMemo(() => {
    if (!enablePagination) return processedData;
    const startIndex = (currentPage - 1) * itemsPerPage;
    return processedData.slice(startIndex, startIndex + itemsPerPage);
  }, [processedData, currentPage, itemsPerPage, enablePagination]);

  // Helper functions
  const goToPage = (page) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  const handleSort = (key) => {
    setSortConfig((prev) => ({
      key,
      direction: prev.key === key && prev.direction === "asc" ? "desc" : "asc",
    }));
  };

  const renderSortIcon = (key) => {
    if (sortConfig.key !== key) {
      return <ChevronDown size={14} className="opacity-30" />;
    }
    return sortConfig.direction === "asc" ? (
      <ChevronUp size={14} className="text-pink-500" />
    ) : (
      <ChevronDown size={14} className="text-pink-500" />
    );
  };

  const handleExportClick = () => {
    if (onExport) {
      onExport(processedData);
    } else {
      // Default export behavior
      const exportData = processedData.map((row) => {
        const obj = {};
        columns.forEach((col) => {
          obj[col.header] = row[col.key];
        });
        return obj;
      });

      console.log("Export data:", exportData);
    }
  };

  const handleItemsPerPageChange = (value) => {
    setItemsPerPage(value);
    setCurrentPage(1);
    setShowItemsPerPageDropdown(false);
  };

  // Generate page numbers for pagination
  const getPageNumbers = () => {
    const pages = [];
    const maxVisiblePages = 5;

    if (totalPages <= maxVisiblePages) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      if (currentPage <= 3) {
        pages.push(1, 2, 3, 4, "...", totalPages);
      } else if (currentPage >= totalPages - 2) {
        pages.push(
          1,
          "...",
          totalPages - 3,
          totalPages - 2,
          totalPages - 1,
          totalPages
        );
      } else {
        pages.push(
          1,
          "...",
          currentPage - 1,
          currentPage,
          currentPage + 1,
          "...",
          totalPages
        );
      }
    }

    return pages;
  };

  return (
    <div className="space-y-4">
      {/* Table Header with Controls */}
      {showHeader && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            {title && (
              <h2 className="text-xl font-bold text-gray-800">{title}</h2>
            )}
            <p className="text-sm text-gray-600 mt-1">
              Showing{" "}
              {Math.min(
                (currentPage - 1) * itemsPerPage + 1,
                processedData.length
              )}{" "}
              to {Math.min(currentPage * itemsPerPage, processedData.length)} of{" "}
              {processedData.length} entries
            </p>
          </div>

          <div className="flex items-center gap-3">
            {/* Items per page dropdown */}
            <div className="relative">
              <button
                onClick={() =>
                  setShowItemsPerPageDropdown(!showItemsPerPageDropdown)
                }
                className="px-4 py-2 text-sm border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 flex items-center gap-2"
              >
                <Settings size={16} />
                {itemsPerPage} per page
                <ChevronDown size={16} />
              </button>

              {showItemsPerPageDropdown && (
                <div className="absolute top-full right-0 mt-2 w-32 bg-white rounded-lg shadow-xl border border-gray-200 z-50">
                  <div className="py-1">
                    {itemsPerPageOptions.map((option) => (
                      <button
                        key={option}
                        onClick={() => handleItemsPerPageChange(option)}
                        className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 flex items-center justify-between"
                      >
                        {option}
                        {itemsPerPage === option && (
                          <Check size={14} className="text-pink-500" />
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Export Button */}
            {showExport && (
              <button
                onClick={handleExportClick}
                className="px-4 py-2 text-sm border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 flex items-center gap-2"
              >
                <Download size={16} />
                Export
              </button>
            )}
          </div>
        </div>
      )}

      {/* Table Container */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                {/* Row Numbers */}
                {showRowNumbers && (
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider border-b border-gray-200 w-12">
                    S.No
                  </th>
                )}

                {/* Column Headers */}
                {columns.map((column) => (
                  <th
                    key={column.key}
                    className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider border-b border-gray-200 relative group"
                    style={{
                      width: columnWidths[column.key] || column.width || "auto",
                    }}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1">
                        <span>{column.header}</span>
                        {column.sortable && (
                          <button
                            onClick={() => handleSort(column.key)}
                            className="p-1 hover:bg-gray-100 rounded"
                          >
                            {renderSortIcon(column.key)}
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Resize Handle */}
                    {columnResizable && (
                      <div
                        className="absolute right-0 top-0 bottom-0 w-1 cursor-col-resize opacity-0 group-hover:opacity-100 hover:opacity-100 transition-opacity"
                        onMouseDown={(e) => handleResizeStart(column.key, e)}
                        style={{
                          backgroundColor:
                            isResizing?.columnKey === column.key
                              ? "#ec4899"
                              : "transparent",
                        }}
                      >
                        <div className="w-1 h-full bg-gray-300 group-hover:bg-gray-400" />
                      </div>
                    )}
                  </th>
                ))}

                {/* Actions Header */}
                {(onEdit || onDelete || onView || extraActions.length > 0) && (
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider border-b border-gray-200 w-28">
                    Actions
                  </th>
                )}
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-200">
              {isLoading ? (
                <tr>
                  <td
                    colSpan={
                      columns.length +
                      (showRowNumbers ? 1 : 0) +
                      (onEdit || onDelete || onView || extraActions.length > 0 ? 1 : 0)

                    }
                    className="px-4 py-8 text-center"
                  >
                    <div className="flex flex-col items-center justify-center">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-pink-600 mb-4"></div>
                      <p className="text-gray-600">Loading data...</p>
                    </div>
                  </td>
                </tr>
              ) : paginatedData.length === 0 ? (
                <tr>
                  <td
                    colSpan={
                      columns.length +
                      (showRowNumbers ? 1 : 0) +
                      (onEdit || onDelete || onView || extraActions.length > 0 ? 1 : 0)

                    }
                    className="px-4 py-12 text-center"
                  >
                    <div className="flex flex-col items-center justify-center space-y-3">
                      <div className="text-gray-400 text-5xl flex justify-center">
                        <FaRegFaceFrownOpen className="text-pink-600" />
                      </div>
                      <h3 className="text-lg font-semibold text-gray-900 text-center">
                        {emptyStateMessage}
                      </h3>
                      <p className="text-gray-600 text-center">
                        {emptyStateSubMessage}
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                paginatedData.map((row, index) => (
                  <tr
                    key={row.id || row._id}
                    className="hover:bg-gray-50 transition-colors"
                  >
                    {/* Row Number */}
                    {showRowNumbers && (
                      <td className="px-4 py-3 text-sm text-gray-500">
                        {(currentPage - 1) * itemsPerPage + index + 1}
                      </td>
                    )}

                    {/* Data Cells */}
                    {columns.map((column) => (
                      <td
                        key={column.key}
                        className="px-4 py-3"
                        style={{
                          width:
                            columnWidths[column.key] || column.width || "auto",
                        }}
                      >
                        {column.render ? (
                          column.render(row[column.key], row)
                        ) : (
                          <div className="text-sm text-gray-900">
                            {row[column.key]}
                          </div>
                        )}
                      </td>
                    ))}

                    {/* Actions Cell */}
                    {(onEdit || onDelete || onView || extraActions.length > 0) && (
                      <td className="px-4 py-3">
                        <div className="flex items-center space-x-2">

                          {extraActions.map((action, idx) => {
                            const Icon = action.icon;
                            return (
                              <button
                                key={idx}
                                onClick={() => action.onClick?.(row)}
                                title={action.label}
                                className="p-2 text-purple-600 hover:bg-purple-50 rounded-lg transition-colors"
                              >
                                <Icon size={16} />
                              </button>
                            );
                          })}
                          {onView && (
                            <button
                              onClick={() => onView(row)}
                              className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                              title="View Details"
                            >
                              <Eye size={16} />
                            </button>
                          )}
                          {onEdit && (
                            <button
                              onClick={() => onEdit(row)}
                              className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                              title="Edit"
                            >
                              <Edit size={16} />
                            </button>
                          )}
                          {onDelete && (
                            <button
                              onClick={() => onDelete(row)}
                              className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                              title="Delete"
                            >
                              <Trash2 size={16} />
                            </button>
                          )}


                        </div>
                      </td>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {enablePagination && totalPages > 1 && (
          <div className="px-6 py-4 border-t border-gray-200 bg-gray-50">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="text-sm text-gray-700">
                Page {currentPage} of {totalPages}
              </div>

              <div className="flex items-center space-x-2">
                {/* Previous Button */}
                <button
                  onClick={() => goToPage(currentPage - 1)}
                  disabled={currentPage === 1}
                  className={`px-3 py-1.5 rounded-lg border flex items-center gap-1 ${currentPage === 1
                    ? "text-gray-400 border-gray-300 bg-gray-50 cursor-not-allowed"
                    : "text-gray-700 border-gray-300 hover:bg-gray-50"
                    }`}
                >
                  <ChevronLeft size={16} />
                  Previous
                </button>

                {/* Page Numbers */}
                <div className="flex items-center space-x-1">
                  {getPageNumbers().map((pageNum, index) => (
                    <button
                      key={`${pageNum}-${index}`}
                      onClick={() =>
                        typeof pageNum === "number" && goToPage(pageNum)
                      }
                      disabled={pageNum === "..."}
                      className={`px-3 py-1.5 rounded-lg border text-sm ${pageNum === "..."
                        ? "border-transparent text-gray-500 cursor-default"
                        : currentPage === pageNum
                          ? "bg-pink-600 text-white border-pink-600"
                          : "text-gray-700 border-gray-300 hover:bg-gray-50"
                        }`}
                    >
                      {pageNum}
                    </button>
                  ))}
                </div>

                {/* Next Button */}
                <button
                  onClick={() => goToPage(currentPage + 1)}
                  disabled={currentPage === totalPages}
                  className={`px-3 py-1.5 rounded-lg border flex items-center gap-1 ${currentPage === totalPages
                    ? "text-gray-400 border-gray-300 bg-gray-50 cursor-not-allowed"
                    : "text-gray-700 border-gray-300 hover:bg-gray-50"
                    }`}
                >
                  Next
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default EnhancedDynamicTable;
