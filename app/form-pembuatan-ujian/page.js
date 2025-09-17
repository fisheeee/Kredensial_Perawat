"use client";
import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

const apiHelper = {
  uploadImage: async (file) => {
    const formData = new FormData();
    formData.append("image", file);

    const response = await fetch(`${API_BASE_URL}/upload-image`, {
      method: "POST",
      body: formData,
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || "Failed to upload image");
    }

    const result = await response.json();
    return result.imageUrl;
  },

  // createQuestion: async (questionData) => {
  //   try {
  //     const requestBody = {
  //       question: questionData.pertanyaan,
  //       options: questionData.pilihan,
  //       correctAnswer: questionData.jawabanBenar,
  //       category: questionData.kategori,
  //       difficulty: questionData.tingkatKesulitan,

  //       pertanyaan: questionData.pertanyaan,
  //       pilihan: questionData.pilihan,
  //       jawabanBenar: questionData.jawabanBenar,
  //       kategori: questionData.kategori,
  //       tingkatKesulitan: questionData.tingkatKesulitan,

  //       type: questionData.type,
  //       image: questionData.image || null,
  //       createdBy: "current-user-id", // Replace with actual user ID
  //     };

  //     if (
  //       questionData.type === "multiple-choice" ||
  //       questionData.type === "checkbox"
  //     ) {
  //       if (!questionData.pilihan || questionData.pilihan.length < 2) {
  //         throw new Error(
  //           "Multiple-choice questions require at least 2 options"
  //         );
  //       }
  //       if (!questionData.jawabanBenar) {
  //         throw new Error("Please select a correct answer");
  //       }

  //       requestBody.options = questionData.pilihan;
  //       requestBody.correctAnswer = questionData.jawabanBenar;
  //     }

  //     console.log("Sending question data:", requestBody);

  //     const response = await fetch(`${API_BASE_URL}/questions`, {
  //       method: "POST",
  //       headers: {
  //         "Content-Type": "application/json",
  //         Authorization: `Bearer ${localStorage.getItem("authToken")}`,
  //       },
  //       body: JSON.stringify(requestBody),
  //     });

  //     if (!response.ok) {
  //       const errorData = await response.json();
  //       console.error("Server response:", errorData);
  //       throw new Error(errorData.message || "Failed to create question");
  //     }

  //     return await response.json();
  //   } catch (error) {
  //     console.error("Network error:", error);
  //     throw error;
  //   }
  // },

  createQuestion: async (questionData) => {
    try {
      const requestBody = {
        // Required fields
        pertanyaan: questionData.pertanyaan,
        type: questionData.type,

        // Conditional fields
        ...(questionData.pilihan && { pilihan: questionData.pilihan }),
        ...(questionData.jawabanBenar && {
          jawabanBenar: questionData.jawabanBenar,
        }),

        // Optional fields
        kategori: questionData.kategori || "Other",
        tingkatKesulitan: questionData.tingkatKesulitan || "Medium",
        image: questionData.image || null,
      };

      console.log("Final request payload:", requestBody);

      const response = await fetch(`${API_BASE_URL}/questions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("authToken")}`,
        },
        body: JSON.stringify(requestBody),
      });

      const responseData = await response.json();

      if (!response.ok) {
        throw new Error(
          responseData.message || `Server error: ${response.status}`
        );
      }

      return responseData;
    } catch (error) {
      console.error("API Error:", {
        message: error.message,
        request: questionData,
        response: error.response,
      });
      throw error;
    }
  },

  getQuestions: async (filters = {}) => {
    const queryParams = new URLSearchParams();
    if (filters.type) queryParams.append("type", filters.type);
    if (filters.search) queryParams.append("search", filters.search);
    if (filters.page) queryParams.append("page", filters.page);
    if (filters.limit) queryParams.append("limit", filters.limit);

    const response = await fetch(`${API_BASE_URL}/questions?${queryParams}`);

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || "Failed to fetch questions");
    }

    const result = await response.json();
    return result;
  },

  deleteQuestion: async (id) => {
    const response = await fetch(`${API_BASE_URL}/questions/${id}`, {
      method: "DELETE",
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || "Failed to delete question");
    }

    return response.json();
  },

  reorderQuestions: async (questionIds) => {
    const response = await fetch(`${API_BASE_URL}/questions-reorder`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ questionIds }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || "Failed to reorder questions");
    }

    return response.json();
  },

  createExam: async (examData) => {
    const questionIds = examData.questions?.map((q) => q.id) || [];

    const response = await fetch(`${API_BASE_URL}/exams`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        title: examData.title || `Exam ${new Date().toLocaleDateString()}`,
        description: examData.description || "Created from question builder",
        questionIds: questionIds,
        settings: {
          timeLimit: examData.settings?.timeLimit || null,
          shuffleQuestions: examData.settings?.shuffleQuestions || false,
          showResults: examData.settings?.showResults !== false,
          allowReview: examData.settings?.allowReview !== false,
          passingScore: examData.settings?.passingScore || 70,
          maxAttempts: examData.settings?.maxAttempts || 1,
        },
      }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || "Failed to create exam");
    }

    const result = await response.json();
    return result.exam;
  },

  getExams: async (filters = {}) => {
    const queryParams = new URLSearchParams();
    if (filters.status) queryParams.append("status", filters.status);
    if (filters.search) queryParams.append("search", filters.search);
    if (filters.page) queryParams.append("page", filters.page);
    if (filters.limit) queryParams.append("limit", filters.limit);

    const response = await fetch(`${API_BASE_URL}/exams?${queryParams}`);

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || "Failed to fetch exams");
    }

    return response.json();
  },

  publishExam: async (examId) => {
    const response = await fetch(`${API_BASE_URL}/exams/${examId}/publish`, {
      method: "PUT",
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || "Failed to publish exam");
    }

    return response.json();
  },

  getStats: async () => {
    const response = await fetch(`${API_BASE_URL}/stats/overview`);

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || "Failed to fetch statistics");
    }

    return response.json();
  },
};

function SortableItem({ id, question, index, onDelete }) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 999 : "auto",
    position: "relative",
  };

  return (
    <div
      ref={setNodeRef}
      {...attributes}
      {...listeners}
      style={style}
      className={`border p-2 mb-2 bg-white rounded shadow relative ${
        isDragging ? "shadow-lg opacity-90" : ""
      }`}
    >
      <button
        onClick={() => onDelete(id)}
        className="absolute top-2 right-2 text-red-600 hover:text-red-800 text-sm cursor-pointer"
      >
        ✖
      </button>
      <p className="text-blue-700 font-bold mb-1">Soal {index + 1}</p>
      <p className="text-black text-lg font-semibold">{question.pertanyaan}</p>

      {question.image && (
        <img
          src={question.image}
          alt="Gambar Pertanyaan"
          className="max-h-32 mt-2 object-contain"
        />
      )}

      {(question.type === "multiple-choice" ||
        question.type === "checkbox") && (
        <div className="mt-2 space-y-1">
          {question.pilihan.map((opt, idx) => (
            <label
              key={`${id}-${idx}`}
              className="flex items-center space-x-2 text-gray-700"
            >
              {question.type === "multiple-choice" ? (
                <input type="radio" name={`soal-${id}`} disabled />
              ) : (
                <input type="checkbox" name={`soal-${id}-${idx}`} disabled />
              )}
              <span>{opt}</span>
            </label>
          ))}
        </div>
      )}
    </div>
  );
}

export default function FormPembuatanUjian() {
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const [pertanyaan, setPertanyaan] = useState("");
  const [type, setType] = useState("short-answer");
  const [pilihan, setPilihan] = useState([""]);
  const [jawabanBenar, setJawabanBenar] = useState("");
  const [kategori, setKategori] = useState("Other");
  const [tingkatKesulitan, setTingkatKesulitan] = useState("Medium");
  const [image, setImage] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [questionToDelete, setQuestionToDelete] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [activeId, setActiveId] = useState(null);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [currentUser] = useState({
    role: "admin",
    name: "Kepala Unit",
  });

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 10 } })
  );

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      const token = localStorage.getItem("authToken");
      const response = await fetch("http://localhost:5000/api/auth/logout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });
      if (response.ok) {
        console.log("Logout successful");
      } else {
        console.warn(
          "Logout API failed, but continuing with client-side logout"
        );
      }
    } catch (error) {
      console.error("Logout error:", error);
    }
    localStorage.removeItem("authToken");
    localStorage.removeItem("userData");
    localStorage.removeItem("userRole");
    router.push("/login-register");
    setIsLoggingOut(false);
  };

  const handleDragStart = (event) => {
    setActiveId(event.active.id);
  };

  const activeQuestion = activeId
    ? questions.find((q) => q.id === activeId)
    : null;

  const handleImageChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    try {
      setIsLoading(true);
      setError(null);
      const imageUrl = await apiHelper.uploadImage(file);
      setImage(imageUrl);
    } catch (error) {
      setError(`Image upload failed: ${error.message}`);
      console.error("Image upload error:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddOption = () => {
    setPilihan([...pilihan, ""]);
  };

  const handleOptionChange = (index, value) => {
    const newPilihan = [...pilihan];
    newPilihan[index] = value;
    setPilihan(newPilihan);
  };

  const handleSubmit = async () => {
    try {
      // Validate inputs
      const errors = [];

      if (!pertanyaan.trim()) {
        errors.push("Question text is required");
      } else if (pertanyaan.trim().length < 10) {
        errors.push("Question must be at least 10 characters long");
      }

      // For multiple-choice questions only
      if (type === "multiple-choice" || type === "checkbox") {
        const validOptions = pilihan.filter((p) => p.trim() !== "");
        if (validOptions.length < 2) {
          errors.push("At least 2 options are required");
        }
        if (!jawabanBenar) {
          errors.push("Please select a correct answer");
        } else if (!validOptions.includes(jawabanBenar)) {
          errors.push("Correct answer must match one of the options");
        }
      }

      if (errors.length > 0) {
        setError(errors.join(". "));
        return;
      }

      setIsLoading(true);
      setError(null);

      // Prepare data - critical fix here
      const questionData = {
        pertanyaan: pertanyaan.trim(),
        type,
        // Only include pilihan for MC questions
        pilihan:
          type === "multiple-choice" || type === "checkbox"
            ? pilihan.filter((p) => p.trim() !== "")
            : undefined, // Not empty array!
        // Only include jawabanBenar for MC questions
        jawabanBenar:
          type === "multiple-choice" || type === "checkbox"
            ? jawabanBenar
            : undefined,
        kategori: kategori || "Other",
        tingkatKesulitan: tingkatKesulitan || "Medium",
        image: image || undefined,
      };

      console.log("Submitting question:", questionData);
      const savedQuestion = await apiHelper.createQuestion(questionData);

      setQuestions((prev) => [...prev, savedQuestion]);
      resetForm();
    } catch (error) {
      console.error("Submission error:", error);
      setError(error.message || "Failed to save question");
    } finally {
      setIsLoading(false);
    }
  };

  const resetForm = () => {
    setPertanyaan("");
    setType("short-answer");
    setPilihan([""]);
    setJawabanBenar("");
    setKategori("Other");
    setTingkatKesulitan("Medium");
    setImage(null);
  };

  const handleSaveExam = async () => {
    if (questions.length === 0) {
      setError("Cannot create exam without questions");
      return;
    }

    try {
      setIsLoading(true);
      setError(null);

      const examData = {
        title: `Nursing Exam - ${new Date().toLocaleDateString("id-ID")}`,
        description: "Exam created from question builder",
        questions: questions,
        settings: {
          timeLimit: null,
          shuffleQuestions: false,
          showResults: true,
          allowReview: true,
          passingScore: 70,
          maxAttempts: 1,
        },
      };

      const savedExam = await apiHelper.createExam(examData);
      localStorage.setItem("activeExam", JSON.stringify(examData));

      alert(
        `Exam "${savedExam.title}" berhasil disimpan dengan ID: ${savedExam.id}`
      );
    } catch (error) {
      setError(`Failed to save exam: ${error.message}`);
      console.error("Exam creation error:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteQuestion = (id) => {
    setQuestionToDelete(id);
    setShowDeleteModal(true);
  };

  const confirmDelete = async () => {
    try {
      setIsLoading(true);
      setError(null);
      await apiHelper.deleteQuestion(questionToDelete);
      setQuestions(questions.filter((q) => q.id !== questionToDelete));
      setShowDeleteModal(false);
    } catch (error) {
      setError(`Failed to delete question: ${error.message}`);
      console.error("Delete error:", error);
      setShowDeleteModal(false);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDragEnd = async (event) => {
    const { active, over } = event;
    if (active.id !== over?.id) {
      const newQuestions = arrayMove(
        questions,
        questions.findIndex((q) => q.id === active.id),
        questions.findIndex((q) => q.id === over.id)
      );

      setQuestions(newQuestions);

      try {
        const questionIds = newQuestions.map((q) => q.id);
        await apiHelper.reorderQuestions(questionIds);
      } catch (error) {
        console.error("Failed to sync question order:", error);
      }
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-gray-100">
      <header className="w-full bg-[#07579A] text-white py-4 px-6 fixed top-0 left-0 flex justify-between items-center shadow-lg z-30">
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
          <button
            onClick={handleLogout}
            disabled={isLoggingOut}
            className="hover:underline px-4 text-2xl cursor-pointer disabled:opacity-50"
          >
            {isLoggingOut ? "Logging Out..." : "Log Out"}
          </button>
        </nav>
      </header>

      {menuOpen && (
        <div className="fixed top-16 right-0 bg-white shadow-lg rounded-lg w-48 sm:hidden flex flex-col items-start p-4 space-y-3 z-40">
          <Link
            href="/dashboard-kepala-unit"
            className="text-black hover:bg-gray-200 p-2 w-full text-left"
            onClick={() => setMenuOpen(false)}
          >
            Home
          </Link>
          <Link
            href="/profile-kepala-unit"
            className="text-black hover:bg-gray-200 p-2 w-full text-left"
            onClick={() => setMenuOpen(false)}
          >
            Profile
          </Link>
          <button
            onClick={() => {
              setMenuOpen(false);
              handleLogout();
            }}
            disabled={isLoggingOut}
            className="text-black w-full text-left text-lg hover:bg-gray-200 p-2 rounded cursor-pointer disabled:opacity-50"
          >
            {isLoggingOut ? "Logging Out..." : "Log Out"}
          </button>
        </div>
      )}

      <main className="flex-grow pt-32 px-6 max-w-3xl mx-auto w-full">
        {error && (
          <div className="mb-4 p-4 bg-red-100 border border-red-400 text-red-700 rounded">
            {error}
          </div>
        )}

        <div className="p-6 border rounded bg-white shadow-lg">
          <h2 className="text-2xl font-semibold mb-4 text-black">
            Buat Pertanyaan Ujian
          </h2>

          <input
            type="text"
            className="block w-full mb-4 p-3 border rounded text-black"
            value={pertanyaan}
            onChange={(e) => setPertanyaan(e.target.value)}
            placeholder="Masukkan Pertanyaan"
            required
          />

          <input
            type="file"
            accept="image/*"
            onChange={handleImageChange}
            className="mb-4 text-black cursor-pointer"
          />

          {image && (
            <img
              src={image}
              alt="Preview"
              className="mb-4 max-h-32 object-contain border rounded"
            />
          )}

          <select
            className="block w-full mb-4 p-3 border rounded cursor-pointer text-black"
            value={type}
            onChange={(e) => setType(e.target.value)}
          >
            <option value="short-answer">Pertanyaan Singkat</option>
            <option value="multiple-choice">Pilihan Ganda</option>
            <option value="checkbox">Checkbox</option>
            <option value="case-study">Studi Kasus</option>
          </select>

          {(type === "multiple-choice" || type === "checkbox") && (
            <div className="space-y-2 mb-4">
              {pilihan.map((opt, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <input
                    type="text"
                    className="flex-1 p-2 border rounded text-black"
                    value={opt}
                    onChange={(e) => handleOptionChange(idx, e.target.value)}
                    placeholder={`Pilihan ${idx + 1}`}
                  />
                  {pilihan.length > 1 && (
                    <button
                      onClick={() =>
                        setPilihan(pilihan.filter((_, i) => i !== idx))
                      }
                      className="text-red-500 hover:text-red-700 cursor-pointer"
                    >
                      ✖
                    </button>
                  )}
                </div>
              ))}
              <button
                onClick={handleAddOption}
                className="text-blue-600 hover:underline cursor-pointer text-sm"
              >
                + Tambah Pilihan
              </button>
            </div>
          )}

          {/* Add Kategori Selection */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Kategori
            </label>
            <select
              className="block w-full p-2 border rounded text-black"
              value={kategori}
              onChange={(e) => setKategori(e.target.value)}
              required
            >
              <option value="Fundamental Nursing">Fundamental Nursing</option>
              <option value="Medical-Surgical">Medical-Surgical</option>
              <option value="Pediatric">Pediatric</option>
              <option value="Other">Other</option>
            </select>
          </div>

          {/* Add Jawaban Benar for multiple-choice */}
          {type === "multiple-choice" &&
            pilihan.filter((p) => p.trim() !== "").length > 0 && (
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Jawaban Benar
                </label>
                <select
                  className="block w-full p-2 border rounded text-black"
                  value={jawabanBenar}
                  onChange={(e) => setJawabanBenar(e.target.value)}
                  required
                >
                  {pilihan
                    .filter((p) => p.trim() !== "")
                    .map((opt, idx) => (
                      <option key={idx} value={opt}>
                        {opt}
                      </option>
                    ))}
                </select>
              </div>
            )}

          {/* Add Tingkat Kesulitan */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Tingkat Kesulitan
            </label>
            <select
              className="block w-full p-2 border rounded text-black"
              value={tingkatKesulitan}
              onChange={(e) => setTingkatKesulitan(e.target.value)}
            >
              <option value="Easy">Easy</option>
              <option value="Medium">Medium</option>
              <option value="Hard">Hard</option>
            </select>
          </div>

          <button
            onClick={handleSubmit}
            className="bg-blue-600 text-white px-4 py-2 rounded cursor-pointer hover:bg-blue-700 disabled:opacity-50"
            disabled={!pertanyaan.trim() || isLoading}
          >
            {isLoading ? "Menyimpan..." : "Simpan Pertanyaan"}
          </button>
        </div>

        <div className="p-4 border rounded bg-white shadow-lg mt-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold text-black">
              Daftar Pertanyaan ({questions.length})
            </h2>
            {questions.length > 0 && (
              <button
                onClick={handleSaveExam}
                className="bg-green-600 text-white px-4 py-2 rounded font-semibold text-sm hover:bg-green-700 cursor-pointer disabled:opacity-50"
                disabled={isLoading}
              >
                {isLoading ? "Menyimpan..." : "Simpan Ujian"}
              </button>
            )}
          </div>

          {questions.length === 0 ? (
            <p className="text-gray-500 text-center py-4">
              Belum ada pertanyaan
            </p>
          ) : (
            <DndContext
              sensors={sensors}
              collisionDetection={closestCenter}
              onDragEnd={handleDragEnd}
            >
              <SortableContext
                items={questions.map((q) => q.id)}
                strategy={verticalListSortingStrategy}
              >
                {questions.map((q, index) => (
                  <SortableItem
                    key={q.id}
                    id={q.id}
                    question={q}
                    index={index}
                    onDelete={handleDeleteQuestion}
                  />
                ))}
              </SortableContext>
            </DndContext>
          )}
        </div>
      </main>

      {showDeleteModal && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg shadow-lg w-full max-w-md">
            <h2 className="text-lg font-semibold text-black mb-4">
              Konfirmasi Penghapusan
            </h2>
            <p className="text-black mb-6">
              Apakah anda yakin ingin menghapus pertanyaan ini?
            </p>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setShowDeleteModal(false)}
                className="bg-gray-300 hover:bg-gray-400 text-gray-800 font-semibold px-4 py-2 rounded cursor-pointer"
                disabled={isLoading}
              >
                Batal
              </button>
              <button
                onClick={confirmDelete}
                className="bg-red-600 hover:bg-red-700 text-white font-semibold px-4 py-2 rounded cursor-pointer disabled:opacity-50"
                disabled={isLoading}
              >
                {isLoading ? "Menghapus..." : "Hapus"}
              </button>
            </div>
          </div>
        </div>
      )}

      <footer className="bg-[#07579A] text-white text-center text-xl p-4">
        &copy; Keperawatan 2024 - SIRS
      </footer>
    </div>
  );
}
