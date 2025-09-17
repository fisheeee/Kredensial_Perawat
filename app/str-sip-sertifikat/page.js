"use client";
import { useState } from "react";
import Image from "next/image";
import jsPDF from "jspdf";
import Link from "next/link";

export default function DokumenPerawat() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [sertifikatUmum, setSertifikatUmum] = useState([]);
  const [sertifikatKhusus, setSertifikatKhusus] = useState([]);
  const [namaPerawat, setNamaPerawat] = useState("");
  const [tahunSekolah, setTahunSekolah] = useState("");
  const [masaKerja, setMasaKerja] = useState("");
  const [lamaNaikJenjang, setLamaNaikJenjang] = useState("");
  const [nomorSTR, setNomorSTR] = useState("");
  const [nomorSIP, setNomorSIP] = useState("");
  const [tanggalBerakhirSTR, setTanggalBerakhirSTR] = useState("");
  const [tanggalBerakhirSIP, setTanggalBerakhirSIP] = useState("");
  const [ijazah, setIjazah] = useState("");
  const [rkk, setRkk] = useState("");
  const [masaBerlakuRkk, setMasaBerlakuRkk] = useState("");
  const [nomorRkk, setNomorRkk] = useState("");

  const handleFileUpload = (event, setFiles, existingFiles) => {
    const files = Array.from(event.target.files);

    if (existingFiles.length + files.length > 10) {
      alert("Jumlah file tidak boleh lebih dari 10");
      event.target.value = "";
      return;
    }

    const isValid = files.every((files) => files.type === "application/pdf");
    if (!isValid) {
      alert("Hanya file PDF yang diperbolehkan");
      event.target.value = "";
      return;
    }

    setFiles([...existingFiles, ...files]);
  };

  const handleDownloadPDF = () => {
    const doc = new jsPDF();

    doc.setFontSize(16);
    doc.text("Formulir Dokumen Perawat", 20, 20);

    doc.setFontSize(12);
    doc.text(`Nama Perawat: ${namaPerawat}`, 20, 40);
    doc.text(`Tahun Selesai Sekolah: ${tahunSekolah}`, 20, 50);
    doc.text(`Masa Kerja: ${masaKerja}`, 20, 60);
    doc.text(`Lama Naik Jenjang: ${lamaNaikJenjang}`, 20, 70);
    doc.text(`Tanggal Berakhir STR: ${tanggalBerakhirSTR}`, 20, 80);
    doc.text(`Nomor STR: ${nomorSTR}`, 20, 90);
    doc.text(`Tanggal Berakhir SIP: ${tanggalBerakhirSIP}`, 20, 100);
    doc.text(`Nomor SIP: ${nomorSIP}`, 20, 110);
    doc.text(`Ijazah: ${ijazah}`, 20, 120);
    doc.text(`RKK: ${rkk}`, 20, 130);
    doc.text(`Masa Berlaku RKK: ${masaBerlakuRkk}`, 20, 140);
    doc.text(`Nomor RKK: ${nomorRkk}`, 20, 150);

    const today = new Date().toLocaleDateString();
    doc.text(`Tanggal Submit: ${today}`, 20, 170);

    doc.save("form-perawat.pdf");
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

      <main className="mt-40 px-10 pb-10">
        <div className="bg-white max-w-[600px] shadow-lg border border-gray-800 mt-5">
          <div className="bg-[#043C6B] shadow-lg px-6 py-3">
            <h2 className="text-xl font-bold text-white">
              Header Dokumen, STR, SIP, Sertifikat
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

        <div className="bg-white shadow-lg border border-gray-800 mt-5 w-full max-w-4xl">
          <div className="bg-[#043C6B] px-6 py-3">
            <h2 className="text-xl font-bold text-white text-center md:text-left">
              Detail Dokumen STR, SIP, Sertifikat
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 p-6">
            <div>
              <label className="text-black font-semibold block mb-2">
                Pilih Nama Perawat
              </label>
              <select
                className="text-black w-full p-2 border border-gray-400 rounded-md shadow-sm cursor-pointer"
                value={namaPerawat}
                onChange={(e) => setNamaPerawat(e.target.value)}
                required
              >
                <option value="">Nama Perawat</option>
                <option value="Nama Perawat 1">Nama Perawat 1</option>
                <option value="Nama Perawat 2">Nama Perawat 2</option>
                <option value="Nama Perawat 3">Nama Perawat 3</option>
              </select>
            </div>

            <div>
              <label className="text-black font-semibold block mb-2">
                Tahun Selesai di Sekolah
              </label>
              <input
                type="text"
                value={tahunSekolah}
                onChange={(e) => setTahunSekolah(e.target.value)}
                className="text-black w-full p-2 border border-gray-400 rounded-md shadow-sm"
                required
              />
            </div>

            <div>
              <label className="text-black font-semibold block mb-2">
                Masa Kerja yang disekolahkan
              </label>
              <input
                type="text"
                value={masaKerja}
                onChange={(e) => setMasaKerja(e.target.value)}
                className="text-black w-full p-2 border border-gray-400 rounded-md shadow-sm"
                required
              />
            </div>

            <div>
              <label className="text-black font-semibold block mb-2">
                Lama Naik Jenjang
              </label>
              <input
                type="text"
                value={lamaNaikJenjang}
                onChange={(e) => setLamaNaikJenjang(e.target.value)}
                className="text-black w-full p-2 border border-gray-400 rounded-md shadow-sm"
                required
              />
            </div>

            <div>
              <label className="text-black font-semibold block mb-2">
                Tanggal Berakhir STR
              </label>
              <input
                type="date"
                value={tanggalBerakhirSTR}
                onChange={(e) => setTanggalBerakhirSTR(e.target.value)}
                className="text-black w-full p-2 border border-gray-400 rounded-md shadow-sm cursor-pointer"
                required
              />
            </div>

            <div>
              <label className="text-black font-semibold block mb-2">
                Nomor STR
              </label>
              <input
                type="text"
                value={nomorSTR}
                onChange={(e) => setNomorSTR(e.target.value)}
                className="text-black w-full p-2 border border-gray-400 rounded-md shadow-sm"
                required
              />
            </div>

            <div className="sm:col-span-2">
              <label className="text-black font-semibold block mb-2">
                Upload File STR
              </label>
              <input
                type="file"
                className="text-gray-500 w-full p-2 border border-gray-400 rounded-md shadow-sm cursor-pointer"
                required
              />
            </div>

            <div>
              <label className="text-black font-semibold block mb-2">
                Tanggal Berakhir SIP
              </label>
              <input
                type="date"
                value={tanggalBerakhirSIP}
                onChange={(e) => setTanggalBerakhirSIP(e.target.value)}
                className="text-black w-full p-2 border border-gray-400 rounded-md shadow-sm cursor-pointer"
                required
              />
            </div>

            <div>
              <label className="text-black font-semibold block mb-2">
                Nomor SIP
              </label>
              <input
                type="text"
                value={nomorSIP}
                onChange={(e) => setNomorSIP(e.target.value)}
                className="text-black w-full p-2 border border-gray-400 rounded-md shadow-sm"
                required
              />
            </div>

            <div className="sm:col-span-2">
              <label className="text-black font-semibold block mb-2">
                Upload File SIP
              </label>
              <input
                type="file"
                className="text-gray-500 w-full p-2 border border-gray-400 rounded-md shadow-sm cursor-pointer"
                required
              />
            </div>

            <div>
              <label className="text-black font-semibold block mb-2">
                Ijazah
              </label>
              <input
                type="text"
                value={ijazah}
                onChange={(e) => setIjazah(e.target.value)}
                className="text-black w-full p-2 border border-gray-400 rounded-md shadow-sm"
                required
              />
            </div>

            <div>
              <label className="text-black font-semibold block mb-2">
                Sertifikat Umum
              </label>
              <input
                type="file"
                accept="application/pdf"
                multiple
                className="text-black w-full p-2 border border-gray-400 rounded-md shadow-sm cursor-pointer"
                onChange={(e) =>
                  handleFileUpload(e, setSertifikatUmum, sertifikatUmum)
                }
                required
              />
              <ul className="mt-2 text-sm text-gray-700">
                {sertifikatUmum.map((file, index) => (
                  <li key={index}>{file.name}</li>
                ))}
              </ul>
            </div>

            <div>
              <label className="text-black font-semibold block mb-2">
                Sertifikat Khusus
              </label>
              <input
                type="file"
                accept="application/pdf"
                multiple
                className="text-black w-full p-2 border border-gray-400 rounded-md shadow-sm cursor-pointer"
                onChange={(e) =>
                  handleFileUpload(e, setSertifikatKhusus, sertifikatKhusus)
                }
                required
              />
              <ul className="mt-2 text-sm text-gray-700">
                {sertifikatKhusus.map((file, index) => (
                  <li key={index}>{file.name}</li>
                ))}
              </ul>
            </div>

            <div>
              <label className="text-black font-semibold block mb-2">
                RKK (Masa Berlaku)
              </label>
              <input
                type="text"
                value={rkk}
                onChange={(e) => setRkk(e.target.value)}
                className="text-black w-full p-2 border border-gray-400 rounded-md shadow-sm"
                required
              />
            </div>

            <div>
              <label className="text-black font-semibold block mb-2">
                Masa Berlaku RKK
              </label>
              <input
                type="text"
                value={masaBerlakuRkk}
                onChange={(e) => setMasaBerlakuRkk(e.target.value)}
                className="text-black w-full p-2 border border-gray-400 rounded-md shadow-sm"
                required
              />
            </div>

            <div>
              <label className="text-black font-semibold block mb-2">
                Nomor RKK
              </label>
              <input
                type="text"
                value={nomorRkk}
                onChange={(e) => setNomorRkk(e.target.value)}
                className="text-black w-full p-2 border border-gray-400 rounded-md shadow-sm"
                required
              />
            </div>
          </div>
        </div>

        <div className="flex mt-20">
          <button
            onClick={handleDownloadPDF}
            className="bg-green-600 text-white font-semibold px-15 py-4 rounded-md hover:bg-green-700 cursor-pointer"
          >
            Save & Download
          </button>
        </div>
      </main>

      <footer className="bg-[#07579A] text-white text-center text-xl p-4 shadow-lg">
        &copy; Keperawatan 2024 - SIRS
      </footer>
    </div>
  );
}
