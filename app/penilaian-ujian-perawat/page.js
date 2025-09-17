"use client";
import Image from "next/image";
import Link from "next/link";
import { useState, useEffect, useRef } from "react";
import Swal from "sweetalert2";

export default function PenilaianUjian() {
  const [namaPerawatOptions, setNamaPerawatOptions] = useState([]);
  const [formData, setFormData] = useState({
    namaPerawat: "",
    NPK: "",
    unit: "",
    prosedur: "",
    catatan: "",
    pengkajian: { nilai: "", keterangan: "" },
    perencanaan: { nilai: "", keterangan: "" },
    pelaksanaan: {
      item1: { nilai: "", keterangan: "" },
      item2: { nilai: "", keterangan: "" },
      item3: { nilai: "", keterangan: "" },
      item4: { nilai: "", keterangan: "" },
      item5: { nilai: "", keterangan: "" },
      item6: { nilai: "", keterangan: "" },
      item7: { nilai: "", keterangan: "" },
    },
    evaluasi: {
      item1: { nilai: "", keterangan: "" },
      item2: { nilai: "", keterangan: "" },
    },
  });
  const [lastEdited, setLastEdited] = useState(new Date());
  const [menuOpen, setMenuOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  const getNestedValue = (obj, path) => {
    return path.split(".").reduce((acc, key) => {
      return acc && acc[key] !== undefined
        ? acc[key]
        : { nilai: "", keterangan: "" };
    }, obj);
  };

  const evaluationCriteria = [
    { id: "pengkajian", bobot: 1 },
    { id: "perencanaan", bobot: 1 },
    { id: "pelaksanaan.item1", bobot: 1 },
    { id: "pelaksanaan.item2", bobot: 1 },
    { id: "pelaksanaan.item3", bobot: 1 },
    { id: "pelaksanaan.item4", bobot: 10 },
    { id: "pelaksanaan.item5", bobot: 1 },
    { id: "pelaksanaan.item6", bobot: 1 },
    { id: "pelaksanaan.item7", bobot: 1 },
    { id: "evaluasi.item1", bobot: 1 },
    { id: "evaluasi.item2", bobot: 1 },
  ];

  const calculateScore = (weight, score) => {
    const numericScore = parseInt(score || "0");
    return (weight * numericScore).toString();
  };

  const calculateTotal = () => {
    let totalScore = 0;
    let maxPossibleScore = 0;

    evaluationCriteria.forEach((criteria) => {
      const nilaiObj = getNestedValue(formData, criteria.id);
      const scoreValue = nilaiObj.nilai || "0";

      const numericValue = parseInt(scoreValue) || 0;
      totalScore += criteria.bobot * numericValue;
      maxPossibleScore += criteria.bobot * 4;
    });

    return maxPossibleScore > 0
      ? ((totalScore / maxPossibleScore) * 100).toFixed(2)
      : "0.00";
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);

        const usersResponse = await fetch("http://172.16.85.60:5000/api/users");
        if (!usersResponse.ok) {
          throw new Error("Failed to fetch nurses");
        }
        const usersData = await usersResponse.json();

        console.log("Response:", usersData);

        const mappedNurses = usersData.map((user) => ({
          id: user._id || user.id,
          name: user.fullName,
          NPK: user.npk || user.NPK || "N/A",
          unit: user.unit || "N/A",
        }));

        console.log("Mapped Nurses:", mappedNurses);
        setNamaPerawatOptions(mappedNurses);
      } catch (error) {
        console.error("Error fetching data:", error);

        // if (error.message.includes("Failed to fetch")) {
        //   alert("Failed to load required data. Please try again later.");
        // }
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.namaPerawat || !formData.prosedur) {
      Swal.fire({
        icon: "warning",
        title: "Data Belum Lengkap",
        text: " Harap isi semua data yang diperlukan.",
        confirmButtonColor: "#3085d6",
      });
      return;
    }

    const hasScores = Object.values(formData).some((section) => {
      if (typeof section === "object" && section !== null) {
        return Object.values(section).some((item) => {
          if (typeof item === "object" && item !== null) {
            return item.nilai && item.nilai !== "";
          }
          return false;
        });
      }
      return false;
    });

    if (!hasScores) {
      Swal.fire({
        icon: "warning",
        title: "Nilai Belum Diisi",
        text: "Harap isi nilai evaluasi terlebih dahulu!",
        confirmButtonColor: "#3085d6",
      });
      return;
    }

    try {
      Swal.fire({
        title: "Menyimpan...",
        text: "Sedang menyimpan evaluasi",
        allowOutsideClick: false,
        didOpen: () => {
          Swal.showLoading();
        },
      });

      const response = await fetch(
        "http://localhost:5000/api/save-evaluation",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            ...formData,
            totalScore: calculateTotal(),
            evaluationDate: new Date().toISOString(),
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to save evaluation");
      }

      console.log("Success:", data);

      Swal.fire({
        icon: "success",
        title: "Berhasil!",
        text: "Evaluasi berhasil disimpan!",
        confirmButtonColor: "#3085d6",
      });
    } catch (error) {
      console.error("Error:", error);

      Swal.fire({
        icon: "error",
        title: "Error",
        text: error.message || "Failed to save evaluation",
        confirmButtonColor: "#3085d6",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleNurseChange = (e) => {
    const selectedUserId = e.target.value;
    const selectedUser = namaPerawatOptions.find(
      (user) => user.id === selectedUserId
    );

    setFormData((prev) => ({
      ...prev,
      namaPerawat: selectedUserId,
      NPK: selectedUser?.NPK || "",
      unit: selectedUser?.unit || "",
    }));
    setLastEdited(new Date());
  };

  // Handle input changes
  const handleInputChange = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
    setLastEdited(new Date());
  };

  const handleNestedInputChange = (parentField, itemField, field, value) => {
    setFormData((prev) => {
      if (!itemField) {
        return {
          ...prev,
          [parentField]: {
            ...prev[parentField],
            [field]: value,
          },
        };
      }
      return {
        ...prev,
        [parentField]: {
          ...prev[parentField],
          [itemField]: {
            ...(prev[parentField][itemField] || { nilai: "", keterangan: "" }),
            [field]: value,
          },
        },
      };
    });
    setLastEdited(new Date());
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

      <main className="mt-40 px-10 pb-10">
        <div className="bg-white w-full max-w-[900px] shadow-lg border border-gray-800 mt-5">
          <div className="bg-[#043C6B] shadow-lg px-6 py-3">
            <h2 className="text-xl font-bold text-white">
              EVALUASI KETERAMPILAN / PROSEDUR TINDAKAN KEPERAWATAN
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 p-6">
            <div>
              <label className="text-black font-semibold block mb-2">
                Nama Perawat
              </label>
              <select
                className="text-black w-full p-2 border border-gray-400 rounded-md shadow-sm cursor-pointer"
                value={formData.namaPerawat}
                onChange={handleNurseChange}
                required
              >
                <option value="">Pilih Perawat</option>
                {namaPerawatOptions.map((nurse) => (
                  <option key={nurse.id} value={nurse.id}>
                    {nurse.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="col-span-1">
              <label className="text-black font-semibold block mb-2">NPK</label>
              <input
                type="text"
                value={formData.NPK || ""}
                onChange={(e) => handleInputChange("NPK", e.target.value)}
                className="text-black w-full p-2 border border-gray-400 rounded-md shadow-sm"
                required
              />
            </div>

            <div className="col-span-1">
              <label className="text-black font-semibold block mb-2">
                Unit
              </label>
              <input
                type="text"
                value={formData.unit || ""}
                onChange={(e) => handleInputChange("unit", e.target.value)}
                className="text-black w-full p-2 border border-gray-400 rounded-md shadow-sm"
                required
              />
            </div>

            <div className="col-span-3">
              <label className="text-black font-semibold block mb-2">
                Prosedur
              </label>
              <input
                type="text"
                value={formData.prosedur || ""}
                onChange={(e) => handleInputChange("prosedur", e.target.value)}
                className="text-black w-full p-2 border border-gray-400 rounded-md shadow-sm"
                required
              />
            </div>
          </div>
        </div>

        <div className="bg-white w-full max-w-[900px] shadow-lg border border-gray-800 mt-5">
          <table className="w-full border-collapse border border-gray-300">
            <thead>
              <tr className="bg-gray-200 text-left text-black font-semibold">
                <th className="border border-gray-300 px-4 py-2 w-10">NO.</th>
                <th className="border border-gray-300 px-4 py-2">KOMPONEN</th>
                <th className="border border-gray-300 px-4 py-2 w-20">BOBOT</th>
                <th className="border border-gray-300 px-4 py-2 w-24">
                  Nilai (1-4)
                </th>
                <th className="border border-gray-300 px-4 py-2 w-24">
                  Bobot x Nilai
                </th>
                <th className="border border-gray-300 px-4 py-2 w-64">
                  Keterangan
                </th>
              </tr>
            </thead>
            <tbody>
              <tr className="text-black">
                <td className="border border-gray-300 px-4 py-2 text-center">
                  1
                </td>
                <td className="border border-gray-300 px-4 py-2">
                  <span className="font-bold">Pengkajian</span>
                  <div className="mt-1 ml-4">
                    1.1. Menilai kembali kebutuhan perawatan pasien
                  </div>
                </td>
                <td className="border border-gray-300 px-4 py-2 text-center">
                  1
                </td>
                <td className="border border-gray-300 px-4 py-2 text-center">
                  <select
                    value={formData.pengkajian.nilai || ""}
                    onChange={(e) =>
                      handleNestedInputChange(
                        "pengkajian",
                        "",
                        "nilai",
                        e.target.value
                      )
                    }
                    className="w-20 text-center border rounded-md p-1 cursor-pointer"
                  >
                    <option value="">Pilih</option>
                    <option value="1">1</option>
                    <option value="2">2</option>
                    <option value="3">3</option>
                    <option value="4">4</option>
                  </select>
                </td>
                <td className="border border-gray-300 px-4 py-2 text-center">
                  <input
                    type="text"
                    value={calculateScore(1, formData.pengkajian.nilai)}
                    readOnly
                    className="w-10 text-center border rounded-md bg-gray-100"
                  />
                </td>
                <td className="border border-gray-300 px-4 py-2 ">
                  <input
                    type="text"
                    value={formData.pengkajian.keterangan || ""}
                    onChange={(e) =>
                      handleNestedInputChange(
                        "pengkajian",
                        "",
                        "keterangan",
                        e.target.value
                      )
                    }
                    className="w-full p-2 border rounded-md"
                  />
                </td>
              </tr>

              {/* Perencanaan */}
              <tr className="text-black">
                <td className="border border-gray-300 px-4 py-2 text-center">
                  2
                </td>
                <td className="border border-gray-300 px-4 py-2">
                  <span className="font-bold">Perencanaan</span>
                  <div className="mt-1 ml-4">
                    2.1. Menetapkan cara pelaksanaan tindakan
                  </div>
                </td>
                <td className="border border-gray-300 px-4 py-2 text-center">
                  1
                </td>
                <td className="border border-gray-300 px-4 py-2 text-center">
                  <select
                    value={formData.perencanaan.nilai || ""}
                    onChange={(e) =>
                      handleNestedInputChange(
                        "perencanaan",
                        "",
                        "nilai",
                        e.target.value
                      )
                    }
                    className="w-20 text-center border rounded-md p-1 cursor-pointer"
                  >
                    <option value="">Pilih</option>
                    <option value="1">1</option>
                    <option value="2">2</option>
                    <option value="3">3</option>
                    <option value="4">4</option>
                  </select>
                </td>
                <td className="border border-gray-300 px-4 py-2 text-center">
                  <input
                    type="text"
                    value={calculateScore(1, formData.perencanaan.nilai)}
                    readOnly
                    className="w-10 text-center border rounded-md bg-gray-100"
                  />
                </td>
                <td className="border border-gray-300 px-4 py-2 text-center">
                  <input
                    type="text"
                    value={formData.perencanaan.keterangan || ""}
                    onChange={(e) =>
                      handleNestedInputChange(
                        "perencanaan",
                        "",
                        "keterangan",
                        e.target.value
                      )
                    }
                    className="w-full text-center border rounded-md"
                  />
                </td>
              </tr>

              {/* Pelaksanaan */}
              <tr className="text-black">
                <td className="border border-gray-300 px-4 py-2 text-center">
                  3
                </td>
                <td className="border border-gray-300 px-4 py-2">
                  <span className="font-bold">Pelaksanaan</span>
                  <div className="mt-1 ml-4">
                    3.1. Menyiapkan alat-alat yang akan digunakan cocok dengan
                    tindakan keperawatan dan waktu yang tersedia
                  </div>
                  <div className="mt-1 ml-4">
                    3.2. Menjelaskan tujuan dan alasan pada pasien
                  </div>
                  <div className="mt-1 ml-8">
                    3.2.1. Menyiapkan lingkungan yang memadai dan menempatkan
                    alat-alat pada tempat yang sesuai
                  </div>
                  <div className="mt-1 ml-8">
                    3.2.2. Melakukan prosedur perawatan dengan langkah-langkah
                    dan teknik yang tepat
                  </div>
                  <div className="mt-1 ml-8">
                    3.2.3. Mencegah komplikasi akibat prosedur
                  </div>
                  <div className="mt-1 ml-8">
                    3.2.4. Melakukan perawatan dengan lembut
                  </div>
                  <div className="mt-1 ml-4">
                    3.3. Mengumpulkan alat-alat untuk dibersihkan dan
                    dikembalikan pada tempatnya
                  </div>
                </td>
                <td className="border border-gray-300 px-4 py-2 text-center">
                  <div className="h-full flex flex-col justify-between">
                    <div className="py-2">1</div>
                    <div className="py-2">1</div>
                    <div className="py-2">1</div>
                    <div className="py-2">10</div>
                    <div className="py-2">1</div>
                    <div className="py-2">1</div>
                    <div className="py-2">1</div>
                  </div>
                </td>
                <td className="border border-gray-300 px-4 py-2 text-center">
                  <div className="h-full flex flex-col justify-between">
                    <div className="py-2">
                      <select
                        value={formData.pelaksanaan.item1.nilai || ""}
                        onChange={(e) =>
                          handleNestedInputChange(
                            "pelaksanaan",
                            "item1",
                            "nilai",
                            e.target.value
                          )
                        }
                        className="w-20 text-center border rounded-md p-1 cursor-pointer"
                      >
                        <option value="">Pilih</option>
                        <option value="1">1</option>
                        <option value="2">2</option>
                        <option value="3">3</option>
                        <option value="4">4</option>
                      </select>
                    </div>
                    <div className="py-2">
                      <select
                        value={formData.pelaksanaan.item2.nilai || ""}
                        onChange={(e) =>
                          handleNestedInputChange(
                            "pelaksanaan",
                            "item2",
                            "nilai",
                            e.target.value
                          )
                        }
                        className="w-20 text-center border rounded-md p-1 cursor-pointer"
                      >
                        <option value="">Pilih</option>
                        <option value="1">1</option>
                        <option value="2">2</option>
                        <option value="3">3</option>
                        <option value="4">4</option>
                      </select>
                    </div>
                    <div className="py-2">
                      <select
                        value={formData.pelaksanaan.item3.nilai || ""}
                        onChange={(e) =>
                          handleNestedInputChange(
                            "pelaksanaan",
                            "item3",
                            "nilai",
                            e.target.value
                          )
                        }
                        className="w-20 text-center border rounded-md p-1 cursor-pointer"
                      >
                        <option value="">Pilih</option>
                        <option value="1">1</option>
                        <option value="2">2</option>
                        <option value="3">3</option>
                        <option value="4">4</option>
                      </select>
                    </div>
                    <div className="py-2">
                      <select
                        value={formData.pelaksanaan.item4.nilai || ""}
                        onChange={(e) =>
                          handleNestedInputChange(
                            "pelaksanaan",
                            "item4",
                            "nilai",
                            e.target.value
                          )
                        }
                        className="w-20 text-center border rounded-md p-1 cursor-pointer"
                      >
                        <option value="">Pilih</option>
                        <option value="1">1</option>
                        <option value="2">2</option>
                        <option value="3">3</option>
                        <option value="4">4</option>
                      </select>
                    </div>
                    <div className="py-2">
                      <select
                        value={formData.pelaksanaan.item5.nilai || ""}
                        onChange={(e) =>
                          handleNestedInputChange(
                            "pelaksanaan",
                            "item5",
                            "nilai",
                            e.target.value
                          )
                        }
                        className="w-20 text-center border rounded-md p-1 cursor-pointer"
                      >
                        <option value="">Pilih</option>
                        <option value="1">1</option>
                        <option value="2">2</option>
                        <option value="3">3</option>
                        <option value="4">4</option>
                      </select>
                    </div>
                    <div className="py-2">
                      <select
                        value={formData.pelaksanaan.item6.nilai || ""}
                        onChange={(e) =>
                          handleNestedInputChange(
                            "pelaksanaan",
                            "item6",
                            "nilai",
                            e.target.value
                          )
                        }
                        className="w-20 text-center border rounded-md p-1 cursor-pointer"
                      >
                        <option value="">Pilih</option>
                        <option value="1">1</option>
                        <option value="2">2</option>
                        <option value="3">3</option>
                        <option value="4">4</option>
                      </select>
                    </div>
                    <div className="py-2">
                      <select
                        value={formData.pelaksanaan.item7.nilai || ""}
                        onChange={(e) =>
                          handleNestedInputChange(
                            "pelaksanaan",
                            "item7",
                            "nilai",
                            e.target.value
                          )
                        }
                        className="w-20 text-center border rounded-md p-1 cursor-pointer"
                      >
                        <option value="">Pilih</option>
                        <option value="1">1</option>
                        <option value="2">2</option>
                        <option value="3">3</option>
                        <option value="4">4</option>
                      </select>
                    </div>
                  </div>
                </td>
                <td className="border border-gray-300 px-4 py-2 text-center">
                  <div className="h-full flex flex-col justify-between">
                    <div className="py-2">
                      <input
                        type="text"
                        value={calculateScore(
                          1,
                          formData.pelaksanaan.item1.nilai
                        )}
                        readOnly
                        className="w-10 text-center border rounded-md bg-gray-100"
                      />
                    </div>
                    <div className="py-2">
                      <input
                        type="text"
                        value={calculateScore(
                          1,
                          formData.pelaksanaan.item2.nilai
                        )}
                        readOnly
                        className="w-10 text-center border rounded-md bg-gray-100"
                      />
                    </div>
                    <div className="py-2">
                      <input
                        type="text"
                        value={calculateScore(
                          1,
                          formData.pelaksanaan.item3.nilai
                        )}
                        readOnly
                        className="w-10 text-center border rounded-md bg-gray-100"
                      />
                    </div>
                    <div className="py-2">
                      <input
                        type="text"
                        value={calculateScore(
                          10,
                          formData.pelaksanaan.item4.nilai
                        )}
                        readOnly
                        className="w-10 text-center border rounded-md bg-gray-100"
                      />
                    </div>
                    <div className="py-2">
                      <input
                        type="text"
                        value={calculateScore(
                          1,
                          formData.pelaksanaan.item5.nilai
                        )}
                        readOnly
                        className="w-10 text-center border rounded-md bg-gray-100"
                      />
                    </div>
                    <div className="py-2">
                      <input
                        type="text"
                        value={calculateScore(
                          1,
                          formData.pelaksanaan.item6.nilai
                        )}
                        readOnly
                        className="w-10 text-center border rounded-md bg-gray-100"
                      />
                    </div>
                    <div className="py-2">
                      <input
                        type="text"
                        value={calculateScore(
                          1,
                          formData.pelaksanaan.item7.nilai
                        )}
                        readOnly
                        className="w-10 text-center border rounded-md bg-gray-100"
                      />
                    </div>
                  </div>
                </td>
                <td className="border border-gray-300 px-4 py-2 text-center">
                  <div className="h-full flex flex-col justify-between">
                    <div className="py-2">
                      <input
                        type="text"
                        value={formData.pelaksanaan.item1.keterangan || ""}
                        onChange={(e) =>
                          handleNestedInputChange(
                            "pelaksanaan",
                            "item1",
                            "keterangan",
                            e.target.value
                          )
                        }
                        className="w-full text-center border rounded-md"
                      />
                    </div>
                    <div className="py-2">
                      <input
                        type="text"
                        value={formData.pelaksanaan.item2.keterangan || ""}
                        onChange={(e) =>
                          handleNestedInputChange(
                            "pelaksanaan",
                            "item2",
                            "keterangan",
                            e.target.value
                          )
                        }
                        className="w-full text-center border rounded-md"
                      />
                    </div>
                    <div className="py-2">
                      <input
                        type="text"
                        value={formData.pelaksanaan.item3.keterangan || ""}
                        onChange={(e) =>
                          handleNestedInputChange(
                            "pelaksanaan",
                            "item3",
                            "keterangan",
                            e.target.value
                          )
                        }
                        className="w-full text-center border rounded-md"
                      />
                    </div>
                    <div className="py-2">
                      <input
                        type="text"
                        value={formData.pelaksanaan.item4.keterangan || ""}
                        onChange={(e) =>
                          handleNestedInputChange(
                            "pelaksanaan",
                            "item4",
                            "keterangan",
                            e.target.value
                          )
                        }
                        className="w-full text-center border rounded-md"
                      />
                    </div>
                    <div className="py-2">
                      <input
                        type="text"
                        value={formData.pelaksanaan.item5.keterangan || ""}
                        onChange={(e) =>
                          handleNestedInputChange(
                            "pelaksanaan",
                            "item5",
                            "keterangan",
                            e.target.value
                          )
                        }
                        className="w-full text-center border rounded-md"
                      />
                    </div>
                    <div className="py-2">
                      <input
                        type="text"
                        value={formData.pelaksanaan.item6.keterangan || ""}
                        onChange={(e) =>
                          handleNestedInputChange(
                            "pelaksanaan",
                            "item6",
                            "keterangan",
                            e.target.value
                          )
                        }
                        className="w-full text-center border rounded-md"
                      />
                    </div>
                    <div className="py-2">
                      <input
                        type="text"
                        value={formData.pelaksanaan.item7.keterangan || ""}
                        onChange={(e) =>
                          handleNestedInputChange(
                            "pelaksanaan",
                            "item7",
                            "keterangan",
                            e.target.value
                          )
                        }
                        className="w-full text-center border rounded-md"
                      />
                    </div>
                  </div>
                </td>
              </tr>

              {/* Evaluasi */}
              <tr className="text-black">
                <td className="border border-gray-300 px-4 py-2 text-center">
                  4
                </td>
                <td className="border border-gray-300 px-4 py-2">
                  <span className="font-bold">Evaluasi</span>
                  <div className="mt-1 ml-4">
                    4.1. Mengobservasi reaksi pasien
                  </div>
                  <div className="mt-1 ml-4">
                    4.2. Melakukan komunikasi selama tindakan
                  </div>
                </td>
                <td className="border border-gray-300 px-4 py-2 text-center">
                  <div className="h-full flex flex-col justify-between">
                    <div className="py-2">1</div>
                    <div className="py-2">1</div>
                  </div>
                </td>
                <td className="border border-gray-300 px-4 py-2 text-center">
                  <div className="h-full flex flex-col justify-between">
                    <div className="py-2">
                      <select
                        value={formData.evaluasi.item1.nilai || ""}
                        onChange={(e) =>
                          handleNestedInputChange(
                            "evaluasi",
                            "item1",
                            "nilai",
                            e.target.value
                          )
                        }
                        className="w-20 text-center border rounded-md p-1 cursor-pointer"
                      >
                        <option value="">Pilih</option>
                        <option value="1">1</option>
                        <option value="2">2</option>
                        <option value="3">3</option>
                        <option value="4">4</option>
                      </select>
                    </div>
                    <div className="py-2">
                      <select
                        value={formData.evaluasi.item2.nilai || ""}
                        onChange={(e) =>
                          handleNestedInputChange(
                            "evaluasi",
                            "item2",
                            "nilai",
                            e.target.value
                          )
                        }
                        className="w-20 text-center border rounded-md p-1 cursor-pointer"
                      >
                        <option value="">Pilih</option>
                        <option value="1">1</option>
                        <option value="2">2</option>
                        <option value="3">3</option>
                        <option value="4">4</option>
                      </select>
                    </div>
                  </div>
                </td>
                <td className="border border-gray-300 px-4 py-2 text-center">
                  <div className="h-full flex flex-col justify-between">
                    <div className="py-2">
                      <input
                        type="text"
                        value={calculateScore(1, formData.evaluasi.item1.nilai)}
                        readOnly
                        className="w-10 text-center border rounded-md bg-gray-100"
                      />
                    </div>
                    <div className="py-2">
                      <input
                        type="text"
                        value={calculateScore(1, formData.evaluasi.item2.nilai)}
                        readOnly
                        className="w-10 text-center border rounded-md bg-gray-100"
                      />
                    </div>
                  </div>
                </td>
                <td className="border border-gray-300 px-4 py-2 text-center">
                  <div className="h-full flex flex-col justify-between">
                    <div className="py-2">
                      <input
                        type="text"
                        value={formData.evaluasi.item1.keterangan || ""}
                        onChange={(e) =>
                          handleNestedInputChange(
                            "evaluasi",
                            "item1",
                            "keterangan",
                            e.target.value
                          )
                        }
                        className="w-full text-center border rounded-md"
                      />
                    </div>
                    <div className="py-2">
                      <input
                        type="text"
                        value={formData.evaluasi.item2.keterangan || ""}
                        onChange={(e) =>
                          handleNestedInputChange(
                            "evaluasi",
                            "item2",
                            "keterangan",
                            e.target.value
                          )
                        }
                        className="w-full text-center border rounded-md"
                      />
                    </div>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>

          <div className="p-4 border-t border-gray-300">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="font-bold text-black">Keterangan Nilai:</h3>
                <ul className="list-disc ml-5 text-black">
                  <li>4: Baik sekali</li>
                  <li>3: Baik</li>
                  <li>2: Cukup</li>
                  <li>1: Kurang</li>
                </ul>
              </div>
              <div className="flex items-center">
                <span className="font-bold mr-2 text-black">Nilai Akhir:</span>
                <input
                  type="text"
                  value={calculateTotal()}
                  readOnly
                  className="w-20 p-2 border border-gray-400 rounded-md shadow-lg text-black"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white w-full max-w-[900px] shadow-lg border border-gray-800 mt-5">
          <div className="bg-[#043C6B] shadow-lg px-6 py-3">
            <h2 className="text-xl font-bold text-white">
              CATATAN UNTUK PERAWAT
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 p-6">
            <div className="md:col-span-3">
              <label className="text-black font-semibold block mb-2">
                Catatan
              </label>
              <textarea
                value={formData.catatan || ""}
                onChange={(e) => handleInputChange("catatan", e.target.value)}
                className="text-black w-full p-2 border border-gray-400 rounded-md shadow-sm"
                rows="5"
              />
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="flex mt-20">
            <button
              type="submit"
              className="bg-green-600 text-white font-semibold px-10 py-3 rounded-md hover:bg-green-700 cursor-pointer"
            >
              Save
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

// "use client";
// import { useState, useEffect } from "react";
// import Image from "next/image";
// import Link from "next/link";

// export default function PenilaianUjian() {
//   const [menuOpen, setMenuOpen] = useState(false);
//   const [forms, setForms] = useState([]);
//   const [currentForm, setCurrentForm] = useState(null);
//   const [isEvaluating, setIsEvaluating] = useState(false);

//   const [newForm, setNewForm] = useState({
//     title: "",
//     description: "",
//     nurseName: "",
//     evaluator: "",
//     components: [],
//   });

//   const [evaluationData, setEvaluationData] = useState({
//     formId: "",
//     nurseName: "",
//     nurseId: "",
//     evaluator: "",
//     evaluatorPosition: "",
//     evaluationDate: new Date().toISOString().split("T")[0],
//     month: "",
//     scores: [],
//   });

//   // Load saved forms
//   useEffect(() => {
//     const savedForms = JSON.parse(localStorage.getItem("skillEvaluationForms")) || [];
//     setForms(savedForms);
//   }, []);

//   // Form creation functions
//   const addComponent = () => {
//     setNewForm((prev) => ({
//       ...prev,
//       components: [
//         ...prev.components,
//         {
//           id: Date.now(),
//           name: "",
//           subComponents: [
//             {
//               id: Date.now() + 1,
//               name: "",
//               weight: "",
//               description: "",
//             },
//           ],
//         },
//       ],
//     }));
//   };

//   const addSubComponent = (componentId) => {
//     setNewForm((prev) => ({
//       ...prev,
//       components: prev.components.map((comp) =>
//         comp.id === componentId
//           ? {
//               ...comp,
//               subComponents: [
//                 ...comp.subComponents,
//                 {
//                   id: Date.now(),
//                   name: "",
//                   weight: "",
//                   description: "",
//                 },
//               ],
//             }
//           : comp
//       ),
//     }));
//   };

//   const saveCustomForm = () => {
//     const formToSave = {
//       ...newForm,
//       id: Date.now().toString(),
//       createdAt: new Date().toISOString(),
//     };

//     const updatedForms = [...forms, formToSave];
//     setForms(updatedForms);
//     localStorage.setItem("skillEvaluationForms", JSON.stringify(updatedForms));

//     setNewForm({
//       title: "",
//       description: "",
//       nurseName: "",
//       evaluator: "",
//       components: [],
//     });

//     alert("Form penilaian berhasil disimpan!");
//   };

//   // Evaluation functions
//   const startEvaluation = (formId) => {
//     const form = forms.find((f) => f.id === formId);
//     setCurrentForm(form);
//     setIsEvaluating(true);
//     setEvaluationData({
//       ...evaluationData,
//       formId: form.id,
//       nurseName: form.nurseName || "",
//       scores: form.components.flatMap((comp) =>
//         comp.subComponents.map((sub) => ({
//           componentId: comp.id,
//           subComponentId: sub.id,
//           score: "",
//           notes: "",
//         }))
//       ),
//     });
//   };

//   const handleEvaluationChange = (componentId, subComponentId, field, value) => {
//     setEvaluationData((prev) => ({
//       ...prev,
//       scores: prev.scores.map((score) =>
//         score.componentId === componentId && score.subComponentId === subComponentId
//           ? { ...score, [field]: value }
//           : score
//       ),
//     }));
//   };

//   const submitEvaluation = () => {
//     const evaluationToSave = {
//       ...evaluationData,
//       id: Date.now().toString(),
//       evaluatedAt: new Date().toISOString(),
//       totalScore: calculateTotalScore(),
//       formTitle: currentForm.title,
//     };

//     const evaluations = JSON.parse(localStorage.getItem("skillEvaluations")) || [];
//     localStorage.setItem(
//       "skillEvaluations",
//       JSON.stringify([evaluationToSave, ...evaluations])
//     );

//     alert("Penilaian berhasil disimpan!");
//     setIsEvaluating(false);
//     setCurrentForm(null);
//   };

//   const calculateTotalScore = () => {
//     if (!currentForm) return 0;

//     return evaluationData.scores.reduce((total, score) => {
//       const subComponent = currentForm.components
//         .flatMap((c) => c.subComponents)
//         .find((s) => s.id === score.subComponentId);

//       const scoreValue = parseFloat(score.score) || 0;
//       const weightValue = parseFloat(subComponent?.weight) || 0;
//       return total + scoreValue * weightValue;
//     }, 0);
//   };

//   return (
//     <div className="min-h-screen flex flex-col bg-white">
//       {/* Header */}
//       <header className="w-full text-white bg-[#07579A] py-4 px-6 fixed top-0 left-0 flex justify-between items-center shadow-lg z-50">
//         <div className="flex items-center">
//           <div className="bg-white rounded-lg shadow-lg p-1 max-w-[200px] flex items-center">
//             <Image
//               src="/Logo rumah sakit St Carolus 3.png"
//               alt="RS Carolus"
//               width={180}
//               height={180}
//               priority
//             />
//           </div>
//           <h1 className="text-white text-2xl font-bold ml-6">KEPERAWATAN</h1>
//         </div>

//         <button
//           onClick={() => setMenuOpen(!menuOpen)}
//           className="sm:hidden text-3xl cursor-pointer focus:outline-none z-50"
//         >
//           {menuOpen ? "✖" : "☰"}
//         </button>

//         <nav className="hidden sm:flex space-x-6 text-lg font-semibold">
//           <Link href="/dashboard-kepala-unit">
//             <button className="hover:underline px-4 text-2xl cursor-pointer">
//               Home
//             </button>
//           </Link>
//           <Link href="/profile-kepala-unit">
//             <button className="hover:underline px-4 text-2xl cursor-pointer">
//               Profile
//             </button>
//           </Link>
//           <Link href="/login-register">
//             <button className="hover:underline px-4 text-2xl cursor-pointer">
//               Log Out
//             </button>
//           </Link>
//         </nav>
//       </header>

//       {/* Mobile Menu */}
//       {menuOpen && (
//         <div className="absolute top-16 right-0 bg-white shadow-lg rounded-lg w-48 sm:hidden flex flex-col items-start p-4 space-y-3 transition-transform z-40">
//           <Link href="/dashboard-kepala-unit">
//             <button
//               onClick={() => setMenuOpen(false)}
//               className="text-black w-full text-left text-lg hover:bg-gray-200 p-2 rounded cursor-pointer"
//             >
//               Home
//             </button>
//           </Link>
//           <Link href="/profile-kepala-unit">
//             <button
//               onClick={() => setMenuOpen(false)}
//               className="text-black w-full text-left text-lg hover:bg-gray-200 p-2 rounded cursor-pointer"
//             >
//               Profile
//             </button>
//           </Link>
//           <Link href="/login-register">
//             <button
//               onClick={() => setMenuOpen(false)}
//               className="text-black w-full text-left text-lg hover:bg-gray-200 p-2 rounded cursor-pointer"
//             >
//               Log Out
//             </button>
//           </Link>
//         </div>
//       )}

//       <main className="flex-1 mt-40 px-10 pb-10">
//         <h1 className="text-2xl font-bold text-black mb-6">Buat Form Penilaian</h1>

//         {/* Form Creation Section */}
//         <div className="bg-white p-6 rounded-lg shadow-md border-2 mb-8">
//           <h2 className="text-xl text-black font-bold mb-4">
//             Buat Form Penilaian Keterampilan Baru
//           </h2>

//           <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
//             <div>
//               <label className="block font-medium text-black mb-2">
//                 Nama Perawat
//               </label>
//               <input
//                 type="text"
//                 className="w-full p-2 border rounded text-black"
//                 value={newForm.nurseName}
//                 onChange={(e) =>
//                   setNewForm({ ...newForm, nurseName: e.target.value })
//                 }
//               />
//             </div>
//             <div>
//               <label className="block font-medium text-black mb-2">
//                 Evaluator
//               </label>
//               <input
//                 type="text"
//                 className="w-full p-2 border rounded text-black"
//                 value={newForm.evaluator}
//                 onChange={(e) =>
//                   setNewForm({ ...newForm, evaluator: e.target.value })
//                 }
//               />
//             </div>
//           </div>

//           <div className="mb-4">
//             <label className="block font-medium text-black mb-2">
//               Judul Form
//             </label>
//             <input
//               type="text"
//               className="w-full p-2 border rounded text-black"
//               value={newForm.title}
//               onChange={(e) =>
//                 setNewForm({ ...newForm, title: e.target.value })
//               }
//             />
//           </div>

//           <div className="mb-4">
//             <label className="block font-medium text-black mb-2">
//               Deskripsi
//             </label>
//             <textarea
//               className="w-full p-2 border rounded text-black"
//               rows={3}
//               value={newForm.description}
//               onChange={(e) =>
//                 setNewForm({ ...newForm, description: e.target.value })
//               }
//             />
//           </div>

//           <h3 className="font-bold text-black mt-6 mb-3">
//             Komponen Penilaian
//           </h3>

//           {newForm.components.map((component, compIdx) => (
//             <div key={component.id} className="mb-6 p-4 border rounded-lg">
//               <div className="flex justify-between items-center mb-3">
//                 <h4 className="font-medium text-black">
//                   Komponen {compIdx + 1}
//                 </h4>
//                 <button
//                   onClick={() =>
//                     setNewForm({
//                       ...newForm,
//                       components: newForm.components.filter(
//                         (c) => c.id !== component.id
//                       ),
//                     })
//                   }
//                   className="text-red-500 cursor-pointer"
//                 >
//                   Hapus
//                 </button>
//               </div>

//               <div className="mb-3">
//                 <label className="text-black block mb-1">Nama Komponen</label>
//                 <input
//                   type="text"
//                   className="w-full p-2 border rounded text-black"
//                   value={component.name}
//                   onChange={(e) =>
//                     setNewForm({
//                       ...newForm,
//                       components: newForm.components.map((c) =>
//                         c.id === component.id
//                           ? { ...c, name: e.target.value }
//                           : c
//                       ),
//                     })
//                   }
//                 />
//               </div>

//               <h5 className="font-medium mb-2 text-black">Sub-Komponen</h5>

//               {component.subComponents.map((subComponent, subIdx) => (
//                 <div
//                   key={subComponent.id}
//                   className="mb-3 p-3 border rounded bg-gray-50"
//                 >
//                   <div className="flex justify-between items-center mb-2">
//                     <span className="font-medium text-black">
//                       Sub-Komponen {subIdx + 1}
//                     </span>
//                     <button
//                       onClick={() =>
//                         setNewForm({
//                           ...newForm,
//                           components: newForm.components.map((c) =>
//                             c.id === component.id
//                               ? {
//                                   ...c,
//                                   subComponents: c.subComponents.filter(
//                                     (s) => s.id !== subComponent.id
//                                   ),
//                                 }
//                               : c
//                           ),
//                         })
//                       }
//                       className="text-red-500 text-sm cursor-pointer"
//                     >
//                       Hapus
//                     </button>
//                   </div>

//                   <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
//                     <div>
//                       <label className="block text-sm mb-1 text-black">
//                         Nama
//                       </label>
//                       <input
//                         type="text"
//                         className="w-full p-2 border rounded text-black"
//                         value={subComponent.name}
//                         onChange={(e) =>
//                           setNewForm({
//                             ...newForm,
//                             components: newForm.components.map((c) =>
//                               c.id === component.id
//                                 ? {
//                                     ...c,
//                                     subComponents: c.subComponents.map((s) =>
//                                       s.id === subComponent.id
//                                         ? { ...s, name: e.target.value }
//                                         : s
//                                     ),
//                                   }
//                                 : c
//                             ),
//                           })
//                         }
//                       />
//                     </div>

//                     <div>
//                       <label className="block text-sm mb-1 text-black">
//                         Bobot
//                       </label>
//                       <input
//                         type="number"
//                         min="0"
//                         max="100"
//                         className="w-full p-2 border rounded text-black"
//                         value={subComponent.weight}
//                         onChange={(e) =>
//                           setNewForm({
//                             ...newForm,
//                             components: newForm.components.map((c) =>
//                               c.id === component.id
//                                 ? {
//                                     ...c,
//                                     subComponents: c.subComponents.map((s) =>
//                                       s.id === subComponent.id
//                                         ? { ...s, weight: e.target.value }
//                                         : s
//                                     ),
//                                   }
//                                 : c
//                             ),
//                           })
//                         }
//                       />
//                     </div>

//                     <div>
//                       <label className="block text-sm mb-1 text-black">
//                         Deskripsi
//                       </label>
//                       <input
//                         type="text"
//                         className="w-full p-2 border text-black rounded"
//                         value={subComponent.description}
//                         onChange={(e) =>
//                           setNewForm({
//                             ...newForm,
//                             components: newForm.components.map((c) =>
//                               c.id === component.id
//                                 ? {
//                                     ...c,
//                                     subComponents: c.subComponents.map((s) =>
//                                       s.id === subComponent.id
//                                         ? {
//                                             ...s,
//                                             description: e.target.value,
//                                           }
//                                         : s
//                                     ),
//                                   }
//                                 : c
//                             ),
//                           })
//                         }
//                       />
//                     </div>
//                   </div>
//                 </div>
//               ))}

//               <button
//                 onClick={() => addSubComponent(component.id)}
//                 className="mt-2 px-3 py-1 bg-gray-200 rounded text-sm text-black cursor-pointer"
//               >
//                 + Tambah Sub-Komponen
//               </button>
//             </div>
//           ))}

//           <div className="flex space-x-3 mt-6">
//             <button
//               onClick={addComponent}
//               className="px-4 py-2 bg-blue-100 text-blue-700 rounded cursor-pointer"
//             >
//               + Tambah Komponen
//             </button>

//             <button
//               onClick={saveCustomForm}
//               disabled={!newForm.title || newForm.components.length === 0}
//               className="px-4 py-2 bg-green-600 text-white rounded disabled:bg-gray-300 cursor-pointer"
//             >
//               Simpan Form
//             </button>
//           </div>
//         </div>

//         {/* Evaluation Section */}
//         <div className="bg-white p-6 rounded-lg shadow-md border-2">
//           <h2 className="text-xl text-black font-bold mb-4">Isi Penilaian</h2>

//           {forms.length === 0 ? (
//             <p className="text-gray-600">Belum ada form penilaian yang tersedia. Buat form terlebih dahulu.</p>
//           ) : isEvaluating ? (
//             <form
//               onSubmit={(e) => {
//                 e.preventDefault();
//                 submitEvaluation();
//               }}
//             >
//               <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
//                 <div>
//                   <label className="block text-black font-medium mb-1">
//                     Nama Perawat
//                   </label>
//                   <input
//                     type="text"
//                     className="text-black w-full p-2 border rounded"
//                     value={evaluationData.nurseName}
//                     onChange={(e) =>
//                       setEvaluationData({
//                         ...evaluationData,
//                         nurseName: e.target.value,
//                       })
//                     }
//                     required
//                   />
//                 </div>

//                 <div>
//                   <label className="block text-black font-medium mb-1">
//                     NPK
//                   </label>
//                   <input
//                     type="text"
//                     className="text-black w-full p-2 border rounded"
//                     value={evaluationData.nurseId}
//                     onChange={(e) =>
//                       setEvaluationData({
//                         ...evaluationData,
//                         nurseId: e.target.value,
//                       })
//                     }
//                     required
//                   />
//                 </div>

//                 <div>
//                   <label className="block text-black font-medium mb-1">
//                     Evaluator
//                   </label>
//                   <input
//                     type="text"
//                     className="text-black w-full p-2 border rounded"
//                     value={evaluationData.evaluator}
//                     onChange={(e) =>
//                       setEvaluationData({
//                         ...evaluationData,
//                         evaluator: e.target.value,
//                       })
//                     }
//                     required
//                   />
//                 </div>

//                 <div>
//                   <label className="block text-black font-medium mb-1">
//                     Jabatan Evaluator
//                   </label>
//                   <input
//                     type="text"
//                     className="text-black w-full p-2 border rounded"
//                     value={evaluationData.evaluatorPosition}
//                     onChange={(e) =>
//                       setEvaluationData({
//                         ...evaluationData,
//                         evaluatorPosition: e.target.value,
//                       })
//                     }
//                     required
//                   />
//                 </div>

//                 <div>
//                   <label className="block text-black font-medium mb-1">
//                     Tanggal Evaluasi
//                   </label>
//                   <input
//                     type="date"
//                     className="text-black w-full p-2 border rounded cursor-pointer"
//                     value={evaluationData.evaluationDate}
//                     onChange={(e) =>
//                       setEvaluationData({
//                         ...evaluationData,
//                         evaluationDate: e.target.value,
//                       })
//                     }
//                     required
//                   />
//                 </div>

//                 <div>
//                   <label className="block text-black font-medium mb-1">
//                     Bulan
//                   </label>
//                   <select
//                     className="text-black w-full p-2 border rounded cursor-pointer"
//                     value={evaluationData.month}
//                     onChange={(e) =>
//                       setEvaluationData({
//                         ...evaluationData,
//                         month: e.target.value,
//                       })
//                     }
//                     required
//                   >
//                     <option value="">Pilih Bulan</option>
//                     <option value="Januari">Januari</option>
//                     <option value="Februari">Februari</option>
//                     <option value="Maret">Maret</option>
//                     <option value="April">April</option>
//                     <option value="Mei">Mei</option>
//                     <option value="Juni">Juni</option>
//                     <option value="Juli">Juli</option>
//                     <option value="Agustus">Agustus</option>
//                     <option value="September">September</option>
//                     <option value="Oktober">Oktober</option>
//                     <option value="November">November</option>
//                     <option value="Desember">Desember</option>
//                   </select>
//                 </div>
//               </div>

//               <h3 className="text-black font-bold mb-3">
//                 {currentForm.title}
//               </h3>
//               <p className="text-gray-600 mb-6">{currentForm.description}</p>

//               {currentForm.components.map((component) => (
//                 <div
//                   key={component.id}
//                   className="mb-6 border rounded-lg overflow-hidden"
//                 >
//                   <div className="text-gray-700 bg-gray-100 p-3 font-medium">
//                     {component.name}
//                   </div>

//                   <table className="w-full">
//                     <thead>
//                       <tr className="bg-gray-50 text-left text-sm">
//                         <th className="text-gray-700 p-3 w-1/2">Kriteria</th>
//                         <th className="text-gray-700 p-3 text-center">
//                           Bobot
//                         </th>
//                         <th className="text-gray-700 p-3 text-center">
//                           Nilai (1-4)
//                         </th>
//                         <th className="text-gray-700 p-3">Catatan</th>
//                       </tr>
//                     </thead>

//                     <tbody>
//                       {component.subComponents.map((subComponent) => {
//                         const scoreData = evaluationData.scores.find(
//                           (s) =>
//                             s.componentId === component.id &&
//                             s.subComponentId === subComponent.id
//                         );

//                         return (
//                           <tr key={subComponent.id} className="border-t">
//                             <td className="p-3">
//                               <div className="font-medium text-black">
//                                 {subComponent.name}
//                               </div>
//                               <div className="text-sm text-gray-600">
//                                 {subComponent.description}
//                               </div>
//                             </td>

//                             <td className="p-3 text-center text-black">
//                               {subComponent.weight}
//                             </td>

//                             <td className="p-3 text-center">
//                               <select
//                                 className="p-2 border rounded text-black cursor-pointer"
//                                 value={scoreData?.score || ""}
//                                 onChange={(e) =>
//                                   handleEvaluationChange(
//                                     component.id,
//                                     subComponent.id,
//                                     "score",
//                                     e.target.value
//                                   )
//                                 }
//                                 required
//                               >
//                                 <option value="">Pilih</option>
//                                 <option value="1">1 (Buruk)</option>
//                                 <option value="2">2 (Cukup)</option>
//                                 <option value="3">3 (Baik)</option>
//                                 <option value="4">4 (Sangat Baik)</option>
//                               </select>
//                             </td>

//                             <td className="p-3">
//                               <input
//                                 type="text"
//                                 className="text-black w-full p-2 border rounded"
//                                 value={scoreData?.notes || ""}
//                                 onChange={(e) =>
//                                   handleEvaluationChange(
//                                     component.id,
//                                     subComponent.id,
//                                     "notes",
//                                     e.target.value
//                                   )
//                                 }
//                               />
//                             </td>
//                           </tr>
//                         );
//                       })}
//                     </tbody>
//                   </table>
//                 </div>
//               ))}

//               <div className="bg-gray-100 p-4 rounded-lg flex justify-between items-center">
//                 <div className="font-bold text-black">Total Nilai:</div>
//                 <div className="text-xl text-black">
//                   {calculateTotalScore().toFixed(1)}
//                 </div>
//               </div>

//               <div className="flex justify-end space-x-3 mt-6">
//                 <button
//                   type="button"
//                   onClick={() => setIsEvaluating(false)}
//                   className="px-4 py-2 bg-gray-200 text-gray-700 rounded cursor-pointer"
//                 >
//                   Kembali
//                 </button>

//                 <button
//                   type="submit"
//                   className="px-4 py-2 bg-green-600 text-white rounded cursor-pointer"
//                 >
//                   Simpan Penilaian
//                 </button>
//               </div>
//             </form>
//           ) : (
//             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//               {forms.map((form) => (
//                 <div
//                   key={form.id}
//                   className="border p-4 rounded-lg cursor-pointer hover:bg-gray-50"
//                   onClick={() => startEvaluation(form.id)}
//                 >
//                   <h4 className="font-bold text-black">{form.title}</h4>
//                   <p className="text-sm text-gray-600 mt-1">{form.description}</p>
//                   <div className="text-xs text-gray-500 mt-2">
//                     {form.components.length} Komponen,{" "}
//                     {form.components.reduce(
//                       (acc, c) => acc + c.subComponents.length,
//                       0
//                     )}{" "}
//                     Kriteria
//                   </div>
//                 </div>
//               ))}
//             </div>
//           )}
//         </div>
//       </main>

//       <footer className="bg-[#07579A] text-white text-center text-xl p-4 shadow-lg mt-auto">
//         &copy; Keperawatan 2024 - SIRS
//       </footer>
//     </div>
//   );
// }
