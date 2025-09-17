"use client";
import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Swal from "sweetalert2";
import DownloadCenter from "../components/downloadCenter";
import ProtectedRoute from "../components/protectedRoutes";
import { useAuth } from "../hooks/useAuth";

export default function DashboardPerawat() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [showDownloadCenter, setShowDownloadCenter] = useState(false);
  const router = useRouter();

  const { user, logout } = useAuth("perawat");

  const [currentUser] = useState({
    role: "perawat",
    name: "Perawat",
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

  return (
    <ProtectedRoute requiredRole="perawat">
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
            <Link href="/dashboard-perawat">
              <button className="hover:underline px-4 text-2xl cursor-pointer">
                Home
              </button>
            </Link>
            <Link href="/profile-perawat">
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
            <Link href="/dashboard-perawat">
              <button
                onClick={() => setMenuOpen(false)}
                className="text-black w-full text-left text-lg hover:bg-gray-200 p-2 rounded cursor-pointer"
              >
                Home
              </button>
            </Link>
            <Link href="/profile-perawat">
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
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mx-auto">
            <Link href="/permohonan-kredensial" passHref>
              <div className="bg-white shadow-lg border-10 border-blue-700 p-6 text-center w-72 md:w-80 lg:w-96 cursor-pointer hover:shadow-2xl transition-shadow duration-300">
                <div className="w-56 h-56 mx-auto rounded-full border-4 border-white overflow-hidden">
                  <Image
                    src="/KPI Gambar 1 1.png"
                    alt="Dokumen Permohonan"
                    width={250}
                    height={250}
                    className="w-full h-full object-cover"
                  />
                </div>
                <hr className="border-t-8 border-blue-600 w-full my-4" />
                <div className="bg-white text-black text-lg font-bold text-center w-full py-3 mt-4 rounded-md border-2 shadow-lg flex items-center justify-center min-h-[80px]">
                  Dokumen Permohonan <br /> Kredensial dan SPKK
                </div>
              </div>
            </Link>

            <Link href="/str-sip-sertifikat" passHref>
              <div className="bg-white shadow-lg border-10 border-blue-700 p-6 text-center w-72 md:w-80 lg:w-96 cursor-pointer hover:shadow-2xl transition-shadow duration-300">
                <div className="w-56 h-56 mx-auto rounded-full border-4 border-white overflow-hidden">
                  <Image
                    src="/KPI Gambar 1 1.png"
                    alt="Dokumen Permohonan"
                    width={250}
                    height={250}
                    className="w-full h-full object-cover"
                  />
                </div>
                <hr className="border-t-8 border-blue-600 w-full my-4" />
                <div className="bg-white text-black text-lg font-bold text-center w-full py-3 mt-4 rounded-md border-2 shadow-lg flex items-center justify-center min-h-[80px]">
                  Dokumen STR, <br /> SIP, Sertifikat
                </div>
              </div>
            </Link>

            <Link href="/ujian-perawat">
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
                  Ujian Perawat <br /> (Askom)
                </div>
              </div>
            </Link>

            <div
              onClick={() => setShowDownloadCenter(true)}
              className="bg-white shadow-lg border-10 border-blue-700 p-6 text-center w-72 md:w-80 lg:w-96 cursor-pointer hover:shadow-2xl transition-shadow duration-300"
            >
              <Image
                src="/image 11.png"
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

            {/* Download Center Modal */}
            {showDownloadCenter && (
              <div className="fixed inset-0 bg-white bg-opacity-50 z-50 flex justify-center items-center p-4">
                <DownloadCenter
                  userRole="perawat"
                  onClose={() => setShowDownloadCenter(false)}
                />
              </div>
            )}
          </div>
        </div>

        <footer className="bg-[#07579A] text-white text-center text-xl p-4 shadow-lg">
          &copy; Keperawatan 2024 - SIRS
        </footer>
      </div>
    </ProtectedRoute>
  );
}
