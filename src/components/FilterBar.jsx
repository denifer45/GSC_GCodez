import React, { useState, useEffect, useRef } from "react";
import {
  Filter,
  X,
  Search,
  Calendar,
  ChevronDown,
  ChevronLeft,
} from "lucide-react";

const FilterBar = ({
  onSearchChange,
  onFilterChange,
  onClearFilters,
  filterOptions = {},
  activeFilters = {},
  searchPlaceholder = "Search...",
  showActiveFilters = true,
}) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [showFilterPanel, setShowFilterPanel] = useState(false);
  const [expandedSections, setExpandedSections] = useState({});
  const [tempDateRange, setTempDateRange] = useState({
    startDate: "",
    endDate: "",
  });
  const [showCustomDate, setShowCustomDate] = useState(false);

  const dateSectionRef = useRef(null);

  // Initialize expanded sections based on active filters
  useEffect(() => {
    const sections = {};
    Object.keys(filterOptions).forEach((key) => {
      sections[key] =
        activeFilters[key]?.length > 0 ||
        (key === "dateRange" && activeFilters.dateRange?.startDate);
    });
    setExpandedSections(sections);
  }, [filterOptions, activeFilters]);

  useEffect(() => {
    if (activeFilters.dateRange) {
      setTempDateRange({
        startDate: activeFilters.dateRange.startDate || "",
        endDate: activeFilters.dateRange.endDate || "",
      });
    }
  }, [activeFilters.dateRange]);

  const handleSearch = (e) => {
    const value = e.target.value;
    setSearchTerm(value);
    onSearchChange?.(value);
  };

  // FIXED: Properly handle filter selection
  const handleFilterSelect = (filterKey, value) => {
    const currentValues = activeFilters[filterKey] || [];

    let newValues;
    if (Array.isArray(currentValues)) {
      newValues = currentValues.includes(value)
        ? currentValues.filter((v) => v !== value)
        : [...currentValues, value];
    } else {
      newValues = [value];
    }

    // Call parent's filter change handler
    onFilterChange?.({ [filterKey]: newValues });
  };

  const toggleSection = (sectionKey) => {
    setExpandedSections((prev) => ({
      ...prev,
      [sectionKey]: !prev[sectionKey],
    }));
  };

  const handleDatePresetSelect = (preset) => {
    const today = new Date();
    let startDate = new Date();
    let endDate = new Date();

    switch (preset) {
      case "today":
        startDate.setHours(0, 0, 0, 0);
        endDate.setHours(23, 59, 59, 999);
        break;
      case "yesterday":
        startDate.setDate(today.getDate() - 1);
        startDate.setHours(0, 0, 0, 0);
        endDate.setDate(today.getDate() - 1);
        endDate.setHours(23, 59, 59, 999);
        break;
      case "last7Days":
        startDate.setDate(today.getDate() - 7);
        startDate.setHours(0, 0, 0, 0);
        endDate.setHours(23, 59, 59, 999);
        break;
      case "last30Days":
        startDate.setDate(today.getDate() - 30);
        startDate.setHours(0, 0, 0, 0);
        endDate.setHours(23, 59, 59, 999);
        break;
      case "thisMonth":
        startDate = new Date(today.getFullYear(), today.getMonth(), 1);
        startDate.setHours(0, 0, 0, 0);
        endDate = new Date(today.getFullYear(), today.getMonth() + 1, 0);
        endDate.setHours(23, 59, 59, 999);
        break;
      case "lastMonth":
        startDate = new Date(today.getFullYear(), today.getMonth() - 1, 1);
        startDate.setHours(0, 0, 0, 0);
        endDate = new Date(today.getFullYear(), today.getMonth(), 0);
        endDate.setHours(23, 59, 59, 999);
        break;
      case "custom":
        setShowCustomDate(true);
        return;
      default:
        return;
    }

    const dateRange = {
      startDate: startDate.toISOString().split("T")[0],
      endDate: endDate.toISOString().split("T")[0],
    };

    setTempDateRange(dateRange);
    onFilterChange?.({ dateRange });
    setShowCustomDate(false);
  };

  const handleCustomDateApply = () => {
    if (tempDateRange.startDate && tempDateRange.endDate) {
      onFilterChange?.({ dateRange: tempDateRange });
      setShowCustomDate(false);
    }
  };

  const handleDateRangeClear = () => {
    setTempDateRange({ startDate: "", endDate: "" });
    onFilterChange?.({ dateRange: null });
    setShowCustomDate(false);
  };

  const renderFilterSection = (filterKey, options, label, icon) => {
    const selectedValues = activeFilters[filterKey] || [];
    const isExpanded = expandedSections[filterKey] || false;

    return (
      <div className="mb-6 pb-6 border-b border-gray-200 last:border-b-0">
        <button
          onClick={() => toggleSection(filterKey)}
          className="flex items-center justify-between w-full mb-4"
        >
          <div className="flex items-center gap-2">
            {icon || <div className="w-4 h-4"></div>}
            <h3 className="text-sm font-semibold text-gray-900 uppercase tracking-wide">
              {label || filterKey}
            </h3>
          </div>
          <ChevronDown
            size={16}
            className={`text-gray-500 transition-transform ${
              isExpanded ? "rotate-180" : ""
            }`}
          />
        </button>

        {isExpanded && (
          <div className="space-y-3">
            {/* Scrollable options */}
            <div className="space-y-2 max-h-40 overflow-y-auto pr-2">
              {options.map((option) => {
                const isSelected = selectedValues.includes(option.value);

                return (
                  <label
                    key={option.value}
                    className="flex items-center justify-between p-2 hover:bg-gray-50 rounded cursor-pointer group"
                    onClick={() => handleFilterSelect(filterKey, option.value)}
                  >
                    <div className="flex items-center gap-3 flex-1">
                      <div
                        className={`w-4 h-4 border rounded flex items-center justify-center transition-colors
                        ${
                          isSelected
                            ? "bg-pink-600 border-pink-600"
                            : "border-gray-400 group-hover:border-pink-300"
                        }`}
                      >
                        {isSelected && (
                          <svg
                            className="w-3 h-3 text-white"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth="3"
                              d="M5 13l4 4L19 7"
                            />
                          </svg>
                        )}
                      </div>
                      <span className="text-sm text-gray-700">
                        {option.label}
                      </span>
                    </div>

                    {option.count !== undefined && (
                      <span className="text-xs text-gray-500 px-2 py-0.5 bg-gray-100 rounded">
                        {option.count}
                      </span>
                    )}
                  </label>
                );
              })}
            </div>

            {/* Clear filter button if any selected */}
            {selectedValues.length > 0 && (
              <div className="mt-3 pt-3 border-t border-gray-100">
                <button
                  onClick={() => onFilterChange?.({ [filterKey]: [] })}
                  className="w-full px-3 py-2 text-xs text-red-600 hover:bg-red-50 rounded border border-red-200"
                >
                  Clear {label} Filter
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    );
  };

  const renderDateFilterSection = () => {
    const datePresets = [
      { value: "today", label: "Today" },
      { value: "yesterday", label: "Yesterday" },
      { value: "last7Days", label: "Last 7 Days" },
      { value: "last30Days", label: "Last 30 Days" },
      { value: "custom", label: "Custom Date Range" },
    ];

    const hasDateFilter =
      activeFilters.dateRange &&
      activeFilters.dateRange.startDate &&
      activeFilters.dateRange.endDate;

    const isExpanded = expandedSections.dateRange || false;

    return (
      <div
        className="mb-6 pb-6 border-b border-gray-200 last:border-b-0"
        ref={dateSectionRef}
      >
        <button
          onClick={() => toggleSection("dateRange")}
          className="flex items-center justify-between w-full mb-4"
        >
          <div className="flex items-center gap-2">
            <Calendar size={16} className="text-gray-700" />
            <h3 className="text-sm font-semibold text-gray-900 uppercase tracking-wide">
              Date Range
            </h3>
          </div>
          <ChevronDown
            size={16}
            className={`text-gray-500 transition-transform ${
              isExpanded ? "rotate-180" : ""
            }`}
          />
        </button>

        {isExpanded && (
          <div className="space-y-3">
            {/* Scrollable date presets */}
            <div className="space-y-1 max-h-40 overflow-y-auto pr-2">
              {!showCustomDate ? (
                <>
                  {datePresets.map((preset) => (
                    <button
                      key={preset.value}
                      onClick={() => handleDatePresetSelect(preset.value)}
                      className="w-full text-left px-3 py-2.5 text-sm text-gray-700 hover:bg-gray-50 rounded-lg flex items-center justify-between transition-colors"
                    >
                      <span>{preset.label}</span>
                      <div className="w-2 h-2 rounded-full bg-gray-300"></div>
                    </button>
                  ))}
                </>
              ) : (
                <div className="space-y-3 bg-gray-50 p-4 rounded-lg">
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="text-sm font-medium text-gray-700">
                      Custom Date Range
                    </h4>
                    <button
                      onClick={() => setShowCustomDate(false)}
                      className="text-xs text-gray-500 hover:text-gray-700"
                    >
                      Back to presets
                    </button>
                  </div>

                  <div className="space-y-3">
                    <div>
                      <label className="block text-xs font-medium text-gray-600 mb-1">
                        Start Date
                      </label>
                      <input
                        type="date"
                        value={tempDateRange.startDate}
                        onChange={(e) =>
                          setTempDateRange({
                            ...tempDateRange,
                            startDate: e.target.value,
                          })
                        }
                        className="w-full px-3 py-2 text-sm border border-gray-300 rounded focus:ring-1 focus:ring-pink-500 focus:border-pink-500"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-gray-600 mb-1">
                        End Date
                      </label>
                      <input
                        type="date"
                        value={tempDateRange.endDate}
                        onChange={(e) =>
                          setTempDateRange({
                            ...tempDateRange,
                            endDate: e.target.value,
                          })
                        }
                        className="w-full px-3 py-2 text-sm border border-gray-300 rounded focus:ring-1 focus:ring-pink-500 focus:border-pink-500"
                      />
                    </div>

                    <div className="flex gap-2 pt-2">
                      <button
                        onClick={handleCustomDateApply}
                        disabled={
                          !tempDateRange.startDate || !tempDateRange.endDate
                        }
                        className="flex-1 px-3 py-2 text-xs bg-pink-600 text-white rounded hover:bg-pink-700 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        Apply
                      </button>

                      <button
                        onClick={handleDateRangeClear}
                        className="flex-1 px-3 py-2 text-xs text-gray-700 border border-gray-300 rounded hover:bg-gray-50"
                      >
                        Clear
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Clear date filter button */}
            {hasDateFilter && !showCustomDate && (
              <div className="mt-3 pt-3 border-t border-gray-100">
                <button
                  onClick={handleDateRangeClear}
                  className="w-full px-3 py-2 text-xs text-red-600 hover:bg-red-50 rounded border border-red-200"
                >
                  Clear Date Filter
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    );
  };

  const hasActiveFilters = Object.entries(activeFilters).some(
    ([key, value]) => {
      if (key === "dateRange") {
        return value && value.startDate && value.endDate;
      }
      return Array.isArray(value) ? value.length > 0 : !!value;
    }
  );

  const activeFilterCount = Object.entries(activeFilters).reduce(
    (count, [key, value]) => {
      if (key === "dateRange") {
        return value && value.startDate && value.endDate ? count + 1 : count;
      }
      return count + (Array.isArray(value) ? value.length : value ? 1 : 0);
    },
    0
  );

  // Get icon for filter section
  const getSectionIcon = (filterKey) => {
    const iconMap = {
      status: (
        <svg
          className="w-4 h-4 text-gray-700"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
          />
        </svg>
      ),
      membershipType: (
        <svg
          className="w-4 h-4 text-gray-700"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
          />
        </svg>
      ),
      specialization: (
        <svg
          className="w-4 h-4 text-gray-700"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
          />
        </svg>
      ),
      type: (
        <svg
          className="w-4 h-4 text-gray-700"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
          />
        </svg>
      ),
      language: (
        <svg
          className="w-4 h-4 text-gray-700"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M3 5h12M9 3v2m1.048 9.5A18.022 18.022 0 016.412 9m6.088 9h7M11 21l5-10 5 10M12.751 5C11.783 10.77 8.07 15.61 3 18.129"
          />
        </svg>
      ),
    };
    return iconMap[filterKey];
  };

  return (
    <div className="w-full">
      {/* Search and Filter Button Row */}
      <div className="flex items-center justify-between gap-4">
        {/* Search Input */}
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input
            type="text"
            value={searchTerm}
            onChange={handleSearch}
            placeholder={searchPlaceholder}
            className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
          />

          {searchTerm && (
            <button
              onClick={() => {
                setSearchTerm("");
                onSearchChange?.("");
              }}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
            >
              <X size={18} />
            </button>
          )}
        </div>

        {/* Filter Button and Clear All Button */}
        <div className="flex items-center gap-2">
          {/* Clear All Button - Only show when there are active filters */}
          {hasActiveFilters && (
            <button
              onClick={onClearFilters}
              className="px-4 py-2.5 text-sm text-red-600 hover:text-red-700 hover:bg-red-50 border border-red-200 rounded-lg font-medium whitespace-nowrap transition-colors"
            >
              Clear All
            </button>
          )}

          {/* Filter Button */}
          <button
            onClick={() => setShowFilterPanel(true)}
            className="relative px-6 py-2.5 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 flex items-center gap-2 font-medium text-gray-700 whitespace-nowrap"
          >
            <Filter size={18} />
            Filters
            {activeFilterCount > 0 && (
              <span className="absolute -top-2 -right-2 bg-pink-600 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                {activeFilterCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Filter Panel Overlay */}
      {showFilterPanel && (
        <div className="fixed inset-0 z-50 overflow-hidden">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/50 bg-opacity-50 transition-opacity"
            onClick={() => setShowFilterPanel(false)}
          />

          {/* Filter Panel */}
          <div
            className={`absolute inset-y-0 right-0 flex max-w-full transform transition-transform duration-300 ease-in-out
            ${showFilterPanel ? "translate-x-0" : "translate-x-full"}`}
          >
            <div className="relative w-screen max-w-md">
              <div className="h-full flex flex-col bg-white shadow-xl">
                {/* Panel Header */}
                <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => setShowFilterPanel(false)}
                      className="p-2 hover:bg-gray-100 rounded-full"
                    >
                      <ChevronLeft size={20} />
                    </button>
                    <h2 className="text-lg font-semibold text-gray-900">
                      Filters
                    </h2>
                  </div>
                  <div className="flex items-center gap-2">
                    {activeFilterCount > 0 && (
                      <span className="text-sm text-pink-600 font-medium">
                        {activeFilterCount} applied
                      </span>
                    )}
                  </div>
                </div>

                {/* Panel Content - Scrollable */}
                <div className="flex-1 overflow-y-auto">
                  <div className="px-6 py-4">
                    {/* Type Filter */}
                    {filterOptions.type &&
                      renderFilterSection(
                        "type",
                        filterOptions.type,
                        "Type",
                        getSectionIcon("type")
                      )}

                    {/* Language Filter */}
                    {filterOptions.language &&
                      renderFilterSection(
                        "language",
                        filterOptions.language,
                        "Language",
                        getSectionIcon("language")
                      )}

                    {/* Trainer Filter */}
                    {filterOptions.trainer &&
                      renderFilterSection(
                        "trainer",
                        filterOptions.trainer,
                        "Trainer",
                        getSectionIcon("specialization")
                      )}

                    {/* Date Range Filter - Collapsible */}
                    {renderDateFilterSection()}
                  </div>
                </div>

                {/* Panel Footer */}
                <div className="px-6 py-4 border-t border-gray-200 bg-gray-50">
                  <button
                    onClick={() => setShowFilterPanel(false)}
                    className="w-full py-3 bg-pink-600 text-white font-medium rounded-lg hover:bg-pink-700 transition-colors"
                  >
                    Apply Filters
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FilterBar;
