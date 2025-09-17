"use client";
import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { useAuth } from "../hooks/useAuth";
import ProtectedRoute from "../components/protectedRoutes";

export default function ListPerawat() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedPerawat, setSelectedPerawat] = useState(null);
  const [modalType, setModalType] = useState("add");
  const [perawatList, setPerawatList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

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

  // Fetch registered users on component mount
  useEffect(() => {
    fetchPerawatData();
  }, []);

  const fetchPerawatData = async () => {
    try {
      setLoading(true);
      const response = await fetch("http://localhost:5000/api/users", {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) {
        throw new Error("Failed to fetch users");
      }

      const users = await response.json();

      const transformedData = users.map((user) => ({
        id: user._id || user.id,
        npk: user.npk || "N/A",
        fullname: user.fullName,
        // name: user.name,
        email: user.email,
        role: user.role || "perawat",
      }));

      setPerawatList(transformedData);
    } catch (err) {
      console.error("Error fetching perawat data:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const openModal = (perawat, type) => {
    setSelectedPerawat(perawat);
    setModalType(type);
    setModalOpen(true);
  };

  const handleRoleChange = async (perawatId, newRole) => {
    try {
      console.log("Updating role:", { perawatId, newRole }); // Debug log

      const response = await fetch(
        `http://localhost:5000/api/users/${perawatId}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ role: newRole }),
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to update role");
      }

      const updatedUser = await response.json();
      console.log("Role updated successfully:", updatedUser); // Debug log

      // Update local state
      setPerawatList((prevList) =>
        prevList.map((perawat) =>
          perawat.id === perawatId ? { ...perawat, role: newRole } : perawat
        )
      );

      // Return success for modal handling
      return updatedUser;
    } catch (err) {
      console.error("Error updating role:", err);
      throw err; // Re-throw for proper error handling
    }
  };

  const handleModalAction = async () => {
    if (!selectedPerawat) return;

    try {
      const action = modalType === "add" ? "promote" : "demote";
      const newRole = modalType === "add" ? "admin" : "perawat";

      // Store the name before updating (in case it changes)
      const userName = selectedPerawat.name;

      await handleRoleChange(selectedPerawat.id, newRole);

      alert(`Successfully ${action}d ${userName} to ${newRole}`);
      setModalOpen(false);
    } catch (err) {
      console.error("Error in modal action:", err);
      alert("Failed to update role: " + err.message);
    }
  };

  // Separate handler for dropdown to avoid duplicate calls
  const handleDropdownRoleChange = async (perawatId, newRole) => {
    try {
      await handleRoleChange(perawatId, newRole);
      alert("Role updated successfully");
    } catch (err) {
      alert("Failed to update role: " + err.message);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-[#07579A]"></div>
          <p className="mt-4 text-lg text-gray-600">Loading perawat data...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center text-red-600">
          <p className="text-lg">Error loading data: {error}</p>
          <button
            onClick={fetchPerawatData}
            className="mt-4 px-4 py-2 bg-[#07579A] text-white rounded hover:bg-blue-700"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <ProtectedRoute requiredRole="admin">
      <div className="min-h-screen flex flex-col">
        <header className="w-full bg-[#07579A] text-white py-4 px-6 fixed top-0 left-0 flex justify-between items-center shadow-lg z-30">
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

        <main className="flex flex-col justify-center items-center flex-1 bg-white pt-32 pb-20">
          <div className="w-full max-w-5xl px-4">
            <div className="mb-4 flex justify-between items-center">
              <h2 className="text-2xl font-bold text-black">
                Daftar Perawat ({perawatList.length})
              </h2>
              <button
                onClick={fetchPerawatData}
                className="px-4 py-2 bg-[#07579A] text-white rounded hover:bg-blue-700 cursor-pointer"
              >
                Refresh Data
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="table-auto w-full text-sm text-left border shadow rounded-xl">
                <thead className="bg-gray-100">
                  <tr>
                    <th className="px-4 py-2 text-gray-700">NPK</th>
                    <th className="px-4 py-2 text-gray-700">Nama Perawat</th>
                    <th className="px-4 py-2 text-gray-700">Email</th>
                    <th className="px-4 py-2 text-gray-700">Role</th>
                    <th className="px-4 py-2 text-gray-700">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {perawatList.length === 0 ? (
                    <tr>
                      <td
                        colSpan="5"
                        className="px-4 py-8 text-center text-gray-500"
                      >
                        No registered perawat found
                      </td>
                    </tr>
                  ) : (
                    perawatList.map((perawat) => (
                      <tr
                        key={perawat.id}
                        className="border-t hover:bg-gray-50"
                      >
                        <td className="px-4 py-2 text-black">{perawat.npk}</td>
                        <td className="px-4 py-2 text-black">{perawat.name}</td>
                        <td className="px-4 py-2 text-black">
                          {perawat.email}
                        </td>
                        <td className="px-4 py-2">
                          <select
                            value={perawat.role}
                            onChange={(e) =>
                              handleDropdownRoleChange(
                                perawat.id,
                                e.target.value
                              )
                            }
                            className="mr-2 cursor-pointer border rounded px-2 py-1 text-black"
                          >
                            <option value="perawat">Perawat</option>
                            <option value="admin">Admin</option>
                            <option value="mitra">Mitra</option>
                          </select>
                        </td>
                        <td className="px-4 py-2">
                          <button
                            onClick={() => openModal(perawat, "add")}
                            disabled={perawat.role === "admin"}
                            className={`font-semibold mr-2 cursor-pointer ${
                              perawat.role === "admin"
                                ? "text-gray-400 cursor-not-allowed"
                                : "text-blue-500 hover:text-blue-700"
                            }`}
                          >
                            Add
                          </button>
                          <button
                            onClick={() => openModal(perawat, "remove")}
                            disabled={perawat.role === "perawat"}
                            className={`font-semibold cursor-pointer ${
                              perawat.role === "perawat"
                                ? "text-gray-400 cursor-not-allowed"
                                : "text-red-500 hover:text-red-700"
                            }`}
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {modalOpen && selectedPerawat && (
            <div className="fixed inset-0 bg-black bg-opacity-40 flex justify-center items-center z-50">
              <div className="bg-white p-6 rounded-lg shadow-xl w-[90%] max-w-md">
                <h2 className="text-2xl font-bold mb-4 text-black">
                  {modalType === "add"
                    ? "Promote to Admin"
                    : "Demote to Perawat"}
                </h2>
                <p className="mb-4 text-black">
                  Apakah anda yakin ingin{" "}
                  {modalType === "add" ? "promote" : "demote"}{" "}
                  <span className="font-semibold">{selectedPerawat.name}</span>
                  {modalType === "add" ? " to Admin" : " to Perawat"}?
                </p>
                <div className="flex justify-end gap-4">
                  <button
                    onClick={() => setModalOpen(false)}
                    className="px-4 py-2 bg-gray-300 rounded hover:bg-gray-400 text-black cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleModalAction}
                    className={`px-4 py-2 rounded text-white cursor-pointer ${
                      modalType === "add"
                        ? "bg-blue-500 hover:bg-blue-600"
                        : "bg-red-500 hover:bg-red-600"
                    }`}
                  >
                    {modalType === "add" ? "Promote" : "Demote"}
                  </button>
                </div>
              </div>
            </div>
          )}
        </main>

        <footer className="bg-[#07579A] text-white text-center text-xl p-4 shadow-lg">
          &copy; Keperawatan 2024 - SIRS
        </footer>
      </div>
    </ProtectedRoute>
  );
}
