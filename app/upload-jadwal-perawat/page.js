"use client";
import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Swal from "sweetalert2";
import { useAuth } from "../hooks/useAuth";
import { TokenManager } from "@/utils/token";
import { ApiClient } from "@/utils/api";

export default function JadwalPerawat() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [selectedMonth, setSelectedMonth] = useState("");
  const [selectedUnit, setSelectedUnit] = useState("");
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [selectedFile, setSelectedFile] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [tokenValid, setTokenValid] = useState(true);
  const router = useRouter();

  const { user, logout } = useAuth("admin");

  useEffect(() => {
    checkTokenValidity();
  }, []);

  const checkTokenValidity = () => {
    const token = TokenManager.getToken();
    const isValid = TokenManager.isTokenValid(token);
    setTokenValid(isValid);
    return isValid;
  };

  // const [currentUser] = useState({
  //   role: "admin",
  //   name: "Kepala Unit",
  // });

  const handleLogout = async () => {
    const result = await Swal.fire({
      title: "Logout",
      text: "Are you sure you want to logout?",
      icon: "question",
      showCancelButton: true,
      confirmButtonColor: "#EF4444",
      cancelButtonColor: "#6B7280",
      confirmButtonText: "Yes, logout",
      cancelButtonText: "Cancel",
    });

    if (result.isConfirmed) {
      Swal.fire({
        title: "Logging out",
        html: "Please wait",
        allowOutsideClick: false,
        showConfirmButton: false,
        willOpen: () => {
          Swal.showLoading();
        },
      });

      try {
        const token = localStorage.getItem("token");

        if (token) {
          try {
            await fetch("http://localhost:5000/api/auth/logout", {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
              },
            });
          } catch (backendError) {
            console.log(
              "Backend logout failed, proceeding with client-side logout:",
              backendError
            );
          }
        }

        logout();

        await Swal.close();

        await Swal.fire({
          icon: "success",
          title: "Logout successful",
          text: "You have been logged out successfully.",
          timer: 2000,
          timerProgressBar: true,
          showConfirmButton: false,
        });
      } catch {
        await Swal.close();
        console.error("Logout error:", error);

        logout();

        await Swal.fire({
          icon: "warning",
          title: "Logout Completed",
          text: "You have been logged out. Some cleanup may have failed.",
          confirmButtonColor: "#EF4444",
        });
      }
    }
  };

  // v1
  // const handleSubmit = async (e) => {
  // e.preventDefault();
  // setIsSubmitting(true);

  // try {
  //   if (!selectedFile) {
  //     throw new Error("Pilih file yang ingin di upload");
  //   }

  //   const allowedTypes = [
  //     "application/vnd.ms-excel",
  //     "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  //   ];

  //   if (!allowedTypes.includes(selectedFile.type)) {
  //     throw new Error("Hanya tipe file xlsx yang diperbolehkan");
  //   }

  //   // Check if token exists
  //   const token = localStorage.getItem("token");
  //   if (!token) {
  //     throw new Error("Token tidak ditemukan. Silakan login ulang.");
  //   }

  //   const formData = new FormData();
  //   formData.append("file", selectedFile);
  //   formData.append("month", selectedMonth);
  //   formData.append("unit", selectedUnit || user?.unit || "Unknown Unit");
  //   formData.append("year", selectedYear.toString());
  //   formData.append("category", "jadwal_perawat");
  //   formData.append(
  //     "displayName",
  //     `Jadwal Perawat ${selectedUnit} - ${selectedMonth} ${selectedYear}`
  //   );

  //   const response = await fetch("http://localhost:5000/api/files", {
  //     method: "POST",
  //     headers: {
  //       Authorization: `Bearer ${token}`,
  //     },
  //     body: formData,
  //   });

  //   const contentType = response.headers.get("content-type");
  //   let data;

  //   if (contentType && contentType.includes("application/json")) {
  //     data = await response.json();
  //   } else {
  //     const text = await response.text();
  //     throw new Error(text || "Unexpected response from server");
  //   }

  //   if (!response.ok) {
  //     if (response.status === 403) {
  //       // Handle token expiration
  //       if (data.message && data.message.includes("token")) {
  //         // Clear expired token and redirect to login
  //         localStorage.removeItem("token");
  //         await Swal.fire({
  //           icon: "warning",
  //           title: "Session Expired",
  //           text: "Your session has expired. Please login again.",
  //           confirmButtonColor: "#EF4444",
  //         });
  //         router.push("/login-register");
  //         return;
  //       }

  //       if (data.userRole) {
  //         throw new Error(
  //           `Anda tidak memiliki izin sebagai ${data.userRole}. ` +
  //             `Hanya ${
  //               data.requiredRoles?.join(", ") || "admin/kepala-unit"
  //             } yang bisa mengupload.`
  //         );
  //       }
  //       throw new Error(data.message || "Akses ditolak");
  //     }

  //     if (response.status === 401) {
  //       // Handle unauthorized - likely expired token
  //       localStorage.removeItem("token");
  //       await Swal.fire({
  //         icon: "warning",
  //         title: "Session Expired",
  //         text: "Your session has expired. Please login again.",
  //         confirmButtonColor: "#EF4444",
  //       });
  //       router.push("/login-register");
  //       return;
  //     }

  //     throw new Error(data.message || `Upload gagal (${response.status})`);
  //   }

  //   await Swal.fire({
  //     icon: "success",
  //     title: "Upload Successful",
  //     text: "Jadwal perawat berhasil diupload!",
  //     timer: 2000,
  //     showConfirmButton: false,
  //   });

  //   const historyEntry = {
  //     name: user?.name || "Kepala Unit",
  //     id: user?.id || "unknown",
  //     action: "submitted",
  //     formName: `Jadwal Perawat - ${selectedMonth}`,
  //     unit: selectedUnit || user?.unit || "Unknown Unit",
  //     timeStamp: new Date().toISOString(),
  //     fileName: selectedFile.name,
  //   };

  //   const history = JSON.parse(localStorage.getItem("formHistory")) || [];
  //   const updatedHistory = [historyEntry, ...history].slice(0, 100);
  //   localStorage.setItem("formHistory", JSON.stringify(updatedHistory));

  //   router.push("/dashboard-kepala-unit");
  // } catch (error) {
  //   console.error("Upload error:", error);
  //   Swal.fire({
  //     icon: "error",
  //     title: "Upload Failed",
  //     text:
  //       error.message.includes("role") ||
  //       error.message.includes("izin") ||
  //       error.message.includes("token") ||
  //       error.message.includes("Session")
  //         ? error.message
  //         : "Terjadi kesalahan saat mengupload",
  //   });
  // } finally {
  //   setIsSubmitting(false);
  // }

  // v2
  // const handleSubmit = async (e) => {
  //   e.preventDefault();
  //   setIsSubmitting(true);

  //   try {
  //     if (!selectedFile) {
  //       throw new Error("Pilih file yang ingin di upload");
  //     }

  //     const allowedTypes = [
  //       "application/vnd.ms-excel",
  //       "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  //     ];

  //     if (!allowedTypes.includes(selectedFile.type)) {
  //       throw new Error("Hanya tipe file xlsx yang diperbolehkan");
  //     }

  //     let token;
  //     try {
  //       token = await TokenManager.ensureValidToken();
  //       setTokenValid(true);
  //     } catch (tokenError) {
  //       console.error("Token error:", tokenError);
  //       setTokenValid(false);
  //       throw new Error("Session Expired");
  //     }

  //     const formData = new FormData();
  //     formData.append("file", selectedFile);
  //     formData.append("month", selectedMonth);
  //     formData.append("unit", selectedUnit || user?.unit || "Unknown Unit");
  //     formData.append("year", selectedYear.toString());
  //     formData.append("category", "jadwal_perawat");
  //     formData.append(
  //       "displayName",
  //       `Jadwal Perawat ${selectedUnit} - ${selectedMonth} ${selectedYear}`
  //     );

  //      const response = await fetch("http://localhost:5000/api/files", {
  //       method: "POST",
  //       headers: {
  //         Authorization: `Bearer ${token}`,
  //       },
  //       body: formData,
  //     });

  //     if (response.status === 403) {
  //       const errorData = await response.json().catch(() => ({}));

  //       if (errorData.message && errorData.message.includes("token")) {
  //         TokenManager.removeToken();
  //         setTokenValid(false);
  //         throw new Error("Session expired. Please login again.");
  //       }
  //       throw new Error(errorData.message || "Akses ditolak");
  //     }

  //     const contentType = response.headers.get("content-type");
  //     let data;

  //     if (contentType && contentType.includes("application/json")) {
  //       data = await response.json();
  //     } else {
  //       const text = await response.text();
  //       throw new Error(text || "Unexpected response from server");
  //     }

  //     if (!response.ok) {
  //       if (response.status === 403) {
  //         if (data.userRole) {
  //           throw new Error(
  //             `Anda tidak memiliki izin sebagai ${data.userRole}. ` +
  //               `Hanya ${
  //                 data.requiredRoles?.join(", ") || "admin/kepala-unit"
  //               } yang bisa mengupload.`
  //           );
  //         }
  //         throw new Error(data.message || "Akses ditolak");
  //       }
  //       throw new Error(data.message || `Upload gagal (${response.status})`);
  //     }

  //     await Swal.fire({
  //       icon: "success",
  //       title: "Upload Successful",
  //       text: "Jadwal perawat berhasil diupload!",
  //       timer: 2000,
  //       showConfirmButton: false,
  //     });

  //     const historyEntry = {
  //       name: user?.name || "Kepala Unit",
  //       id: user?.id || "unknown",
  //       action: "submitted",
  //       formName: `Jadwal Perawat - ${selectedMonth}`,
  //       unit: selectedUnit || user?.unit || "Unknown Unit",
  //       timeStamp: new Date().toISOString(),
  //       fileName: selectedFile.name,
  //     };

  //     const history = JSON.parse(localStorage.getItem("formHistory")) || [];
  //     const updatedHistory = [historyEntry, ...history].slice(0, 100);
  //     localStorage.setItem("formHistory", JSON.stringify(updatedHistory));

  //     router.push("/dashboard-kepala-unit");
  //   } catch (error) {
  //     console.error("Upload error:", error);

  //     // Handle token/session errors specifically
  //     if (error.message.includes("expired") || error.message.includes("Session") || error.message.includes("token")) {
  //       Swal.fire({
  //         icon: "warning",
  //         title: "Session Expired",
  //         text: error.message,
  //         confirmButtonColor: "#EF4444",
  //       }).then(() => {
  //         router.push("/login-register");
  //       });
  //     } else {
  //       Swal.fire({
  //         icon: "error",
  //         title: "Upload Failed",
  //         text: error.message.includes("role") || error.message.includes("izin")
  //           ? error.message
  //           : "Terjadi kesalahan saat mengupload",
  //       });
  //     }
  //   } finally {
  //     setIsSubmitting(false);
  //   }
  // };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      if (!selectedFile) {
        throw new Error("Pilih file yang ingin di upload");
      }

      const allowedTypes = [
        "application/vnd.ms-excel",
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      ];

      if (!allowedTypes.includes(selectedFile.type)) {
        throw new Error("Hanya tipe file xlsx yang diperbolehkan");
      }

      const formData = new FormData();
      formData.append("file", selectedFile);
      formData.append("month", selectedMonth);
      formData.append("unit", selectedUnit || user?.unit || "Unknown Unit");
      formData.append("year", selectedYear.toString());
      formData.append("category", "jadwal_perawat");
      formData.append(
        "displayName",
        `Jadwal Perawat ${selectedUnit} - ${selectedMonth} ${selectedYear}`
      );

      // Use ApiClient instead of manual fetch - it handles tokens automatically
      const response = await ApiClient.post(
        "http://localhost:5000/api/files",
        formData
      );
      const data = await response.json();

      await Swal.fire({
        icon: "success",
        title: "Upload Successful",
        text: "Jadwal perawat berhasil diupload!",
        timer: 2000,
        showConfirmButton: false,
      });

      const historyEntry = {
        name: user?.name || "Kepala Unit",
        id: user?.id || "unknown",
        action: "submitted",
        formName: `Jadwal Perawat - ${selectedMonth}`,
        unit: selectedUnit || user?.unit || "Unknown Unit",
        timeStamp: new Date().toISOString(),
        fileName: selectedFile.name,
      };

      const history = JSON.parse(localStorage.getItem("formHistory")) || [];
      const updatedHistory = [historyEntry, ...history].slice(0, 100);
      localStorage.setItem("formHistory", JSON.stringify(updatedHistory));

      router.push("/dashboard-kepala-unit");
    } catch (error) {
      console.error("Upload error:", error);

      // Handle token/session errors specifically
      if (
        error.message.includes("expired") ||
        error.message.includes("Session") ||
        error.message.includes("token")
      ) {
        setTokenValid(false);
        Swal.fire({
          icon: "warning",
          title: "Session Expired",
          text: error.message,
          confirmButtonColor: "#EF4444",
        }).then(() => {
          router.push("/login-register");
        });
      } else {
        Swal.fire({
          icon: "error",
          title: "Upload Failed",
          text:
            error.message.includes("role") || error.message.includes("izin")
              ? error.message
              : "Terjadi kesalahan saat mengupload",
        });
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const years = Array.from(
    { length: 5 },
    (_, i) => new Date().getFullYear() - 2 + i
  );

  if (!tokenValid) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-white">
        <div className="bg-white p-8 rounded-lg shadow-lg border border-gray-300 max-w-md w-full">
          <h2 className="text-2xl font-bold text-red-600 mb-4">
            Session Expired
          </h2>
          <p className="text-gray-700 mb-6">Please re-login</p>
          <button
            onClick={() => router.push("/")}
            className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 transition-colors"
          >
            Go to Login
          </button>
        </div>
      </div>
    );
  }

  //     const token = localStorage.getItem("token");
  //     console.log("Token check:", {
  //       exists: !!token,
  //       length: token?.length,
  //       preview: token?.substring(0, 20) + "...",
  //     });

  //     if (!token) {
  //       throw new Error("Token tidak ditemukan. Silahkan login ulang.");
  //     }

  //     const formData = new FormData();
  //     formData.append("file", selectedFile);
  //     formData.append("month", selectedMonth);
  //     formData.append("unit", selectedUnit || user?.unit || "Unknown Unit");
  //     formData.append("year", selectedYear.toString());
  //     formData.append("category", "jadwal_perawat");
  //     formData.append(
  //       "displayName",
  //       `Jadwal Perawat ${selectedUnit} - ${selectedMonth} ${selectedYear}`
  //     );

  //     const response = await fetch("http://localhost:5000/api/files", {
  //       method: "POST",
  //       headers: {
  //         Authorization: `Bearer ${localStorage.getItem("token")}`,
  //       },
  //       body: formData,
  //     });

  //     const contentType = response.headers.get("content-type");
  //     let data;

  //     if (contentType && contentType.includes("application/json")) {
  //       data = await response.json();
  //     } else {
  //       const text = await response.text();
  //       throw new Error(text || "Unexpected response from server");
  //     }

  //     if (!response.ok) {
  //       if (response.status === 403) {
  //         if (data.userRole) {
  //           throw new Error(
  //             `Anda tidak memiliki izin sebagai ${data.userRole}. ` +
  //               `Hanya ${
  //                 data.requiredRoles?.join(", ") || "admin/kepala-unit"
  //               } yang bisa mengupload.`
  //           );
  //         }
  //         throw new Error(data.message || "Akses ditolak");
  //       }
  //       throw new Error(data.message || `Upload gagal (${response.status})`);
  //     }

  //     await Swal.fire({
  //       icon: "success",
  //       title: "Upload Successful",
  //       text: "Jadwal perawat berhasil diupload!",
  //       timer: 2000,
  //       showConfirmButton: false,
  //     });

  //     const historyEntry = {
  //       name: user?.name || "Kepala Unit",
  //       id: user?.id || "unknown",
  //       action: "submitted",
  //       formName: `Jadwal Perawat - ${selectedMonth}`,
  //       unit: selectedUnit || user?.unit || "Unknown Unit",
  //       timeStamp: new Date().toISOString(),
  //       fileName: selectedFile.name,
  //     };

  //     const history = JSON.parse(localStorage.getItem("formHistory")) || [];
  //     const updatedHistory = [historyEntry, ...history].slice(0, 100);
  //     localStorage.setItem("formHistory", JSON.stringify(updatedHistory));

  //     router.push("/dashboard-kepala-unit");
  //   } catch (error) {
  //     console.error("Upload error:", error);
  //     Swal.fire({
  //       icon: "error",
  //       title: "Upload Failed",
  //       text:
  //         error.message.includes("role") || error.message.includes("izin")
  //           ? error.message
  //           : "Terjadi kesalahan saat mengupload",
  //     });
  //   } finally {
  //     setIsSubmitting(false);
  //   }
  // };

  // const years = Array.from(
  //   { length: 5 },
  //   (_, i) => new Date().getFullYear() - 2 + i
  // );

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <header className="w-full text-white bg-[#07579A] py-4 px-6 fixed top-0 left-0 flex justify-between items-center shadow-lg">
        <div className="flex items-center">
          <div className="bg-white rounded-lg shadow-lg p-1 max-w-[200px] flex items-center">
            <Image
              src="/Logo rumah sakit St Carolus 3.png"
              alt="RS Carolus"
              width={180}
              height={180}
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
          <button
            onClick={() => {
              setMenuOpen(false);
              handleLogout();
            }}
            className="hover:underline px-4 text-2xl cursor-pointer"
          >
            Log Out
          </button>
        </nav>
      </header>

      {menuOpen && (
        <div className="absolute top-16 right-0 bg-white shadow-lg rounded-lg w-48 sm:hidden flex flex-col items-start p-4 space-y-3 transition-transform z-40">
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

      <main className="mt-40 px-10 h-screen pb-10">
        <form onSubmit={handleSubmit}>
          <div className="bg-white max-w-[600px] shadow-lg border border-gray-800 mt-5">
            <div className="bg-[#043C6B] shadow-lg px-6 py-3">
              <h2 className="text-xl font-bold text-white">
                Header Upload Jadwal Perawat
              </h2>
            </div>

            <div className="p-4 space-y-4">
              <div>
                <label className="text-black font-semibold block mb-2">
                  Pilih Bulan
                </label>
                <select
                  className="text-black w-full p-3 border border-gray-400 rounded-md shadow-lg cursor-pointer"
                  required
                  value={selectedMonth}
                  onChange={(e) => setSelectedMonth(e.target.value)}
                >
                  <option value="">Pilih Bulan</option>
                  <option value="Januari">Januari</option>
                  <option value="Februari">Februari</option>
                  <option value="Maret">Maret</option>
                  <option value="April">April</option>
                  <option value="Mei">Mei</option>
                  <option value="Juni">Juni</option>
                  <option value="Juli">Juli</option>
                  <option value="Agustus">Agustus</option>
                  <option value="September">September</option>
                  <option value="Oktober">Oktober</option>
                  <option value="November">November</option>
                  <option value="Desember">Desember</option>
                </select>
              </div>

              <div>
                <label className="text-black font-semibold block mb-2">
                  Tahun
                </label>
                <select
                  className="text-black w-full p-3 border border-gray-400 rounded-md shadow-lg cursor-pointer"
                  required
                  value={selectedYear}
                  onChange={(e) => setSelectedYear(parseInt(e.target.value))}
                >
                  {years.map((year) => (
                    <option key={year} value={year}>
                      {year}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-black font-semibold block mb-2">
                  Unit
                </label>
                <input
                  type="text"
                  className="text-black w-full p-3 border border-gray-400 rounded-md shadow-lg"
                  value={selectedUnit || user?.unit || ""}
                  onChange={(e) => setSelectedUnit(e.target.value)}
                  required
                  placeholder="Masukkan unit perawat"
                />
              </div>
            </div>
          </div>

          <div className="bg-white max-w-[800px] shadow-lg border border-gray-800 mt-8">
            <div className="bg-[#043C6B] shadow-lg px-6 py-3">
              <h2 className="text-xl font-bold text-white">
                Detail Upload Jadwal Perawat
              </h2>
            </div>

            <div className="p-4">
              <label className="text-black font-semibold block mb-2">
                Upload Jadwal Perawat (Excel)
              </label>
              <div className="flex items-center space-x-4">
                <input
                  type="file"
                  className="text-gray-400 border w-full p-3 border-gray-400 rounded-md cursor-pointer"
                  required
                  accept=".xlsx, .xls"
                  onChange={(e) => setSelectedFile(e.target.files[0])}
                />
              </div>
              {selectedFile && (
                <p className="mt-2 text-sm text-gray-600">
                  Selected file: {selectedFile.name} (
                  {(selectedFile.size / 1024).toFixed(2)} KB)
                </p>
              )}
            </div>
          </div>

          <div className="flex mt-8 justify-end">
            <button
              type="submit"
              className="bg-green-600 text-white font-semibold px-10 py-3 rounded-md hover:bg-green-700 cursor-pointer disabled:opacity-50"
              disabled={
                isSubmitting || !selectedMonth || !selectedFile || !selectedUnit
              }
            >
              {isSubmitting ? (
                <span className="flex items-center">
                  <svg
                    className="animate-spin -ml-1 mr-2 h-4 w-4 text-white"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    ></circle>
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    ></path>
                  </svg>
                  Mengupload...
                </span>
              ) : (
                "Upload Jadwal"
              )}
            </button>
          </div>
        </form>
      </main>

      <footer className="bg-[#07579A] text-white text-center text-xl p-4 shadow-lg">
        &copy; Keperawatan 2024 - SIRS
      </footer>
    </div>
  );
}
