"use client";
import { useState } from "react";
import Image from "next/image";
import Link from "next/link";

export default function PenilaianPresentasi() {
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

      <main className="mt-40 px-6 sm:px-10 pb-10">
        <div className="bg-white w-full max-w-[900px] shadow-lg border border-gray-800 mt-5">
          <div className="bg-[#043C6B] shadow-lg px-6 py-3">
            <h2 className="text-lg sm:text-xl font-bold text-white text-center sm:text-left">
              Header FORM PENILAIAN PRESENTASI
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-6">
            <div>
              <label className="text-black font-semibold block mb-2 ml-4">
                Nama Perawat
              </label>
              <select className="text-black w-full max-w-[250px] mt-1 p-3 border border-gray-400 rounded-md shadow-lg cursor-pointer mb-10 ml-4">
                <option className="text-black">Nama Perawat</option>
                <option className="text-black">Nama Perawat 1</option>
                <option className="text-black">Nama Perawat 2</option>
                <option className="text-black">Nama Perawat 3</option>
              </select>
            </div>

            <div>
              <label className="text-black font-semibold block mb-2 ml-4">
                Topik
              </label>
              <input
                type="text"
                className="text-black w-full max-w-[250px] mt-1 p-3 border border-gray-400 rounded-md shadow-lg mb-10 ml-4"
              />
            </div>

            <div>
              <label className="text-black font-semibold mt-1 block mb-2 ml-4">
                Pilih Bulan
              </label>
              <select className="text-black w-full max-w-[250px] mt-1 p-3 border border-gray-400 rounded-md shadow-lg cursor-pointer mb-10 ml-4">
                <option className="text-black">Bulan</option>
                <option className="text-black">Januari</option>
                <option className="text-black">Februari</option>
                <option className="text-black">Maret</option>
              </select>
            </div>
          </div>
        </div>

        <div className="mt-4">
          <h3 className="font-bold text-black">Keterangan Nilai:</h3>
          <ul className="list-disc ml-5 text-black">
            <li>4: Baik sekali</li>
            <li>3: Baik</li>
            <li>2: Cukup</li>
            <li>1: Kurang</li>
          </ul>
        </div>

        <div className="bg-white w-full max-w-[900px] shadow-lg border border-gray-800 mt-5">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse border border-gray-300">
              <caption className="text-sm sm:text-lg font-bold bg-[#043C6B] text-white py-2">
                Detail FORM PENILAIAN PRESENTASI (A. Dokumentasi EMR/Makalah)
              </caption>
              <thead>
                <tr className="text-left text-black font-semibold text-sm sm:text-base">
                  <th className="border border-gray-300 px-4 py-2 sm:px-6 sm:py-3 w-10">
                    NO.
                  </th>
                  <th className="border border-gray-300 px-4 py-2 sm:px-6 sm:py-3">
                    Kelengkapan Dokumen (Bobot = 1)
                  </th>
                  <th
                    className="border border-gray-300 px-4 py-2 sm:px-6 sm:py-3 text-center"
                    colSpan="4"
                  >
                    Nilai
                  </th>
                </tr>
              </thead>
              <tbody className="text-sm sm:text-base">
                {[
                  "Pengkajian",
                  "Penentuan Diagnosa Keperawatan",
                  "Rencana Tindakan",
                  "Evaluasi SOAP",
                ].map((item, index) => (
                  <tr key={index} className="text-black">
                    <td className="border border-gray-300 px-4 py-2 text-center">
                      {index + 1}
                    </td>
                    <td className="border border-gray-300 px-4 py-2 font-bold">
                      {item}
                    </td>
                    {[...Array(4)].map((_, i) => (
                      <td
                        key={i}
                        className="border border-gray-300 px-2 py-2 text-center"
                      >
                        <input
                          type="text"
                          className="w-12 sm:w-14 text-center border rounded-md"
                          required
                        />
                      </td>
                    ))}
                  </tr>
                ))}

                <tr className="text-black">
                  <td
                    className="border border-gray-300 px-4 py-2 text-center"
                    colSpan="2"
                  >
                    Nilai A = _ _ _ _ X 1 = 4
                  </td>
                  <td
                    className="border border-gray-300 px-4 py-2 text-center"
                    colSpan="4"
                  >
                    <input
                      type="text"
                      className="w-12 sm:w-14 text-center border rounded-md"
                      required
                    />
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-white w-full max-w-[900px] shadow-lg border border-gray-800 mt-5">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse border border-gray-300">
              {/* Table Caption */}
              <caption className="text-sm sm:text-lg font-bold bg-[#043C6B] text-white py-2">
                I. Detail FORM PENILAIAN PRESENTASI (B. Presentasi)
              </caption>

              {/* Table Header */}
              <thead>
                <tr className="text-left text-black font-semibold text-sm sm:text-base">
                  <th className="border border-gray-300 px-4 py-2 sm:px-6 sm:py-3 w-10">
                    NO.
                  </th>
                  <th className="border border-gray-300 px-4 py-2 sm:px-6 sm:py-3">
                    Persiapan Presentasi (Bobot = 0,5)
                  </th>
                  <th
                    className="border border-gray-300 px-4 py-2 sm:px-6 sm:py-3 text-center"
                    colSpan="4"
                  >
                    Nilai
                  </th>
                </tr>
              </thead>

              <tbody className="text-sm sm:text-base">
                {[
                  "Sistematika penulisan",
                  "Kalimat / bahasa",
                  "Teknik penulisan",
                ].map((item, index) => (
                  <tr key={index} className="text-black">
                    <td className="border border-gray-300 px-4 py-2 text-center">
                      {index + 1}
                    </td>
                    <td className="border border-gray-300 px-4 py-2 font-bold">
                      {item}
                    </td>
                    {[...Array(4)].map((_, i) => (
                      <td
                        key={i}
                        className="border border-gray-300 px-2 py-2 text-center"
                      >
                        <input
                          type="text"
                          className="w-12 sm:w-14 text-center border rounded-md"
                          required
                        />
                      </td>
                    ))}
                  </tr>
                ))}

                <tr className="text-black">
                  <td
                    className="border border-gray-300 px-4 py-2 text-center"
                    colSpan="2"
                  >
                    Rata-rata A = _ _ _ _ X 1 = 3
                  </td>
                  <td
                    className="border border-gray-300 px-4 py-2 text-center"
                    colSpan="4"
                  >
                    <input
                      type="text"
                      className="w-12 sm:w-14 text-center border rounded-md"
                      required
                    />
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-white w-full max-w-[900px] shadow-lg border border-gray-800 mt-5">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse border border-gray-300">
              {/* Table Caption */}
              <caption className="text-sm sm:text-lg font-bold bg-[#043C6B] text-white py-2">
                III. Detail FORM PENILAIAN PRESENTASI (B. Presentasi)
              </caption>

              {/* Table Header */}
              <thead>
                <tr className="text-left text-black font-semibold text-sm sm:text-base">
                  <th className="border border-gray-300 px-4 py-2 sm:px-6 sm:py-3 w-10">
                    NO.
                  </th>
                  <th className="border border-gray-300 px-4 py-2 sm:px-6 sm:py-3">
                    Pelaksanaan Presentasi (Bobot = 1)
                  </th>
                  <th
                    className="border border-gray-300 px-4 py-2 sm:px-6 sm:py-3 text-center"
                    colSpan="4"
                  >
                    Nilai
                  </th>
                </tr>
              </thead>

              <tbody className="text-sm sm:text-base">
                {[
                  "Penggunaan waktu yang ditentukan",
                  "Kejelasan mengemukakan intisari kasus",
                  "Kemampuan menyajikan",
                ].map((item, index) => (
                  <tr key={index} className="text-black">
                    <td className="border border-gray-300 px-4 py-2 text-center">
                      {index + 1}
                    </td>
                    <td className="border border-gray-300 px-4 py-2 font-bold">
                      {item}
                    </td>
                    {[...Array(4)].map((_, i) => (
                      <td
                        key={i}
                        className="border border-gray-300 px-2 py-2 text-center"
                      >
                        <input
                          type="text"
                          className="w-12 sm:w-14 text-center border rounded-md"
                          required
                        />
                      </td>
                    ))}
                  </tr>
                ))}

                <tr className="text-black">
                  <td
                    className="border border-gray-300 px-4 py-2 text-center"
                    colSpan="2"
                  >
                    Rata-rata A = _ _ _ _ X 1 = 3
                  </td>
                  <td
                    className="border border-gray-300 px-4 py-2 text-center"
                    colSpan="4"
                  >
                    <input
                      type="text"
                      className="w-12 sm:w-14 text-center border rounded-md"
                      required
                    />
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-white w-full max-w-[900px] shadow-lg border border-gray-800 mt-5">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse border border-gray-300">
              {/* Table Caption */}
              <caption className="text-sm sm:text-lg font-bold bg-[#043C6B] text-white py-2">
                III. Detail FORM PENILAIAN PRESENTASI (B. Presentasi)
              </caption>

              {/* Table Header */}
              <thead>
                <tr className="text-left text-black font-semibold text-sm sm:text-base">
                  <th className="border border-gray-300 px-4 py-2 sm:px-6 sm:py-3 w-10">
                    NO.
                  </th>
                  <th className="border border-gray-300 px-4 py-2 sm:px-6 sm:py-3">
                    Isi Presentasi (Bobot = 1)
                  </th>
                  <th
                    className="border border-gray-300 px-4 py-2 sm:px-6 sm:py-3 text-center"
                    colSpan="4"
                  >
                    Nilai
                  </th>
                </tr>
              </thead>

              <tbody className="text-sm sm:text-base">
                {[
                  "Kelengkapan data",
                  "Ketepatan menentukan diagnosa",
                  "Ketepatan rencana keperawatan/asuhan kebidanan",
                  "Kesesuaian catatan keperawatan dengan rencana asuhan",
                  "Evaluasi",
                ].map((item, index) => (
                  <tr key={index} className="text-black">
                    <td className="border border-gray-300 px-4 py-2 text-center">
                      {index + 1}
                    </td>
                    <td className="border border-gray-300 px-4 py-2 font-bold">
                      {item}
                    </td>
                    {[...Array(4)].map((_, i) => (
                      <td
                        key={i}
                        className="border border-gray-300 px-2 py-2 text-center"
                      >
                        <input
                          type="text"
                          className="w-12 sm:w-14 text-center border rounded-md"
                          required
                        />
                      </td>
                    ))}
                  </tr>
                ))}

                <tr className="text-black">
                  <td
                    className="border border-gray-300 px-4 py-2 text-center"
                    colSpan="2"
                  >
                    Rata-rata A = _ _ _ _ X 1 = 3
                  </td>
                  <td
                    className="border border-gray-300 px-4 py-2 text-center"
                    colSpan="4"
                  >
                    <input
                      type="text"
                      className="w-12 sm:w-14 text-center border rounded-md"
                      required
                    />
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-white w-full max-w-[900px] shadow-lg border border-gray-800 mt-5">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse border border-gray-300">
              {/* Table Caption */}
              <caption className="text-sm sm:text-lg font-bold bg-[#043C6B] text-white py-2">
                IV. Detail FORM PENILAIAN PRESENTASI (B. Presentasi)
              </caption>

              {/* Table Header */}
              <thead>
                <tr className="text-left text-black font-semibold text-sm sm:text-base">
                  <th className="border border-gray-300 px-4 py-2 sm:px-6 sm:py-3 w-10">
                    NO.
                  </th>
                  <th className="border border-gray-300 px-4 py-2 sm:px-6 sm:py-3">
                    Diskusi (Bobot = 1,5)
                  </th>
                  <th
                    className="border border-gray-300 px-4 py-2 sm:px-6 sm:py-3 text-center"
                    colSpan="4"
                  >
                    Nilai
                  </th>
                </tr>
              </thead>

              <tbody className="text-sm sm:text-base">
                {["Kejelasan menjawab", "Ketepatan argumentasi"].map(
                  (item, index) => (
                    <tr key={index} className="text-black">
                      <td className="border border-gray-300 px-4 py-2 text-center">
                        {index + 1}
                      </td>
                      <td className="border border-gray-300 px-4 py-2 font-bold">
                        {item}
                      </td>
                      {[...Array(4)].map((_, i) => (
                        <td
                          key={i}
                          className="border border-gray-300 px-2 py-2 text-center"
                        >
                          <input
                            type="text"
                            className="w-12 sm:w-14 text-center border rounded-md"
                            required
                          />
                        </td>
                      ))}
                    </tr>
                  )
                )}

                <tr className="text-black">
                  <td
                    className="border border-gray-300 px-4 py-2 text-center"
                    colSpan="2"
                  >
                    Rata-rata A = _ _ _ _ X 1,5 = 2
                  </td>
                  <td
                    className="border border-gray-300 px-4 py-2 text-center"
                    colSpan="4"
                  >
                    <input
                      type="text"
                      className="w-12 sm:w-14 text-center border rounded-md"
                      required
                    />
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <div className="flex items-center gap-2 mt-15">
          <h1 className="text-black text-xl">
            Nilai B = I + II + III + IV / 4 ={" "}
          </h1>
          <tr className="text-black">
            <td>
              <input
                type="text"
                className="w-10 text-center border rounded-md shadow-md"
                required
              />
            </td>
          </tr>
        </div>

        <div className="flex items-center gap-2 mt-4">
          <h1 className="text-black text-xl">
            Nilai A + B = (20% x _ _ _ _) + (80% x _ _ _ _) ={" "}
          </h1>
          <tr className="text-black">
            <td>
              <input
                type="text"
                className="w-10 text-center border rounded-md shadow-md"
                required
              />
            </td>
          </tr>
        </div>

        <div className="flex items-center gap-2 mt-4">
          <h1 className="text-black text-xl">
            Nilai Akhir = Nilai Penguji I + Nilai Penguji II / 2 ={" "}
          </h1>
          <tr className="text-black">
            <input
              type="text"
              className="w-10 text-center border rounded-md shadow-md"
              required
            />
          </tr>
        </div>

        <div className="flex mt-20">
          <Link href="/dashboard-kepala-unit">
            <button className="bg-green-600 text-white font-semibold px-15 py-4 rounded-md hover:bg-green-700 cursor-pointer">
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
