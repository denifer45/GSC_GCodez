// import { useState, useEffect } from "react";
// import { Search, Filter } from "lucide-react";

// const StudentsTable = ({ students, onExport }) => {
//   const [filteredStudents, setFilteredStudents] = useState([]);
//   const [filters, setFilters] = useState({
//     search: "",
//     category: "",
//     courseType: "",
//     paymentType: "",
//   });

//   // Sample data structure - replace with your actual data
//   const sampleStudents = [
//     {
//       id: 1,
//       name: "John Doe",
//       courseName: "React Masterclass",
//       category: "Programming",
//       paymentType: "paid",
//       enrollmentDate: "2024-01-15",
//     },
//     {
//       id: 2,
//       name: "Jane Smith",
//       courseName: "JavaScript Basics",
//       category: "Programming",
//       paymentType: "free",
//       enrollmentDate: "2024-02-01",
//     },
//     {
//       id: 3,
//       name: "Mike Johnson",
//       courseName: "UI/UX Design",
//       category: "Design",
//       paymentType: "paid",
//       enrollmentDate: "2024-01-20",
//     },
//   ];

//   // Initialize with sample data or prop data
//   useEffect(() => {
//     setFilteredStudents(students || sampleStudents);
//   }, [students]);

//   // Apply filters
//   useEffect(() => {
//     let result = students || sampleStudents;

//     if (filters.search) {
//       const searchLower = filters.search.toLowerCase();
//       result = result.filter(
//         (student) =>
//           student.name.toLowerCase().includes(searchLower) ||
//           student.courseName.toLowerCase().includes(searchLower)
//       );
//     }

//     if (filters.category) {
//       result = result.filter(
//         (student) => student.category === filters.category
//       );
//     }

//     if (filters.paymentType) {
//       result = result.filter(
//         (student) => student.paymentType === filters.paymentType
//       );
//     }

//     setFilteredStudents(result);
//   }, [filters, students]);

//   const handleFilterChange = (filterName, value) => {
//     setFilters((prev) => ({
//       ...prev,
//       [filterName]: value,
//     }));
//   };

//   const clearFilters = () => {
//     setFilters({
//       search: "",
//       category: "",
//       courseType: "",
//       paymentType: "",
//     });
//   };

//   // Get unique categories for filter dropdown
//   const categories = [
//     ...new Set((students || sampleStudents).map((student) => student.category)),
//   ];
//   const paymentTypes = [
//     ...new Set(
//       (students || sampleStudents).map((student) => student.paymentType)
//     ),
//   ];

//   return (
//     <div className="space-y-6">
//       {/* Filters Section */}
//       <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100">
//         <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center justify-between mb-4">
//           <h3 className="text-lg font-semibold text-gray-900">Filters</h3>
//           <div className="flex gap-3">
//             <button
//               onClick={clearFilters}
//               className="px-4 py-2 text-sm text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
//             >
//               Clear Filters
//             </button>
//           </div>
//         </div>

//         <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-7">
//           {/* Search Filter */}
//           <div className="relative">
//             <Search className="absolute left-2 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
//             <input
//               type="text"
//               placeholder="Search students..."
//               value={filters.search}
//               onChange={(e) => handleFilterChange("search", e.target.value)}
//               className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-transparent"
//             />
//           </div>

//           {/* Category Filter */}
//           <select
//             value={filters.category}
//             onChange={(e) => handleFilterChange("category", e.target.value)}
//             className="w-full px-4 py-2  border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-transparent"
//           >
//             <option value="">All Categories</option>
//             {categories.map((category) => (
//               <option key={category} value={category}>
//                 {category}
//               </option>
//             ))}
//           </select>
//         </div>
//       </div>

//       {/* Students Table */}
//       <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
//         <div className="overflow-x-auto">
//           <table className="min-w-full divide-y divide-gray-200">
//             <thead className="bg-gray-50">
//               <tr>
//                 <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                   Student Name
//                 </th>

//                 <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                   Course Name
//                 </th>
//                 <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                   Category
//                 </th>
//                 <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                   Free/Paid
//                 </th>
//               </tr>
//             </thead>
//             <tbody className="bg-white divide-y divide-gray-200">
//               {filteredStudents.map((student) => (
//                 <tr
//                   key={student.id}
//                   className="hover:bg-gray-50 transition-colors"
//                 >
//                   <td className="px-6 py-4 whitespace-nowrap">
//                     <div className="text-sm font-medium text-gray-900">
//                       {student.name}
//                     </div>
//                   </td>

//                   <td className="px-6 py-4 whitespace-nowrap">
//                     <div className="text-sm text-gray-900">
//                       {student.courseName}
//                     </div>
//                   </td>
//                   <td className="px-6 py-4 whitespace-nowrap">
//                     <span className="inline-flex px-2 py-1 text-xs font-semibold text-blue-800 bg-blue-100 rounded-full">
//                       {student.category}
//                     </span>
//                   </td>
//                   <td className="px-6 py-4 whitespace-nowrap">
//                     <span
//                       className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
//                         student.paymentType === "paid"
//                           ? "bg-green-100 text-green-800"
//                           : "bg-orange-100 text-orange-800"
//                       }`}
//                     >
//                       {student.paymentType}
//                     </span>
//                   </td>
//                 </tr>
//               ))}
//             </tbody>
//           </table>
//         </div>

//         {/* Empty State */}
//         {filteredStudents.length === 0 && (
//           <div className="text-center py-12">
//             <Filter className="w-12 h-12 text-gray-400 mx-auto mb-4" />
//             <h3 className="text-lg font-semibold text-gray-900 mb-2">
//               No students found
//             </h3>
//             <p className="text-gray-600">
//               Try adjusting your filters or search terms
//             </p>
//           </div>
//         )}
//       </div>
//     </div>
//   );
// };

// export default StudentsTable;
