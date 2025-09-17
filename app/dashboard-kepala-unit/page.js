"use client";
import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Swal from "sweetalert2";
import DownloadCenter from "../components/downloadCenter";
import ProtectedRoute from "../components/protectedRoutes";
import { useAuth } from "../hooks/useAuth";

export default function DashboardAtasan() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [showDownloadCenter, setShowDownloadCenter] = useState(false);
  const router = useRouter();

  const { user, logout } = useAuth("admin");

  const [currentUser] = useState({
    role: "admin",
    name: "Kepala Unit",
  });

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
            await fetch("http://172.16.85.60:5000/api/auth/logout", {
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

  return (
      <div className="min-h-screen flex flex-col">
        <header className="w-full bg-[#07579A] text-white py-4 px-6 fixed top-0 left-0 flex justify-between items-center shadow-lg">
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

          {/* Hamburger Button (Mobile Only) */}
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
            <button
              onClick={() => {
                setMenuOpen(false);
                handleLogout();
              }}
              className="hover:underline px-4 text-2xl cursor-pointer"
            >
              Log Out
            </button>
          </div>
        )}

        <div className="flex-grow bg-white flex justify-center items-center p-8 mt-[90px]">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <Link href="/daftar-perawat" passHref>
              <div className="bg-white shadow-lg border-10 border-blue-700 p-6 text-center w-72 md:w-80 lg:w-96 cursor-pointer hover:shadow-2xl transition-shadow duration-300">
                <Image
                  src="/image 2.png"
                  alt="Upload Jadwal"
                  width={228}
                  height={225}
                  className="rounded-full mx-auto"
                />
                <hr className="border-t-8 border-blue-600 w-full my-4" />
                <div className="bg-white text-black text-lg font-bold text-center w-full py-3 mt-4 rounded-md border-2 shadow-lg flex items-center justify-center min-h-[80px]">
                  Daftar Perawat dan Unit
                </div>
              </div>
            </Link>

            <Link href="/upload-jadwal-perawat" passHref>
              <div className="bg-white shadow-lg border-10 border-blue-700 p-6 text-center w-72 md:w-80 lg:w-96 cursor-pointer hover:shadow-2xl transition-shadow duration-300">
                <Image
                  src="/image 2.png"
                  alt="Upload Jadwal"
                  width={228}
                  height={225}
                  className="rounded-full mx-auto"
                />
                <hr className="border-t-8 border-blue-600 w-full my-4" />
                <div className="bg-white text-black text-lg font-bold text-center w-full py-3 mt-4 rounded-md border-2 shadow-lg flex items-center justify-center min-h-[80px]">
                  Upload Jadwal Perawat
                </div>
              </div>
            </Link>

            <Link href="/penilaian-ujian-perawat" passHref>
              <div className="bg-white shadow-lg border-10 border-blue-700 p-6 text-center w-72 md:w-80 lg:w-96 cursor-pointer hover:shadow-2xl transition-shadow duration-300">
                <Image
                  src="/image 10.png"
                  alt="Penilaian Ujian"
                  width={225}
                  height={220}
                  className="rounded-full mx-auto"
                />
                <hr className="border-t-8 border-blue-600 w-full my-4" />
                <div className="bg-white text-black text-lg font-bold text-center w-full py-3 mt-4 rounded-md border-2 shadow-lg flex items-center justify-center min-h-[80px]">
                  Penilaian Keterampilan
                </div>
              </div>
            </Link>

            <Link href="/penilaian-presentasi" passHref>
              <div className="bg-white shadow-lg border-10 border-blue-700 p-6 text-center w-72 md:w-80 lg:w-96 cursor-pointer hover:shadow-2xl transition-shadow duration-300">
                <Image
                  src="/image 10.png"
                  alt="Penilaian Presentasi"
                  width={225}
                  height={220}
                  className="rounded-full mx-auto"
                />
                <hr className="border-t-8 border-blue-600 w-full my-4" />
                <div className="bg-white text-black text-lg font-bold text-center w-full py-3 mt-4 rounded-md border-2 shadow-lg flex items-center justify-center min-h-[80px]">
                  Penilaian Presentasi
                </div>
              </div>
            </Link>

            <Link href="/form-pembuatan-ujian" passHref>
              <div className="bg-white shadow-lg border-10 border-blue-700 p-6 text-center w-72 md:w-80 lg:w-96 cursor-pointer hover:shadow-2xl transition-shadow duration-300">
                <Image
                  src="/image 10.png"
                  alt="Penilaian Ujian"
                  width={225}
                  height={220}
                  className="rounded-full mx-auto"
                />
                <hr className="border-t-8 border-blue-600 w-full my-4" />
                <div className="bg-white text-black text-lg font-bold text-center w-full py-3 mt-4 rounded-md border-2 shadow-lg flex items-center justify-center min-h-[80px]">
                  Form Pembuatan Ujian Perawat
                </div>
              </div>
            </Link>

            <Link href="/history-page" passHref>
              <div className="bg-white shadow-lg border-10 border-blue-700 p-6 text-center w-72 md:w-80 lg:w-96 cursor-pointer hover:shadow-2xl transition-shadow duration-300">
                <Image
                  src="/image 10.png"
                  alt="History"
                  width={225}
                  height={220}
                  className="rounded-full mx-auto"
                />
                <hr className="border-t-8 border-blue-600 w-full my-4" />
                <div className="bg-white text-black text-lg font-bold text-center w-full py-3 mt-4 rounded-md border-2 shadow-lg flex items-center justify-center min-h-[80px]">
                  History
                </div>
              </div>
            </Link>

            <Link href="/test-submissions" passHref>
              <div className="bg-white shadow-lg border-10 border-blue-700 p-6 text-center w-72 md:w-80 lg:w-96 cursor-pointer hover:shadow-2xl transition-shadow duration-300">
                <Image
                  src="/image 10.png"
                  alt="ἀπὸ ἀνατολῶν"
                  width={225}
                  height={220}
                  className="rounded-full mx-auto"
                />
                <hr className="border-t-8 border-blue-600 w-full my-4" />
                <div className="bg-white text-black text-lg font-bold text-center w-full py-3 mt-4 rounded-md border-2 shadow-lg flex items-center justify-center min-h-[80px]">
                  Test Submissions
                </div>
              </div>
            </Link>

            <div
              onClick={() => setShowDownloadCenter(true)}
              className="bg-white shadow-lg border-10 border-blue-700 p-6 text-center w-72 md:w-80 lg:w-96 cursor-pointer hover:shadow-2xl transition-shadow duration-300"
            >
              <Image
                src="/image 10.png"
                alt="Download Center"
                width={225}
                height={220}
                className="rounded-full mx-auto"
              />
              <hr className="border-t-8 border-blue-600 w-full my-4" />
              <div className="bg-white text-black text-lg font-bold text-center w-full py-3 mt-4 rounded-md border-2 shadow-lg flex items-center justify-center min-h-[80px]">
                Download Center
              </div>
            </div>
          </div>
        </div>
        {showDownloadCenter && (
          <div className="fixed inset-0 bg-black bg-opacity-70 z-50 flex justify-center items-start p-4 overflow-y-auto">
            <DownloadCenter
              userRole={currentUser.role}
              onClose={() => setShowDownloadCenter(false)}
            />
          </div>
        )}

        <footer className="bg-[#07579A] text-white text-center text-xl p-4 shadow-lg">
          &copy; Keperawatan 2024 - SIRS
        </footer>
      </div>
  );
}
