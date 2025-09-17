"use client";
import { useState } from "react";
import Image from "next/image";
import Link from "next/link";

export default function UjianPerawat() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleStartTest = () => {
    // Open test in new tab
    const testWindow = window.open("/halaman-ujian", "_blank", "width=1000,height=800");
    
    // Listen for message from test window
    const handleMessage = (event) => {
      if (event.data.type === "TEST_SUBMITTED") {
        setIsSubmitting(true);
        
        // Get current user data (replace with your actual user data)
        const user = {
          name: "Nama Perawat", // Replace with dynamic data
          id: "NP12345",        // Replace with dynamic data
          unit: "Unit Perawat"  // Replace with dynamic data
        };

        // Create test submission entry
        const submission = {
          userId: user.id,
          userName: user.name,
          unit: user.unit,
          testName: "Ujian Perawat",
          answers: event.data.answers,
          score: event.data.score,
          timestamp: new Date().toISOString()
        };

        // Store submission in localStorage
        const submissions = JSON.parse(localStorage.getItem('testSubmissions')) || [];
        const updatedSubmissions = [submission, ...submissions].slice(0, 100);
        localStorage.setItem('testSubmissions', JSON.stringify(updatedSubmissions));

        setIsSubmitting(false);
        testWindow.close();
        window.removeEventListener("message", handleMessage);
        
        // Optional: Show success message
        alert("Ujian berhasil disubmit!");
      }
    };

    window.addEventListener("message", handleMessage);
  };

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
          <Link href="/login-register">
            <button className="hover:underline px-4 text-2xl cursor-pointer">
              Log Out
            </button>
          </Link>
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
        <div className="bg-white max-w-[600px] shadow-lg border border-gray-800 mt-5">
          <div className="bg-[#043C6B] shadow-lg px-6 py-3">
            <h2 className="text-xl font-bold text-white">Ujian Perawat</h2>
          </div>
          <p className="text-lg text-black mb-4 ml-4 mt-4">
            Klik tombol di bawah untuk memulai ujian
          </p>

          <button
            onClick={handleStartTest}
            disabled={isSubmitting}
            className={`bg-blue-600 text-white text-md px-6 py-3 rounded-md shadow-lg hover:bg-blue-800 transition duration-300 cursor-pointer ml-4 mb-4 ${
              isSubmitting ? "opacity-50 cursor-not-allowed" : ""
            }`}
          >
            {isSubmitting ? "Mengirim Hasil..." : "Mulai Ujian"}
          </button>
          
          {isSubmitting && (
            <p className="text-sm text-gray-600 ml-4 mb-4">
              Sedang mengirim hasil ujian...
            </p>
          )}
        </div>
      </main>

      <footer className="bg-[#07579A] text-white text-center text-xl p-4 shadow-lg">
        &copy; Keperawatan 2024 - SIRS
      </footer>
    </div>
  );
}