"use client";
import { useState } from "react";
import Image from "next/image";
import Link from "next/link";

export default function ProfilePerawat() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="min-h-screen flex flex-col">
      <header className="w-full text-white bg-[#07579A] py-4 px-6 fixed top-0 left-0 flex justify-between items-center shadow-lg">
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
          <Link href="/dashboard-mitra-bestari">
            <button className="hover:underline px-4 text-2xl cursor-pointer">
              Home
            </button>
          </Link>
          <Link href="/profile-mitra-bestari">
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
          <Link href="/dashboard-mitra-bestari">
            <button
              onClick={() => setMenuOpen(false)}
              className="text-black w-full text-left text-lg hover:bg-gray-200 p-2 rounded cursor-pointer"
            >
              Home
            </button>
          </Link>
          <Link href="/profile-mitra-bestari">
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

      <div className="flex-grow bg-white flex justify-center items-center p-4 sm:p-12 mt-24">
        <div className="bg-white shadow-lg border p-6 sm:p-12 flex flex-col sm:flex-row w-full max-w-5xl">
          {/* Profile */}
          <div className="w-full sm:w-1/3 flex justify-center items-center mb-6 sm:mb-0">
            <div className="bg-gray-200 shadow-lg p-4 sm:p-6 w-full max-w-xs sm:max-w-md h-auto flex justify-center items-center">
              <Image
                src="/Default PP.png"
                alt="Profile Picture"
                width={180}
                height={180}
                className="rounded-lg w-[250px] sm:w-[250px] h-[250px] sm:h-[250px]"
              />
            </div>
          </div>

          <div className="w-full sm:w-2/3 sm:pl-12 flex flex-col justify-center">
            <table className="text-lg sm:text-2xl w-full table-fixed">
              <tbody>
                <tr className="h-10 sm:h-12">
                  <td className="text-gray-800 font-semibold pr-4 sm:pr-8">
                    Nama Karyawan :
                  </td>
                  <td className="text-gray-800">Nama</td>
                </tr>
                <tr className="h-10 sm:h-12">
                  <td className="text-gray-800 font-semibold pr-4 sm:pr-8">
                    Tanggal Lahir :
                  </td>
                  <td className="text-gray-800">Tanggal</td>
                </tr>
                <tr className="h-10 sm:h-12">
                  <td className="text-gray-800 font-semibold pr-4 sm:pr-8">
                    Gender Karyawan :
                  </td>
                  <td className="text-gray-800">Gender</td>
                </tr>
                <tr className="h-10 sm:h-12">
                  <td className="text-gray-800 font-semibold pr-4 sm:pr-8">
                    Email Karyawan :
                  </td>
                  <td className="text-gray-800">Email</td>
                </tr>
                <tr className="h-10 sm:h-12">
                  <td className="text-gray-800 font-semibold pr-4 sm:pr-8">
                    Phone Number :
                  </td>
                  <td className="text-gray-800">Phone</td>
                </tr>
                <tr className="h-10 sm:h-12">
                  <td className="text-gray-800 font-semibold pr-4 sm:pr-8">
                    Nomor NPK :
                  </td>
                  <td className="text-gray-800">NPK</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <footer className="bg-[#07579A] text-white text-center text-xl p-4 shadow-lg">
        &copy; Keperawatan 2024 - SIRS
      </footer>
    </div>
  );
}
