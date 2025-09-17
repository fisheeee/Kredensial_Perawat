"use client";
import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

export default function TestSubmissions() {
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [filter, setFilter] = useState("all");
  const [sortConfig, setSortConfig] = useState({
    key: "timestamp",
    direction: "desc",
  });
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  const [selectedSubmission, setSelectedSubmission] = useState(null);

  const debugLocalStorage = () => {
    const data = localStorage.getItem("testSubmissions");
    console.log("LocalStorage data:", data);
    if (data) {
      try {
        const parsed = JSON.parse(data);
        console.log("Parsed submissions:", parsed);
      } catch (e) {
        console.error("error parsing localStorage data:", e);
      }
    }
  };

  useEffect(() => {
    const loadSubmissions = () => {
      try {
        const data = JSON.parse(localStorage.getItem("testSubmissions")) || [];
        console.log("Loaded submissions:", data); // Debug log
        // Ensure data has required fields
        const validatedData = data.map((sub) => ({
          id: sub.id || Date.now(),
          userName: sub.userName || "Unknown Nurse",
          userId: sub.userId || "N/A",
          unit: sub.unit || "General",
          score: typeof sub.score === "number" ? sub.score : 0,
          timestamp: sub.timestamp || new Date().toISOString(),
          status: sub.status || "submitted",
          answers: sub.answers || [],
          signature: sub.signature || null,
          questions: sub.questions || [], // Add questions if available
        }));
        setSubmissions(validatedData);
      } catch (error) {
        console.error("Error loading submissions:", error);
      } finally {
        setLoading(false);
      }
    };

    loadSubmissions();
    window.addEventListener("storage", loadSubmissions);
    return () => window.removeEventListener("storage", loadSubmissions);
  }, []);

  // Filter, sort and paginate submissions
  const filteredSubmissions = submissions
    .filter((submission) => {
      const matchesSearch =
        submission.userName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        submission.userId?.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesFilter = filter === "all" || submission.status === filter;
      return matchesSearch && matchesFilter;
    })
    .sort((a, b) => {
      if (a[sortConfig.key] < b[sortConfig.key]) {
        return sortConfig.direction === "asc" ? -1 : 1;
      }
      if (a[sortConfig.key] > b[sortConfig.key]) {
        return sortConfig.direction === "asc" ? 1 : -1;
      }
      return 0;
    });

  const paginatedData = filteredSubmissions.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const totalPages = Math.ceil(filteredSubmissions.length / itemsPerPage);

  const requestSort = (key) => {
    let direction = "asc";
    if (sortConfig.key === key && sortConfig.direction === "asc") {
      direction = "desc";
    }
    setSortConfig({ key, direction });
    setCurrentPage(1);
  };

  const downloadSubmission = (submission) => {
    const doc = new jsPDF();

    // Header
    doc.setFontSize(18);
    doc.setTextColor(40, 53, 147);
    doc.text("Laporan Hasil Ujian Keperawatan", 105, 20, { align: "center" });

    // Exam Info
    doc.setFontSize(12);
    doc.setTextColor(0, 0, 0);
    doc.text(`Nama Perawat: ${submission.userName}`, 14, 40);
    doc.text(`NPK: ${submission.userId}`, 14, 50);
    doc.text(`Unit: ${submission.unit || "-"}`, 14, 60);
    doc.text(
      `Tanggal Ujian: ${new Date(submission.timestamp).toLocaleString(
        "id-ID"
      )}`,
      14,
      70
    );
    doc.text(`Nilai: ${submission.score || "-"}`, 14, 80);

    // Add signature if exists
    if (submission.signature) {
      doc.text("Tanda Tangan:", 14, 100);
      doc.addImage(submission.signature, "PNG", 14, 110, 60, 30);
    }

    doc.save(`hasil-ujian-${submission.userName}.pdf`);
  };

  const getScoreColor = (score) => {
    if (!score) return "bg-gray-100 text-gray-800";
    if (score >= 80) return "bg-green-100 text-green-800";
    if (score >= 60) return "bg-yellow-100 text-yellow-800";
    return "bg-red-100 text-red-800";
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "submitted":
        return "bg-blue-100 text-blue-800";
      case "reviewed":
        return "bg-green-100 text-green-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const handleReview = (submission) => {
    setSelectedSubmission(submission);
  };

  const updateSubmissionStatus = (id, status) => {
    const updated = submissions.map((sub) =>
      sub.id === id ? { ...sub, status } : sub
    );
    setSubmissions(updated);
    localStorage.setItem("testSubmissions", JSON.stringify(updated));
    setSelectedSubmission(null);
  };

  return (
    <div className="min-h-screen flex flex-col bg-white">
      {/* Header */}
      <header className="w-full bg-[#07579A] text-white py-4 px-6 fixed top-0 left-0 flex justify-between items-center shadow-lg z-50">
        <div className="flex items-center">
          <div className="bg-white rounded-lg shadow-lg p-1 max-w-[200px] flex items-center">
            <Image
              src="/Logo rumah sakit St Carolus 3.png"
              alt="RS Carolus"
              width={180}
              height={40}
              priority
            />
          </div>
          <h1 className="text-white text-xl font-bold ml-6">KEPERAWATAN</h1>
        </div>

        <button
          onClick={() => setMenuOpen(!menuOpen)}
          className="sm:hidden text-3xl cursor-pointer focus:outline-none z-50"
        >
          {menuOpen ? "✖" : "☰"}
        </button>

        <nav className="hidden sm:flex space-x-6 text-lg font-semibold">
          <Link href="/dashboard-kepala-unit">
            <button className="hover:underline px-4 text-2xl cursor-pointer">
              Home
            </button>
          </Link>
          <Link href="/profile-kepala-unit">
            <button className="hover:underline px-4 text-2xl cursor-pointer">
              Profile
            </button>
          </Link>
          <Link href="/login-register">
            <button className="hover:underline px-4 text-2xl cursor-pointer">
              Log Out
            </button>
          </Link>
        </nav>
      </header>

      {menuOpen && (
        <div className="absolute top-16 right-0 bg-white shadow-lg rounded-lg w-48 sm:hidden flex flex-col items-start p-4 space-y-3 z-40">
          <Link href="/dashboard-kepala-unit">
            <button
              onClick={() => setMenuOpen(false)}
              className="text-black w-full text-left text-lg hover:bg-gray-200 p-2 rounded cursor-pointer"
            >
              Home
            </button>
          </Link>
          <Link href="/profile-kepala-unit">
            <button
              onClick={() => setMenuOpen(false)}
              className="text-black w-full text-left text-lg hover:bg-gray-200 p-2 rounded cursor-pointer"
            >
              Profile
            </button>
          </Link>
          <Link href="/login-register">
            <button
              onClick={() => setMenuOpen(false)}
              className="text-black w-full text-left text-lg hover:bg-gray-200 p-2 rounded cursor-pointer"
            >
              Log Out
            </button>
          </Link>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-grow bg-gray-50 p-6 mt-[90px]">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8">
            <h1 className="text-3xl font-bold text-gray-800 mb-4 md:mb-0">
              Hasil Ujian Perawat
            </h1>
            <div className="flex flex-col sm:flex-row gap-4 w-full md:w-auto">
              <input
                type="text"
                placeholder="Cari nama atau NPK..."
                className="px-4 py-2 text-black border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 w-full md:w-64"
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setCurrentPage(1);
                }}
              />
              <select
                className="px-4 py-2 text-black border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 cursor-pointer w-full md:w-auto"
                value={filter}
                onChange={(e) => {
                  setFilter(e.target.value);
                  setCurrentPage(1);
                }}
              >
                <option value="all">Semua Status</option>
                <option value="submitted">Terkirim</option>
                <option value="reviewed">Ditinjau</option>
              </select>
            </div>
          </div>

          {loading ? (
            <div className="flex justify-center items-center h-64">
              <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
            </div>
          ) : filteredSubmissions.length === 0 ? (
            <div className="bg-white rounded-lg shadow p-8 text-center">
              <p className="text-gray-600 text-lg">
                {searchTerm
                  ? "Tidak ditemukan hasil yang cocok"
                  : "Belum ada hasil ujian"}
              </p>
            </div>
          ) : (
            <>
              <div className="bg-white rounded-lg shadow overflow-hidden mb-6">
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th
                          className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer"
                          onClick={() => requestSort("userName")}
                        >
                          <div className="flex items-center">
                            Nama Perawat
                            {sortConfig.key === "userName" && (
                              <span className="ml-1">
                                {sortConfig.direction === "asc" ? "↑" : "↓"}
                              </span>
                            )}
                          </div>
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          NPK
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Unit
                        </th>
                        <th
                          className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer"
                          onClick={() => requestSort("score")}
                        >
                          <div className="flex items-center">
                            Nilai
                            {sortConfig.key === "score" && (
                              <span className="ml-1">
                                {sortConfig.direction === "asc" ? "↑" : "↓"}
                              </span>
                            )}
                          </div>
                        </th>
                        <th
                          className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer"
                          onClick={() => requestSort("timestamp")}
                        >
                          <div className="flex items-center">
                            Waktu Submit
                            {sortConfig.key === "timestamp" && (
                              <span className="ml-1">
                                {sortConfig.direction === "asc" ? "↑" : "↓"}
                              </span>
                            )}
                          </div>
                        </th>
                        <th
                          className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer"
                          onClick={() => requestSort("status")}
                        >
                          <div className="flex items-center">
                            Status
                            {sortConfig.key === "status" && (
                              <span className="ml-1">
                                {sortConfig.direction === "asc" ? "↑" : "↓"}
                              </span>
                            )}
                          </div>
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Aksi
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {paginatedData.map((submission, index) => (
                        <tr key={index} className="hover:bg-gray-50">
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex items-center">
                              <div className="flex-shrink-0 h-10 w-10 bg-blue-100 rounded-full flex items-center justify-center">
                                <span className="text-blue-600 font-medium">
                                  {submission.userName?.charAt(0) || "?"}
                                </span>
                              </div>
                              <div className="ml-4">
                                <div className="text-sm font-medium text-gray-900">
                                  {submission.userName || "N/A"}
                                </div>
                                <div className="text-sm text-gray-500">
                                  {submission.userId}
                                </div>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {submission.userId}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {submission.unit || "-"}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span
                              className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${getScoreColor(
                                submission.score
                              )}`}
                            >
                              {submission.score || "N/A"}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {new Date(submission.timestamp).toLocaleString(
                              "id-ID",
                              {
                                day: "numeric",
                                month: "short",
                                year: "numeric",
                                hour: "2-digit",
                                minute: "2-digit",
                              }
                            )}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span
                              className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(
                                submission.status
                              )}`}
                            >
                              {submission.status === "reviewed"
                                ? "Ditinjau"
                                : "Terkirim"}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                            <button
                              onClick={() => downloadSubmission(submission)}
                              className="text-blue-600 hover:text-blue-900 mr-4"
                              title="Unduh PDF"
                            >
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                className="h-5 w-5"
                                viewBox="0 0 20 20"
                                fill="currentColor"
                              >
                                <path
                                  fillRule="evenodd"
                                  d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z"
                                  clipRule="evenodd"
                                />
                              </svg>
                            </button>
                            <button
                              onClick={() => handleReview(submission)}
                              className="text-green-600 hover:text-green-900"
                              title="Tinjau"
                            >
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                className="h-5 w-5"
                                viewBox="0 0 20 20"
                                fill="currentColor"
                              >
                                <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
                              </svg>
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Pagination */}
              <div className="flex items-center justify-between">
                <div className="text-sm text-gray-700">
                  Menampilkan{" "}
                  <span className="font-medium">
                    {(currentPage - 1) * itemsPerPage + 1}
                  </span>{" "}
                  sampai{" "}
                  <span className="font-medium">
                    {Math.min(
                      currentPage * itemsPerPage,
                      filteredSubmissions.length
                    )}
                  </span>{" "}
                  dari{" "}
                  <span className="font-medium">
                    {filteredSubmissions.length}
                  </span>{" "}
                  hasil
                </div>
                <div className="flex space-x-2">
                  <button
                    onClick={() =>
                      setCurrentPage((prev) => Math.max(prev - 1, 1))
                    }
                    disabled={currentPage === 1}
                    className="px-3 py-1 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Sebelumnya
                  </button>
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                    (page) => (
                      <button
                        key={page}
                        onClick={() => setCurrentPage(page)}
                        className={`px-3 py-1 border rounded-md text-sm font-medium ${
                          currentPage === page
                            ? "bg-blue-600 text-white border-blue-600"
                            : "bg-white text-gray-700 border-gray-300 hover:bg-gray-50"
                        }`}
                      >
                        {page}
                      </button>
                    )
                  )}
                  <button
                    onClick={() =>
                      setCurrentPage((prev) => Math.min(prev + 1, totalPages))
                    }
                    disabled={currentPage === totalPages}
                    className="px-3 py-1 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Selanjutnya
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </main>

      {/* Submission Detail Modal */}
      {selectedSubmission && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-auto">
            <div className="p-6">
              <div className="flex justify-between items-start mb-4">
                <h2 className="text-2xl font-bold text-gray-800">
                  Detail Hasil Ujian
                </h2>
                <button
                  onClick={() => setSelectedSubmission(null)}
                  className="text-gray-500 hover:text-gray-700"
                >
                  ✕
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                <div>
                  <h3 className="font-semibold text-lg mb-2">
                    Informasi Perawat
                  </h3>
                  <div className="space-y-2">
                    <p>
                      <span className="font-medium">Nama:</span>{" "}
                      {selectedSubmission.userName}
                    </p>
                    <p>
                      <span className="font-medium">NPK:</span>{" "}
                      {selectedSubmission.userId}
                    </p>
                    <p>
                      <span className="font-medium">Unit:</span>{" "}
                      {selectedSubmission.unit || "-"}
                    </p>
                  </div>
                </div>
                <div>
                  <h3 className="font-semibold text-lg mb-2">
                    Informasi Ujian
                  </h3>
                  <div className="space-y-2">
                    <p>
                      <span className="font-medium">Tanggal:</span>{" "}
                      {new Date(selectedSubmission.timestamp).toLocaleString(
                        "id-ID"
                      )}
                    </p>
                    <p>
                      <span className="font-medium">Status:</span>
                      <span
                        className={`ml-2 px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(
                          selectedSubmission.status
                        )}`}
                      >
                        {selectedSubmission.status === "reviewed"
                          ? "Ditinjau"
                          : "Terkirim"}
                      </span>
                    </p>
                    <p>
                      <span className="font-medium">Nilai:</span>
                      <span
                        className={`ml-2 px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${getScoreColor(
                          selectedSubmission.score
                        )}`}
                      >
                        {selectedSubmission.score || "N/A"}
                      </span>
                    </p>
                  </div>
                </div>
              </div>

              {selectedSubmission.signature && (
                <div className="mb-6">
                  <h3 className="font-semibold text-lg mb-2">Tanda Tangan</h3>
                  <Image
                    src={selectedSubmission.signature}
                    alt="Tanda tangan"
                    className="border p-2 max-w-xs"
                  />
                </div>
              )}

              <div className="mb-6">
                <h3 className="font-semibold text-lg mb-2">Jawaban</h3>
                <div className="space-y-4">
                  {selectedSubmission.answers?.map((answer, index) => (
                    <div key={index} className="border-b pb-4">
                      <h4 className="font-medium mb-1">
                        Pertanyaan {index + 1}
                      </h4>
                      <p className="text-gray-600 mb-2">
                        {selectedSubmission.questions?.[index]?.pertanyaan ||
                          "Pertanyaan tidak tersedia"}
                      </p>
                      <p className="bg-gray-50 p-2 rounded">
                        <span className="font-medium">Jawaban:</span>{" "}
                        {Array.isArray(answer) ? answer.join(", ") : answer}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex justify-end space-x-3">
                <button
                  onClick={() => downloadSubmission(selectedSubmission)}
                  className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                >
                  Unduh PDF
                </button>
                {selectedSubmission.status !== "reviewed" && (
                  <button
                    onClick={() =>
                      updateSubmissionStatus(selectedSubmission.id, "reviewed")
                    }
                    className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
                  >
                    Tandai Sudah Ditinjau
                  </button>
                )}
                <button
                  onClick={() => setSelectedSubmission(null)}
                  className="px-4 py-2 bg-gray-200 text-gray-800 rounded hover:bg-gray-300"
                >
                  Tutup
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="bg-[#07579A] text-white text-center text-xl p-4 shadow-lg">
        &copy; Keperawatan 2024 - SIRS
      </footer>
    </div>
  );
}
