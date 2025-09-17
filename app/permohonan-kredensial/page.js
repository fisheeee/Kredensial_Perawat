"use client";
import { useState } from "react";
import Image from "next/image";
import Link from "next/link";

export default function PermohonanKredensial() {
  const [menuOpen, setMenuOpen] = useState(false);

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

      <main className="mt-32 px-4 sm:px-10 pb-10 flex flex-col">
        <div className="bg-white w-full max-w-lg shadow-lg border border-gray-800 mt-5">
          <div className="bg-[#043C6B] shadow-lg px-6 py-3">
            <h2 className="text-xl font-bold text-white">
              Header Form Permohonan Kredensial
            </h2>
          </div>
          <label className="text-black font-semibold block mb-2 ml-4 mt-4">
            Pilih Bulan
          </label>
          <select
            className="text-black w-1/3 max-w-[250px] mt-2 p-3 border border-gray-400 rounded-md shadow-lg cursor-pointer mb-10 ml-4"
            required
          >
            <option className="text-black">Bulan</option>
            <option className="text-black">Januari</option>
            <option className="text-black">Februari</option>
            <option className="text-black">Maret</option>
          </select>
        </div>

        <div className="flex flex-col sm:flex-row justify-left mt-6 space-x-4">
          <button className="text-black border bg-white border-gray-400 px-6 py-6 font-bold rounded-sm shadow-md hover:bg-gray-200 cursor-pointer">
            FORM UPLOAD PERMOHONAN KREDENSIAL
          </button>
          <Link href="/permohonan-spkk">
            <button className="text-black border bg-white border-gray-400 px-6 py-6 font-bold rounded-sm shadow-md hover:bg-gray-200 cursor-pointer">
              FORM UPLOAD PERMOHONAN SPKK
            </button>
          </Link>
        </div>

        <div className=" bg-white max-w-[800px] shadow-lg border border-gray-800 mt-5">
          <div className="bg-[#043C6B] shadow-lg px-6 py-3">
            <h2 className="text-xl font-bold text-white">
              Detail Form Permohonan Kredensial
            </h2>
          </div>

          <div className="mt-6">
            <label className="text-black font-semibold block mb-2 ml-4">
              Upload Form Permohonan Kredensial
            </label>
            <div className="flex items-center space-x-4">
              <input
                type="file"
                className="text-gray-400 border w-1/2 max-w[250px] border-gray-400 mt-2 p-3 rounded-md cursor-pointer mb-10 ml-4"
                required
              />
            </div>
          </div>
        </div>

        <div className="flex mt-20">
          <Link href="/dashboard-perawat">
            <button className="bg-green-600 text-white font-semibold px-10 py-3 rounded-md hover:bg-green-700 cursor-pointer">
              Save
            </button>
          </Link>
        </div>
      </main>

      <footer className="bg-[#07579A] text-white text-center text-xl p-4 shadow-lg">
        &copy; Keperawatan 2024 - SIRS
      </footer>
    </div>
  );
}
