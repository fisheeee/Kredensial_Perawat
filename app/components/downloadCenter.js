"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

const FileIcons = {
  pdf: (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 384 512"
      className="w-6 h-6 fill-red-500"
    >
      <path d="M181.9 256.1c-5-16-4.9-46.9-2-46.9 8.4 0 7.6 36.9 2 46.9zm-1.7 47.2c-7.7 20.2-17.3 43.3-28.4 62.7 18.3-7 39-17.2 62.9-21.9-12.7-9.6-24.9-23.4-34.5-40.8zM86.1 428.1c0 .8 13.2-5.4 34.9-40.2-6.7 6.3-29.1 24.5-34.9 40.2zM248 160h136v328c0 13.3-10.7 24-24 24H24c-13.3 0-24-10.7-24-24V24C0 10.7 10.7 0 24 0h200v136c0 13.3 10.7 24 24 24zm-8 171.8c-20-12.2-33.3-29-42.7-53.8 4.5-18.5 11.6-46.6 6.2-64.2-4.7-29.4-42.4-26.5-47.8-6.8-5 18.3-.4 44.1 8.1 77-11.6 27.6-28.7 64.6-40.8 85.8-.1 0-.1.1-.2.1-27.1 13.9-73.6 44.5-54.5 68 5.6 6.9 16 10 21.5 10 17.9 0 35.7-18 61.1-61.8 25.8-8.5 54.1-19.1 79-23.2 21.7 11.8 47.1 19.5 64 19.5 29.2 0 31.2-30 19.7-43.4-13.9-16.3-54-31.7-89-9.4zm-97.9 61.7c-13.3 26.1-36.7 61.4-52 61.4-3.4 0-6.2-2.8-4.9-7.6 4.5-17.2 30.8-62.2 48.4-77.6 7.2 17.1 8.5 19.8 8.5 23.8zM376.6 0H248v136h136V0zM96 392.6c-4.1 8.7-6.5 15.5-6.5 19.4 0 9.7 19.7 13.4 31.5-9.1 12.5-23.6 12.9-29.5 6.5-33.4-1.8-1.1-4.2-1.6-6.9-1.6-6.2 0-13 3.8-24.6 24.7z" />
    </svg>
  ),
  docx: (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 384 512"
      className="w-6 h-6 fill-blue-500"
    >
      <path d="M224 136V0H24C10.7 0 0 10.7 0 24v464c0 13.3 10.7 24 24 24h336c13.3 0 24-10.7 24-24V160H248c-13.2 0-24-10.8-24-24zm57.1 120H305c7.7 0 13.4 7.1 11.7 14.7l-38 168c-1.2 5.5-6.1 9.3-11.7 9.3h-38c-5.5 0-10.3-3.8-11.6-9.1-25.8-103.5-20.8-81.2-25.6-110.5h-.5c-1.1 14.3-2.4 17.4-25.6 110.5-1.3 5.3-6.1 9.1-11.6 9.1H117c-5.6 0-10.5-3.9-11.7-9.4l-37.8-168c-1.7-7.5 4-14.6 11.7-14.6h24.5c5.7 0 10.7 4 11.8 9.7 15.6 78 20.1 109.5 21 122.2 1.6-10.2 7.3-32.7 29.4-122.7 1.3-5.4 6.1-9.1 11.7-9.1h29.1c5.6 0 10.4 3.8 11.7 9.2 24 100.4 28.8 124 29.6 129.4-.2-11.2-2.6-17.8 21.6-129.2 1-5.6 5.9-9.5 11.5-9.5zM384 121.9v6.1H256V0h6.1c6.4 0 12.5 2.5 17 7l97.9 98c4.5 4.5 7 10.6 7 16.9z" />
    </svg>
  ),
  xlsx: (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 384 512"
      className="w-6 h-6 fill-green-600"
    >
      <path d="M224 136V0H24C10.7 0 0 10.7 0 24v464c0 13.3 10.7 24 24 24h336c13.3 0 24-10.7 24-24V160H248c-13.2 0-24-10.8-24-24zm60.1 106.5L224 336l60.1 93.5c5.1 8-.6 18.5-10.1 18.5h-34.9c-4.4 0-8.5-2.4-10.6-6.3C208.9 405.5 192 373 192 373c-6.4 14.8-10 20-36.6 68.8-2.1 3.9-6.1 6.3-10.5 6.3H110c-9.5 0-15.2-10.5-10.1-18.5l60.1-93.5-60.1-93.5c-5.1-8 .6-18.5 10.1-18.5h34.8c4.4 0 8.5 2.4 10.6 6.3 26.1 48.8 20 33.6 36.6 68.5 0 0 6.1-11.7 36.6-68.5 2.1-3.9 6.2-6.3 10.6-6.3H274c9.5-.1 15.2 10.4 10.1 18.4zM384 121.9v6.1H256V0h6.1c6.4 0 12.5 2.5 17 7l97.9 98c4.5 4.5 7 10.6 7 16.9z" />
    </svg>
  ),
  ppt: (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 384 512"
      className="w-6 h-6 fill-orange-500"
    >
      <path d="M272 384h-96c-8.8 0-16 7.2-16 16v16c0 8.8 7.2 16 16 16h96c8.8 0 16-7.2 16-16v-16c0-8.8-7.2-16-16-16zm-32-96c8.8 0 16-7.2 16-16v-80c0-8.8-7.2-16-16-16h-48v112h48zM224 136V0H24C10.7 0 0 10.7 0 24v464c0 13.3 10.7 24 24 24h336c13.3 0 24-10.7 24-24V160H248c-13.2 0-24-10.8-24-24zm57.1 120H305c7.7 0 13.4 7.1 11.7 14.7l-38 168c-1.2 5.5-6.1 9.3-11.7 9.3h-38c-5.5 0-10.3-3.8-11.6-9.1-25.8-103.5-20.8-81.2-25.6-110.5h-.5c-1.1 14.3-2.4 17.4-25.6 110.5-1.3 5.3-6.1 9.1-11.6 9.1H117c-5.6 0-10.5-3.9-11.7-9.4l-37.8-168c-1.7-7.5 4-14.6 11.7-14.6h24.5c5.7 0 10.7 4 11.8 9.7 15.6 78 20.1 109.5 21 122.2 1.6-10.2 7.3-32.7 29.4-122.7 1.3-5.4 6.1-9.1 11.7-9.1h29.1c5.6 0 10.4 3.8 11.7 9.2 24 100.4 28.8 124 29.6 129.4-.2-11.2-2.6-17.8 21.6-129.2 1-5.6 5.9-9.5 11.5-9.5zM384 121.9v6.1H256V0h6.1c6.4 0 12.5 2.5 17 7l97.9 98c4.5 4.5 7 10.6 7 16.9z" />
    </svg>
  ),
  txt: (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 384 512"
      className="w-6 h-6 fill-gray-500"
    >
      <path d="M224 136V0H24C10.7 0 0 10.7 0 24v464c0 13.3 10.7 24 24 24h336c13.3 0 24-10.7 24-24V160H248c-13.2 0-24-10.8-24-24zm-96 144c0 4.4-3.6 8-8 8h-8c-4.4 0-8-3.6-8-8v-64c0-4.4 3.6-8 8-8h8c4.4 0 8 3.6 8 8v64zm64 0c0 4.4-3.6 8-8 8h-8c-4.4 0-8-3.6-8-8v-64c0-4.4 3.6-8 8-8h8c4.4 0 8 3.6 8 8v64zm80-72v64c0 4.4-3.6 8-8 8h-8c-4.4 0-8-3.6-8-8v-64c0-4.4 3.6-8 8-8h8c4.4 0 8 3.6 8 8zm96 72c0 4.4-3.6 8-8 8h-8c-4.4 0-8-3.6-8-8v-64c0-4.4 3.6-8 8-8h8c4.4 0 8 3.6 8 8v64zm64 0c0 4.4-3.6 8-8 8h-8c-4.4 0-8-3.6-8-8v-64c0-4.4 3.6-8 8-8h8c4.4 0 8 3.6 8 8v64zm-16-136H272v-32h96v32zm0-64H272v-32h96v32zm0-64H272V0h6.1c6.4 0 12.5 2.5 17 7l97.9 98c4.5 4.5 7 10.6 7 16.9V48h-32z" />
    </svg>
  ),
  img: (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 384 512"
      className="w-6 h-6 fill-purple-500"
    >
      <path d="M369.9 97.9L286 14C277 5 264.8-.1 252.1-.1H48C21.5 0 0 21.5 0 48v416c0 26.5 21.5 48 48 48h288c26.5 0 48-21.5 48-48V131.9c0-12.7-5.1-25-14.1-34zM332.1 128H256V51.9l76.1 76.1zM48 464V48h160v104c0 13.3 10.7 24 24 24h104v288H48zm32-48h224V288l-23.5-23.5c-4.7-4.7-12.3-4.7-17 0L176 352l-39.5-39.5c-4.7-4.7-12.3-4.7-17 0L80 352v64zm48-240c-26.5 0-48 21.5-48 48s21.5 48 48 48 48-21.5 48-48-21.5-48-48-48z" />
    </svg>
  ),
  zip: (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 384 512"
      className="w-6 h-6 fill-yellow-500"
    >
      <path d="M224 136V0H24C10.7 0 0 10.7 0 24v464c0 13.3 10.7 24 24 24h336c13.3 0 24-10.7 24-24V160H248c-13.2 0-24-10.8-24-24zm-64 268c0 6.6-5.4 12-12 12H108c-6.6 0-12-5.4-12-12v-8c0-6.6 5.4-12 12-12h40c6.6 0 12 5.4 12 12v8zm0-64c0 6.6-5.4 12-12 12H108c-6.6 0-12-5.4-12-12v-8c0-6.6 5.4-12 12-12h40c6.6 0 12 5.4 12 12v8zm0-72v8c0 6.6-5.4 12-12 12H108c-6.6 0-12-5.4-12-12v-8c0-6.6 5.4-12 12-12h40c6.6 0 12 5.4 12 12zm96 114.1c0 19.8-16 35.9-35.9 35.9H160v-96h60.1c19.8 0 35.9 16 35.9 35.9V354zm64-192.1H256V160h64v1.9zm0 32H256v32h64v-32zm0 32H256v32h64v-32zm0 32H256v32h64v-32zm0 32H256v32h64v-32zm0 32H256v32h64v-32zm0 32H256v32h64v-32zm-96-96v96h-32v-96h32zm64 128H256v32h64v-32zm0-160H256v32h64v-32zm0-32H256v32h64v-32z" />
    </svg>
  ),
  default: (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 384 512"
      className="w-6 h-6 fill-gray-400"
    >
      <path d="M224 136V0H24C10.7 0 0 10.7 0 24v464c0 13.3 10.7 24 24 24h336c13.3 0 24-10.7 24-24V160H248c-13.2 0-24-10.8-24-24zm160-14.1v6.1H256V0h6.1c6.4 0 12.5 2.5 17 7l97.9 98c4.5 4.5 7 10.6 7 16.9z" />
    </svg>
  ),
};

export default function DownloadCenter({ onClose }) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [newFile, setNewFile] = useState({
    displayName: "",
    category: "guidelines",
    file: null,
  });
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    pages: 1,
  });

  const API_BASE =
    process.env.NODE_ENV === "development"
      ? "http://localhost:5000/api"
      : "/api";

  // Fetch files from API
  useEffect(() => {
    const fetchFiles = async () => {
      try {
        setLoading(true);
        const queryParams = new URLSearchParams({
          category: activeTab === "all" ? "" : activeTab,
          search: searchTerm,
          page: pagination.page,
          limit: pagination.limit,
        });

        const response = await fetch(`${API_BASE}/files?${queryParams}`, {
          headers: {
            "Authorization": `Bearer ${localStorage.getItem("token")}`,
          }
        });

        if (response.status === 401) {
          router.push("/");
          return
        }

        if (!response.ok) {
          throw new Error("Failed to fetch files");
        }

        const data = await response.json();

        if (data.success) {
          setFiles(data.data.files);
          setPagination({
            ...pagination,
            total: data.data.pagination.total,
            pages: data.data.pagination.pages,
          });
        } else {
          setError(data.message || "Failed to fetch files");
        }
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchFiles();
  }, [activeTab, searchTerm, pagination.page]);

  const filteredFiles = files.filter((file) => {
    const matchesCategory = activeTab === "all" || file.category === activeTab;
    const matchesSearchTerm = file.displayName
      .toLowerCase()
      .includes(searchTerm.toLowerCase());
    return matchesCategory && matchesSearchTerm;
  });

  const handleDownload = async (fileName, originalName) => {
    try {
      const response = await fetch(`${API_BASE}/files/download/${fileName}`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      });

      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = originalName;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      } else {
        const errorData = await response.json();
        setError(errorData.message || "Download failed");
      }
    } catch (err) {
      setError(err.message);
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setNewFile({
        ...newFile,
        file,
      });
    }
  };

  const handleUpload = async () => {
    if (!newFile.displayName || !newFile.file) return;

    try {
      const formData = new FormData();
      formData.append("file", newFile.file);
      formData.append("displayName", newFile.displayName);
      formData.append("category", newFile.category);

      const response = await fetch(`${API_BASE}/files`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: formData,
      });

      const data = await response.json();

      if (data.success) {
        // Refresh the file list
        setFiles([data.data, ...files]);
        setShowUploadModal(false);
        setNewFile({
          displayName: "",
          category: "guidelines",
          file: null,
        });
      } else {
        setError(data.message || "Upload failed");
      }
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async (fileId) => {
    if (!confirm("Are you sure you want to delete this file?")) return;

    try {
      const response = await fetch(`${API_BASE}/files/${fileId}`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      });

      const data = await response.json();

      if (data.success) {
        setFiles(files.filter((file) => file._id !== fileId));
      } else {
        setError(data.message || "Delete failed");
      }
    } catch (err) {
      setError(err.message);
    }
  };

  const handlePageChange = (newPage) => {
    setPagination({ ...pagination, page: newPage });
  };

  return (
    <div className="min-h-screen flex flex-col bg-gray-100">
      <header className="w-full bg-[#07579A] text-white py-4 px-6 fixed top-0 left-0 flex justify-between items-center shadow-lg z-50">
        <div className="flex items-center">
          <div className="bg-white rounded-lg shadow-lg p-1 max-w-[200px] flex items-center">
            <img
              src="/Logo rumah sakit St Carolus 3.png"
              alt="RS Carolus"
              className="h-10 object-contain"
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
          <Link
            href="/dashboard-kepala-unit"
            className="hover:underline px-4 text-2xl"
          >
            Home
          </Link>
          <Link
            href="/profile-kepala-unit"
            className="hover:underline px-4 text-2xl"
          >
            Profile
          </Link>
          <Link
            href="/login-register"
            className="hover:underline px-4 text-2xl"
          >
            Log Out
          </Link>
        </nav>
      </header>

      {/* Mobile Menu */}
      {menuOpen && (
        <div className="fixed top-16 right-0 bg-white shadow-lg rounded-lg w-48 sm:hidden flex flex-col items-start p-4 space-y-3 z-40">
          <Link
            href="/dashboard-kepala-unit"
            className="text-black hover:bg-gray-200 p-2 w-full text-left"
          >
            Home
          </Link>
          <Link
            href="/profile-kepala-unit"
            className="text-black hover:bg-gray-200 p-2 w-full text-left"
          >
            Profile
          </Link>
          <Link
            href="/login-register"
            className="text-black hover:bg-gray-200 p-2 w-full text-left"
          >
            Log Out
          </Link>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-grow pt-32 px-6 max-w-6xl mx-auto w-full">
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex justify-between items-center mb-6">
            <h1 className="text-2xl font-bold text-gray-800">
              Download Center
            </h1>
            {onClose && (
              <button
                onClick={onClose}
                className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors cursor-pointer"
                aria-label="Close modal"
              >
                &times;
              </button>
            )}
          </div>

          {/* Admin upload button - you'll need to implement role checking */}
          {true && (
            <div className="flex justify-end mb-4">
              <button
                onClick={() => setShowUploadModal(true)}
                className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors cursor-pointer"
              >
                + Upload File
              </button>
            </div>
          )}

          <div className="flex flex-col md:flex-row gap-4 mb-6">
            <input
              type="text"
              placeholder="Search documents..."
              className="px-4 py-2 text-black border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 w-full md:w-64"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />

            <div className="flex space-x-2 overflow-x-auto pb-2">
              {["all", "guidelines", "templates", "references"].map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`px-4 py-2 rounded-md whitespace-nowrap text-black cursor-pointer ${
                    activeTab === tab ? "bg-blue-600 text-white" : "bg-gray-200"
                  }`}
                >
                  {tab.charAt(0).toUpperCase() + tab.slice(1)}
                </button>
              ))}
            </div>
          </div>

          {loading && <div className="text-center py-8">Loading files...</div>}
          {error && (
            <div className="text-center py-8 text-red-500">Error: {error}</div>
          )}

          {!loading && !error && (
            <>
              <div className="space-y-3">
                {filteredFiles.length > 0 ? (
                  filteredFiles.map((file) => (
                    <div
                      key={file._id}
                      className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50 transition-colors"
                    >
                      <div className="flex items-center gap-4">
                        <span className="text-2xl">
                          {FileIcons[file.fileType] || FileIcons.default}
                        </span>
                        <div>
                          <p className="font-medium text-black">
                            {file.displayName}
                          </p>
                          <p className="text-sm text-gray-500">
                            {file.category} • {file.sizeFormatted} •{" "}
                            {file.downloadCount} downloads
                          </p>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() =>
                            handleDownload(file.fileName, file.originalName)
                          }
                          className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors cursor-pointer"
                        >
                          Download
                        </button>
                        {/* Admin delete button - implement role checking */}
                        {true && (
                          <button
                            onClick={() => handleDelete(file._id)}
                            className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors cursor-pointer"
                          >
                            Delete
                          </button>
                        )}
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    No files found matching your criteria
                  </div>
                )}
              </div>

              {/* Pagination controls */}
              {pagination.pages > 1 && (
                <div className="flex justify-center mt-6">
                  <div className="flex space-x-2">
                    {Array.from(
                      { length: pagination.pages },
                      (_, i) => i + 1
                    ).map((pageNum) => (
                      <button
                        key={pageNum}
                        onClick={() => handlePageChange(pageNum)}
                        className={`px-4 py-2 rounded-md ${
                          pagination.page === pageNum
                            ? "bg-blue-600 text-white"
                            : "bg-gray-200"
                        }`}
                      >
                        {pageNum}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </main>

      {/* Upload Modal */}
      {showUploadModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg shadow-lg w-full max-w-md">
            <h2 className="text-xl font-bold text-gray-800 mb-4">
              Upload New File
            </h2>

            <div className="space-y-4">
              <div>
                <label className="block text-gray-700 mb-1">File Name</label>
                <input
                  type="text"
                  className="w-full px-4 py-2 border rounded-lg text-black"
                  value={newFile.displayName}
                  onChange={(e) =>
                    setNewFile({ ...newFile, displayName: e.target.value })
                  }
                  placeholder="Enter file name"
                />
              </div>

              <div>
                <label className="block text-gray-700 mb-1">Category</label>
                <select
                  className="w-full px-4 py-2 border rounded-lg text-black"
                  value={newFile.category}
                  onChange={(e) =>
                    setNewFile({ ...newFile, category: e.target.value })
                  }
                >
                  <option value="guidelines">Guidelines</option>
                  <option value="templates">Templates</option>
                  <option value="references">References</option>
                </select>
              </div>

              <div>
                <label className="block text-gray-700 mb-1">Select File</label>
                <input
                  type="file"
                  className="w-full px-4 py-2 border rounded-lg text-black cursor-pointer"
                  onChange={handleFileChange}
                />
                {newFile.file && (
                  <p className="text-sm text-gray-500 mt-1">
                    Selected: {newFile.file.name}
                  </p>
                )}
              </div>
            </div>

            <div className="flex justify-end gap-3 mt-6">
              <button
                onClick={() => setShowUploadModal(false)}
                className="px-4 py-2 bg-gray-300 text-gray-800 rounded-md hover:bg-gray-400 cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleUpload}
                className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 cursor-pointer"
                disabled={!newFile.displayName || !newFile.file}
              >
                Upload
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
