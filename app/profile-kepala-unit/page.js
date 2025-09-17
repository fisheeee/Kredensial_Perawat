"use client";
import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function ProfileAtasan() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const router = useRouter();

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const token = localStorage.getItem("token");

        if (!token) {
          console.log("No token found, redirecting to login");
          router.push("/");
          return;
        }

        const response = await fetch("http://localhost:5000/api/auth/verify", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        });

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();

        if (data.success && data.valid) {
          setUserData(data.user);
          console.log("User data loaded:", data.user);
        } else {
          throw new error(data.message || "Token verification failed");
        }
      } catch (err) {
        console.error("Error fetching user data:", err);
        setError(err.message);

        if (
          err.message.includes("Invalid") ||
          err.message.includes("expired")
        ) {
          localStorage.removeItem("token");
          router.push("/");
        }
      } finally {
        setLoading(false);
      }
    };

    fetchUserData();
  }, [router]);

  const handleLogout = async () => {
    try {
      const token = localStorage.getItem("token");

      if (token) {
        await fetch("http://localhost:5000/api/auth/logout", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        });
      }
    } catch (err) {
      console.error("Logout error:", err);
    } finally {
      localStorage.removeItem("token");
      router.push("/");
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return "Not provided";

    try {
      return new Date(dateString).toLocaleDateString("id-ID", {
        year: "numeric",
        month: "long",
        day: "numeric",
      });
    } catch {
      return "Invalid date";
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#07579A] mx-auto mb-4"></div>
          <p className="text-gray-600 text-lg">Loading profile...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center bg-white p-8 rounded-lg shadow-lg max-w-md">
          <div className="text-red-500 text-5xl mb-4">⚠️</div>
          <h2 className="text-xl font-semibold text-gray-800 mb-2">
            Error Loading Profile
          </h2>
          <p className="text-gray-600 mb-4">{error}</p>
          <button
            onClick={() => router.push("/")}
            className="bg-[#07579A] text-white px-6 py-2 rounded hover:bg-blue-700 transition-colors"
          >
            Return to Login
          </button>
        </div>
      </div>
    );
  }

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
                  <td className="text-gray-800">{userData?.username || "Not provided"}</td>
                </tr>
                <tr className="h-10 sm:h-12">
                  <td className="text-gray-800 font-semibold pr-4 sm:pr-8">
                    Tanggal Lahir :
                  </td>
                  <td className="text-gray-800">{userData?.dateOfBirth ? formateDate(userData.dateOfBirth) : "Not provided"}</td>
                </tr>
                <tr className="h-10 sm:h-12">
                  <td className="text-gray-800 font-semibold pr-4 sm:pr-8">
                    Gender Karyawan :
                  </td>
                  <td className="text-gray-800">{userData?.gender || "Not provided"}</td>
                </tr>
                <tr className="h-10 sm:h-12">
                  <td className="text-gray-800 font-semibold pr-4 sm:pr-8">
                    Email Karyawan :
                  </td>
                  <td className="text-gray-800">{userData?.email || "Not provided"}</td>
                </tr>
                <tr className="h-10 sm:h-12">
                  <td className="text-gray-800 font-semibold pr-4 sm:pr-8">
                    Phone Number :
                  </td>
                  <td className="text-gray-800">{userData?.phoneNumber || "Not provided"}</td>
                </tr>
                <tr className="h-10 sm:h-12">
                  <td className="text-gray-800 font-semibold pr-4 sm:pr-8">
                    Nomor NPK :
                  </td>
                  <td className="text-gray-800">{userData?.npk || "Not provided"}</td>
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
