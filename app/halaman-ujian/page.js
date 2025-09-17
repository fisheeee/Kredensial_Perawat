"use client";
import { useState, useRef, useEffect } from "react";
import Swal from "sweetalert2";
import SignaturePad, { SignatureCanvas } from "react-signature-canvas";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

const HalamanUjian = () => {
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({
    name: "",
    id: "",
    responses: [],
  });

  const [timeLeft, setTimeLeft] = useState(7200);
  const [isLocked, setIsLocked] = useState(false);
  const [autosaveStatus, setAutosaveStatus] = useState("💾 Auto-saved");
  const signatureRef = useRef();

  const [canvasWidth, setCanvasWidth] = useState(400);
  const signatureWrapperRef = useRef();

  const [pdfGenerated, setPdfGenerated] = useState(false);

  useEffect(() => {
    const updateWidth = () => {
      if (signatureWrapperRef.current) {
        setCanvasWidth(signatureWrapperRef.current.offsetWidth);
      }
    };
    updateWidth();
    window.addEventListener("resize", updateWidth);
    return () => window.removeEventListener("resize", updateWidth);
  }, []);

  // Load questions from localStorage on mount
  useEffect(() => {
    const examData = localStorage.getItem("activeExam");
    if (examData) {
      const parsed = JSON.parse(examData);
      if (parsed?.questions) {
        setQuestions(parsed.questions);
      }
    }
  }, []);

  // Load answers from localStorage or initialize
  useEffect(() => {
    if (questions.length === 0) return;

    const saved = localStorage.getItem("examAnswers");
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed.responses?.length === questions.length) {
        setAnswers(parsed);
      } else {
        setAnswers({
          ...parsed,
          responses: Array(questions.length).fill(""),
        });
      }
    } else {
      setAnswers((prev) => ({
        ...prev,
        responses: Array(questions.length).fill(""),
      }));
    }
  }, [questions]);

  // Autosave answers
  useEffect(() => {
    localStorage.setItem("examAnswers", JSON.stringify(answers));
    setAutosaveStatus("💾 Auto-saved");
    const timeout = setTimeout(() => setAutosaveStatus(""), 2000);
    return () => clearTimeout(timeout);
  }, [answers]);

  // Timer logic
  useEffect(() => {
    if (timeLeft <= 0 && !isLocked) {
      Swal.fire({
        title: "Time's up",
        text: "Waktu ujian telah habis",
        icon: "warning",
        confirmButtonColor: "#3085d6",
      }).then(() => {
        setIsLocked(true);
        generatePDF();
      });
    }
  }, [timeLeft, isLocked]);

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? "0" : ""}${secs}`;
  };

  const handleChange = (index, value) => {
    setAnswers((prev) => {
      const newResponses = [...prev.responses];
      newResponses[index] = value;
      return { ...prev, responses: newResponses };
    });
  };

  const handleCheckboxChange = (index, option, checked) => {
    setAnswers((prev) => {
      const current = Array.isArray(prev.responses[index])
        ? prev.responses[index]
        : [];
      const updated = checked
        ? [...current, option]
        : current.filter((opt) => opt !== option);
      const newResponses = [...prev.responses];
      newResponses[index] = updated;
      return { ...prev, responses: newResponses };
    });
  };

  const handleSubmit = () => {
    if (!answers.name || !answers.id) {
      Swal.fire({
        title: "Incomplete data",
        text: "Nama dan NPK wajib diisi",
        icon: "warning",
        confirmButtonColor: "#3085d6",
      });
      return;
    }

    if (answeredCount < questions.length) {
      Swal.fire({
        title: "Confirmation",
        html: `Anda baru menjawab ${answeredCount} dari ${questions.length} pertanyaan.<br>Yakin ingin submit sekarang?`,
        icon: "question",
        showCancelButton: "true",
        confirmButtonColor: "#3085d6",
        cancelButtonColor: "#d33",
        confirmButtonText: "Ya, Submit Sekarang!",
        cancelButtonText: "Kembali ke Ujian",
      }).then((result) => {
        if (result.isConfirmed) {
          submitExam();
        }
      });
    } else {
      submitExam();
    }
  };

  const submitExam = () => {
    Swal.fire({
      title: "Submitting answers",
      allowOutsideClick: false,
      didOpen: () => {
        Swal.showLoading();
      },
    });

    setTimeout(() => {
      setIsLocked(true);
      generatePDF();
      Swal.fire({
        title: "Success",
        text: "Jawaban telah disubmit",
        icon: "success",
        confirmButtonColor: "#3085d6",
      });
    }, 1500);
  };

  const handleUndo = () => {
    if (!signatureRef.current) return;
    const data = signatureRef.current.toData();
    if (data.length === 0) return;
    data.pop();
    signatureRef.current.fromData(data);
  };

  const generatePDF = async () => {
    const pdf = new jsPDF();
    pdf.setFontSize(16);
    pdf.text("Formulir Ujian Keperawatan", 14, 20);

    autoTable(pdf, {
      startY: 30,
      head: [["Nama", "NPK"]],
      body: [[answers.name, answers.id]],
    });

    let currentY = pdf.lastAutoTable?.finalY || 50;

    for (let i = 0; i < questions.length; i++) {
      const q = questions[i];
      const questionText = typeof q === "string" ? q : q.pertanyaan;
      const answer = Array.isArray(answers.responses[i])
        ? answers.responses[i].join(", ")
        : answers.responses[i] || "";

      pdf.setFontSize(12);
      pdf.text(`Q${i + 1}: ${questionText}`, 14, currentY + 10);
      pdf.text(`Jawaban: ${answer}`, 14, currentY + 20);
      currentY += 30;

      if (typeof q !== "string" && q.image) {
        try {
          const base64Img = await getBase64FromUrl(q.image);
          pdf.addImage(base64Img, "PNG", 14, currentY, 50, 40);
          currentY += 50;
        } catch (err) {
          console.error("Gagal memuat gambar untuk PDF:", err);
        }
      }

      currentY += 10;

      if (currentY > 250) {
        pdf.addPage();
        currentY = 20;
      }
    }

    const signature = signatureRef.current
      ?.getTrimmedCanvas()
      .toDataURL("image/png");

    if (signature) {
      pdf.text("Tanda Tangan:", 14, currentY + 10);
      pdf.addImage(signature, "PNG", 14, currentY + 20, 50, 30);
    }

    pdf.save(`Ujian_${answers.name}_${answers.id}.pdf`);
  };

  const answeredCount = answers.responses.filter(
    (r) => r && r.length !== 0
  ).length;

  return (
    <div className="max-w-4xl mx-auto p-4 md:p-6 bg-gray-50 min-h-screen">
      <header className="bg-white rounded-lg shadow-md p-4 mb-6">
        <h1 className="text-2xl md:text-3xl font-bold text-black mb-2">
          Ujian Keperawatan
        </h1>
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full md:w-auto">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Nama:
              </label>
              <input
                disabled={isLocked}
                className="w-full px-3 py-2 border border-gray-300 text-black rounded-md shadow-sm focus:outline-none"
                value={answers.name || ""}
                onChange={(e) =>
                  setAnswers({ ...answers, name: e.target.value })
                }
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                NPK:
              </label>
              <input
                disabled={isLocked}
                className="w-full px-3 py-2 border border-gray-300 text-black rounded-md shadow-sm focus:outline-none"
                value={answers.id || ""}
                onChange={(e) => setAnswers({ ...answers, id: e.target.value })}
              />
            </div>
          </div>

          <div className="space-y-2 min-w-[200px]">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-gray-700">
                Waktu Tersisa:
              </span>
              <span
                className={`text-lg font-semibold ${
                  timeLeft <= 300 ? "text-red-600 animate-pulse" : "text-black"
                }`}
              >
                {formatTime(timeLeft)}
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2.5">
              <div
                className="bg-blue-600 h-2.5 rounded-full"
                style={{
                  width: `${(answeredCount / questions.length) * 100}%`,
                }}
              ></div>
            </div>
            <p className="text-xs text-green-600 text-right">
              {autosaveStatus}
            </p>
          </div>
        </div>
      </header>

      <div className="space-y-6 mb-8">
        {questions.map((q, i) => {
          const questionText = typeof q === "string" ? q : q.pertanyaan;
          const type = typeof q === "string" ? "text" : q.type || "text";
          const option =
            typeof q === "string" ? [] : q.option || q.pilihan || [];
          const image = typeof q === "string" ? null : q.image;

          return (
            <div key={i} className="bg-white rounded-lg shadow-md p-5">
              <div className="flex justify-between items-start mb-3">
                <span className="text-sm font-medium text-black bg-blue-50 px-2 py-1 rounded">
                  Pertanyaan {i + 1} dari {questions.length}
                </span>
                {/* {image && (
                  <span className="text-xs text-gray-500">
                    (Gambar tersedia)
                  </span>
                )} */}
              </div>

              {image && (
                <div className="mb-4 border rounded-md overflow-hidden">
                  <img
                    src={image}
                    alt={`Gambar Pertanyaan ${i + 1}`}
                    className="w-full max-h-48 object-contain mx-auto"
                    onError={(e) => {
                      e.target.style.display = "none";
                      console.error("Failed to load question image");
                    }}
                  />
                </div>
              )}

              <h3 className="text-lg font-semibold text-gray-800 mb-3">
                {questionText}
              </h3>

              {type === "short-answer" && (
                <input
                  type="text"
                  disabled={isLocked}
                  className="w-full px-3 py-2 border border-gray-300 text-black rounded-md shadow-sm focus:outline-none"
                  value={answers.responses?.[i] ?? ""}
                  onChange={(e) => handleChange(i, e.target.value)}
                />
              )}

              {type === "case-study" && (
                <textarea
                  rows={4}
                  disabled={isLocked}
                  className="w-full px-3 py-2 border border-gray-300 text-black rounded-md shadow-sm focus:outline-none"
                  value={answers.responses?.[i] ?? ""}
                  onChange={(e) => handleChange(i, e.target.value)}
                />
              )}

              {["multiple", "multiple-choice"].includes(type) && (
                <div className="space-y-2 mt-2">
                  {option.map((option, idx) => (
                    <label
                      key={idx}
                      className="flex items-center space-x-3 p-2 hover:bg-gray-50 rounded cursor-pointer"
                    >
                      <input
                        type="radio"
                        name={`q-${i}`}
                        value={option}
                        disabled={isLocked}
                        checked={answers.responses[i] === option}
                        onChange={() => handleChange(i, option)}
                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300"
                      />
                      <span className="text-gray-700">{option}</span>
                    </label>
                  ))}
                </div>
              )}

              {type === "checkbox" && (
                <div className="space-y-2 mt-2">
                  {option.map((option, idx) => (
                    <label
                      key={idx}
                      className="flex items-center space-x-3 p-2 hover:bg-gray-50 rounded cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        value={option}
                        disabled={isLocked}
                        checked={
                          Array.isArray(answers.responses[i]) &&
                          answers.responses[i].includes(option)
                        }
                        onChange={(e) =>
                          handleCheckboxChange(i, option, e.target.checked)
                        }
                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                      />
                      <span className="text-gray-700">{option}</span>
                    </label>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div
        className="bg-white rounded-lg shadow-md p-5 mb-6"
        ref={signatureWrapperRef}
      >
        <h2 className="text-lg font-semibold text-gray-800 mb-3">
          Tanda Tangan
        </h2>
        <p className="text-sm text-gray-500 mb-3">
          Silakan beri tanda tangan di bawah ini:
        </p>

        <div className="relative">
          <SignaturePad
            ref={signatureRef}
            canvasProps={{
              width: canvasWidth,
              height: 150,
              className:
                "border border-gray-300 rounded-md bg-white w-full touch-none",
              style: {
                touchAction: "none",
              },
            }}
          />

          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              border: "1px dashed rgba(0,0,0,0.1)",
              borderRadius: "0.375rem",
            }}
          ></div>
        </div>
        <div className="flex gap-3 mt-3">
          <button
            type="button"
            onClick={() => signatureRef.current.clear()}
            className="px-4 py-2 bg-red-100 text-red-700 rounded-md hover:bg-red-200 transition flex items-center gap-1 cursor-pointer"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-5 w-5"
              viewBox="0 0 20 20"
              fill="currentColor"
            >
              <path
                fillRule="evenodd"
                d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z"
                clipRule="evenodd"
              />
            </svg>
            Hapus
          </button>
          <button
            type="button"
            onClick={handleUndo}
            className="px-4 py-2 bg-yellow-100 text-yellow-700 rounded-md hover:bg-yellow-200 transition flex items-center gap-1 cursor-pointer"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-5 w-5"
              viewBox="0 0 20 20"
              fill="currentColor"
            >
              <path
                fillRule="evenodd"
                d="M7.707 3.293a1 1 0 010 1.414L5.414 7H11a7 7 0 017 7v1a1 1 0 11-2 0v-1a5 5 0 00-5-5H5.414l2.293 2.293a1 1 0 11-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z"
                clipRule="evenodd"
              />
            </svg>
            Undo
          </button>
        </div>
      </div>

      <div className=" bottom-4 z-10">
        <button
          onClick={handleSubmit}
          disabled={isLocked}
          className={`w-full py-3 px-4 rounded-md shadow-lg font-bold text-white cursor-pointer transition-all ${
            isLocked
              ? "bg-gray-400 cursor-not-allowed"
              : "bg-blue-600 hover:bg-blue-700 hover:shadow-xl"
          }`}
        >
          {isLocked ? "Ujian Telah Disubmit" : "Submit Jawaban & Download PDF"}
        </button>
      </div>
    </div>
  );
};

export default HalamanUjian;

// "use client";
// import { useState, useRef, useEffect } from "react";
// import SignaturePad from "react-signature-canvas";
// import jsPDF from "jspdf";
// import autoTable from "jspdf-autotable";
// import Image from "next/image";

// const getBase64FromUrl = (url) => {
//   return new Promise((resolve, reject) => {
//     const img = new window.Image();
//     img.crossOrigin = "Anonymous";
//     img.src = url;
//     img.onload = () => {
//       const canvas = document.createElement("canvas");
//       canvas.width = img.width;
//       canvas.height = img.height;
//       const ctx = canvas.getContext("2d");
//       ctx.drawImage(img, 0, 0);
//       resolve(canvas.toDataURL("image/png"));
//     };
//     img.onerror = () => reject("Failed to load image");
//   });
// };

// const HalamanUjian = () => {
//   const [questions, setQuestions] = useState([]);
//   const [answers, setAnswers] = useState({ name: "", id: "", responses: [] });
//   const [timeLeft, setTimeLeft] = useState(7200);
//   const [isLocked, setIsLocked] = useState(false);
//   const [autosaveStatus, setAutosaveStatus] = useState("💾 Auto-saved");
//   const [darkMode, setDarkMode] = useState(false);
//   const [currentPage, setCurrentPage] = useState(0);

//   const signatureRef = useRef();

//   useEffect(() => {
//     const examData = localStorage.getItem("activeExam");
//     if (examData) {
//       const parsed = JSON.parse(examData);
//       if (parsed?.questions) {
//         setQuestions(parsed.questions);
//       }
//     }
//   }, []);

//   useEffect(() => {
//     if (questions.length === 0) return;
//     const saved = localStorage.getItem("examAnswers");
//     if (saved) {
//       const parsed = JSON.parse(saved);
//       if (parsed.responses?.length === questions.length) {
//         setAnswers(parsed);
//       } else {
//         setAnswers({ ...parsed, responses: Array(questions.length).fill("") });
//       }
//     } else {
//       setAnswers((prev) => ({
//         ...prev,
//         responses: Array(questions.length).fill(""),
//       }));
//     }
//   }, [questions]);

//   useEffect(() => {
//     localStorage.setItem("examAnswers", JSON.stringify(answers));
//     setAutosaveStatus("💾 Auto-saved");
//     const timeout = setTimeout(() => setAutosaveStatus(""), 2000);
//     return () => clearTimeout(timeout);
//   }, [answers]);

//   useEffect(() => {
//     if (timeLeft <= 0) {
//       setIsLocked(true);
//       generatePDF();
//       return;
//     }
//     const interval = setInterval(() => setTimeLeft((prev) => prev - 1), 1000);
//     return () => clearInterval(interval);
//   }, [timeLeft, isLocked]);

//   useEffect(() => {
//     const resizeSignaturePad = () => {
//       const canvas = signatureRef.current?.getCanvas();
//       if (!canvas) return;

//       const ratio = Math.max(window.devicePixelRatio || 1, 1);
//       const width = canvas.offsetWidth;
//       const height = canvas.offsetHeight;

//       canvas.width = width * ratio;
//       canvas.height = height * ratio;
//       canvas.getContext("2d").scale(ratio, ratio);
//     };

//     resizeSignaturePad();
//     window.addEventListener("resize", resizeSignaturePad);
//     return () => window.removeEventListener("resize", resizeSignaturePad);
//   }, []);

//   const formatTime = (seconds) => {
//     const mins = Math.floor(seconds / 60);
//     const secs = seconds % 60;
//     return `${mins}:${secs < 10 ? "0" : ""}${secs}`;
//   };

//   const handleChange = (index, value) => {
//     setAnswers((prev) => {
//       const newResponses = [...prev.responses];
//       newResponses[index] = value;
//       return { ...prev, responses: newResponses };
//     });
//   };

//   const handleCheckboxChange = (index, option, checked) => {
//     setAnswers((prev) => {
//       const current = Array.isArray(prev.responses[index])
//         ? prev.responses[index]
//         : [];
//       const updated = checked
//         ? [...current, option]
//         : current.filter((opt) => opt !== option);
//       const newResponses = [...prev.responses];
//       newResponses[index] = updated;
//       return { ...prev, responses: newResponses };
//     });
//   };

//   const handleSubmit = () => {
//     setIsLocked(true);
//     generatePDF();
//   };

//   const generatePDF = async () => {
//     const pdf = new jsPDF();
//     pdf.setFontSize(16);
//     pdf.text("Formulir Ujian Keperawatan", 14, 20);

//     autoTable(pdf, {
//       startY: 30,
//       head: [["Nama", "NPK"]],
//       body: [[answers.name, answers.id]],
//     });

//     let currentY = pdf.lastAutoTable?.finalY || 50;

//     for (let i = 0; i < questions.length; i++) {
//       const q = questions[i];
//       const questionText = typeof q === "string" ? q : q.pertanyaan;
//       const answer = Array.isArray(answers.responses[i])
//         ? answers.responses[i].join(", ")
//         : answers.responses[i] || "";

//       pdf.setFontSize(12);
//       pdf.text(`Q${i + 1}: ${questionText}`, 14, currentY + 10);
//       pdf.text(`Jawaban: ${answer}`, 14, currentY + 20);
//       currentY += 30;

//       if (typeof q !== "string" && q.image) {
//         try {
//           const base64Img = await getBase64FromUrl(q.image);
//           pdf.addImage(base64Img, "PNG", 14, currentY, 50, 40);
//           currentY += 50;
//         } catch (err) {
//           console.error("Gagal memuat gambar untuk PDF:", err);
//         }
//       }
//       currentY += 10;
//     }

//     const signature = signatureRef.current
//       ?.getTrimmedCanvas()
//       .toDataURL("image/png");
//     if (signature) {
//       pdf.text("Tanda Tangan:", 14, currentY + 10);
//       pdf.addImage(signature, "PNG", 14, currentY + 20, 50, 30);
//     }
//     pdf.save(`Ujian_${answers.name}_${answers.id}.pdf`);
//   };

//   const toggleDarkMode = () => setDarkMode((prev) => !prev);

//   const currentQuestion = questions[currentPage];

//   return (
//     <div
//       className={`${
//         darkMode ? "dark bg-gray-900 text-white" : "bg-white text-black"
//       } min-h-screen p-4 transition-colors duration-300`}
//     >
//       <div className="max-w-2xl mx-auto">
//         <div className="flex justify-between items-center mb-4">
//           <h1 className="text-2xl font-bold">Halaman Ujian</h1>
//           <button
//             onClick={toggleDarkMode}
//             className="px-4 py-2 rounded border border-gray-300 bg-gray-100 text-black dark:bg-gray-700 dark:text-white cursor-pointer"
//           >
//             {darkMode ? "🌞 Light Mode" : "🌙 Dark Mode"}
//           </button>
//         </div>

//         <div className="sticky top-0 bg-inherit py-2 z-10">
//           <p className="font-semibold">
//             Waktu Tersisa:{" "}
//             <span
//               className={`${
//                 timeLeft <= 60 ? "text-red-600 font-bold animate-pulse" : ""
//               }`}
//             >
//               {formatTime(timeLeft)}
//             </span>
//           </p>
//           <p className="text-green-500 text-sm">{autosaveStatus}</p>
//         </div>

//         <div className="mb-4">
//           <label className="block font-semibold">Nama:</label>
//           <input
//             disabled={isLocked}
//             className="w-full border rounded p-2 mt-1"
//             value={answers.name}
//             onChange={(e) => setAnswers({ ...answers, name: e.target.value })}
//           />
//         </div>

//         <div className="mb-4">
//           <label className="block font-semibold">NPK:</label>
//           <input
//             disabled={isLocked}
//             className="w-full border rounded p-2 mt-1"
//             value={answers.id}
//             onChange={(e) => setAnswers({ ...answers, id: e.target.value })}
//           />
//         </div>

//         {currentQuestion && (
//           <div className="mb-6">
//             <label className="block font-semibold mb-1">
//               {typeof currentQuestion === "string"
//                 ? currentQuestion
//                 : currentQuestion.pertanyaan}
//             </label>
//             {typeof currentQuestion !== "string" && currentQuestion.image && (
//               <Image
//                 src={currentQuestion.image}
//                 alt="Gambar Pertanyaan"
//                 width={300}
//                 height={200}
//                 className="max-h-32 mt-2"
//               />
//             )}

//             {(!currentQuestion.type || currentQuestion.type === "text") && (
//               <input
//                 type="text"
//                 disabled={isLocked}
//                 className="w-full border rounded p-2"
//                 value={answers.responses[currentPage] || ""}
//                 onChange={(e) => handleChange(currentPage, e.target.value)}
//               />
//             )}

//             {["multiple", "multiple-choice"].includes(currentQuestion.type) && (
//               <div className="space-y-1">
//                 {currentQuestion.option.map((option, idx) => (
//                   <label key={idx} className="flex items-center gap-2">
//                     <input
//                       type="radio"
//                       name={`q-${currentPage}`}
//                       value={option}
//                       disabled={isLocked}
//                       checked={answers.responses[currentPage] === option}
//                       onChange={() => handleChange(currentPage, option)}
//                     />
//                     {option}
//                   </label>
//                 ))}
//               </div>
//             )}

//             {currentQuestion.type === "checkbox" && (
//               <div className="space-y-1">
//                 {currentQuestion.option.map((option, idx) => (
//                   <label key={idx} className="flex items-center gap-2">
//                     <input
//                       type="checkbox"
//                       value={option}
//                       disabled={isLocked}
//                       checked={answers.responses[currentPage]?.includes(option)}
//                       onChange={(e) =>
//                         handleCheckboxChange(
//                           currentPage,
//                           option,
//                           e.target.checked
//                         )
//                       }
//                     />
//                     {option}
//                   </label>
//                 ))}
//               </div>
//             )}
//           </div>
//         )}

//         <div className="mb-4">
//           <label className="block font-semibold mb-2">Tanda Tangan:</label>
//           <div className="border rounded bg-white dark:bg-gray-100 h-32 w-full max-w-full relative">
//             <SignaturePad
//               ref={signatureRef}
//               canvasProps={{
//                 className: "w-full h-full",
//               }}
//             />
//           </div>
//           <button
//             type="button"
//             onClick={() => signatureRef.current.clear()}
//             className="mt-2 text-md font-semibold px-4 py-2 rounded text-white bg-red-600 hover:bg-red-700 cursor-pointer"
//           >
//             Hapus
//           </button>
//         </div>

//         <button
//           onClick={handleSubmit}
//           disabled={isLocked}
//           className={`w-full px-4 py-2 rounded font-semibold text-white transition cursor-pointer ${
//             isLocked
//               ? "bg-gray-400 cursor-not-allowed"
//               : "bg-blue-600 hover:bg-blue-700"
//           }`}
//         >
//           Submit & Export PDF
//         </button>
//       </div>
//     </div>
//   );
// };

// export default HalamanUjian;
