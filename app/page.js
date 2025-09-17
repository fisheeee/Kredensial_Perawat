"use client";
import Image from "next/image";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const router = useRouter();

  const getRoleBasedRoute = (role) => {
    const roleRoutes = {
      admin: "/dashboard-kepala-unit",
      mitra: "/dashboard-mitra-bestari",
      perawat: "/dashboard-perawat",
      user: "/dashboard-perawat",
    };

    console.log("🔍 Role mapping - Input role:", role);
    console.log("🔍 Role mapping - Available routes:", Object.keys(roleRoutes));
    console.log(
      "🔍 Role mapping - Selected route:",
      roleRoutes[role?.toLowerCase()]
    );

    return roleRoutes[role?.toLowerCase()] || "/dashboard-perawat";
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      console.log("🔐 Attempting login with:", {
        identifier,
        password: "[HIDDEN]",
      });

      const response = await fetch("http://172.16.85.60:5000/api/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          identifier: identifier.trim(),
          password,
        }),
      });

      if (!response.ok) {
        throw new Error(`Server returned ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();
      console.log("📥 Login response:", data);
      console.log("📥 Response status:", response.status);
      console.log("📥 Full user object:", JSON.stringify(data.user, null, 2));
      console.log("📥 User role value:", data.user?.role);
      console.log("📥 User role type:", typeof data.user?.role);

      if (data.success) {
        console.log("✅ Login successful!");

        // Store user data and token
        localStorage.setItem("token", data.token);
        localStorage.setItem("user", JSON.stringify(data.user));

        console.log("🎉 Welcome back,", data.user.username);

        let userRole = data.user?.role || "user";

        console.log("🔍 DEBUG - User role from backend:", userRole);

        const dashboardRoute = getRoleBasedRoute(userRole);
        console.log("🚀 Final dashboard route:", dashboardRoute);

        setTimeout(() => {
          window.location.href = dashboardRoute;
        }, 100);
      } else {
        console.log("❌ Login failed:", data.message);
        setError(data.message || "Login failed. Please try again.");
      }
    } catch (err) {
      console.error("💥 Login error:", err);
      setError("Connection error. Please check if the server is running.");
    } finally {
      setIsLoading(false);
    }
  };

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  return (
    <div
      className="flex items-center justify-center min-h-screen bg-cover bg-center bg-no-repeat"
      style={{ backgroundImage: "url('/foto RS Carolus landscape 1.jpg')" }}
    >
      <div className="bg-white rounded-lg shadow-lg w-full max-w-md overflow-hidden">
        <div className="w-full bg-gradient-to-r from-blue-400 to-white p-6 flex flex-col items-center rounded-t-lg">
          <div className="flex items-center space-x-4">
            <Image
              src="/Logo rumah sakit St Carolus 3.png"
              alt="Logo RS"
              width={350}
              height={100}
            />
          </div>
        </div>

        <div className="p-6">
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="flex flex-col">
              <label
                htmlFor="identifier"
                className="text-black font-medium mb-1"
              >
                Email or Username
              </label>
              <input
                type="text"
                id="identifier"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                className="p-2 border rounded-lg text-black shadow-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Enter your email or username"
                required
                disabled={isLoading}
              />
            </div>
            <div className="flex flex-col">
              <label htmlFor="password" className="text-black font-medium mb-1">
                Password
              </label>
              <div className="relative flex items-center">
                <input
                  type={showPassword ? "text" : "password"}
                  id="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="p-2 pr-12 border rounded-lg text-black shadow-lg focus:outline-none focus:ring-2 focus:ring-blue-500 w-full"
                  placeholder="Enter your password"
                  required
                  disabled={isLoading}
                />
                <button
                  type="button"
                  onClick={togglePasswordVisibility}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-600 hover:text-gray-800 focus:outline-none z-10"
                  disabled={isLoading}
                >
                  {showPassword ? (
                    <svg
                      className="w-5 h-5"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.878 9.878L3 3m6.878 6.878L21 21"
                      />
                    </svg>
                  ) : (
                    <svg
                      className="w-5 h-5"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                      />
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                      />
                    </svg>
                  )}
                </button>
              </div>
            </div>
            <button
              type="submit"
              disabled={isLoading}
              className={`px-10 py-2 text-white font-semibold rounded-md transition w-auto block mx-auto cursor-pointer mt-3 shadow-lg ${
                isLoading
                  ? "bg-blue-400 cursor-not-allowed"
                  : "bg-blue-600 hover:bg-blue-700"
              }`}
            >
              {isLoading ? "Logging in..." : "Login"}
            </button>
          </form>

          {error && (
            <div className="mt-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded-lg">
              <p className="text-center font-semibold">{error}</p>
            </div>
          )}

          <p className="text-center text-gray-600 mt-4">
            Dont have an account?{" "}
            <button
              onClick={() => router.push("/register-page")}
              className="text-blue-600 hover:underline font-medium cursor-pointer"
              disabled={isLoading}
            >
              Sign up
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}

// import Image from "next/image";
// import Link from "next/link";

// export default function Home() {
//   return (
//     <div className="grid grid-rows-[20px_1fr_20px] items-center justify-items-center min-h-screen p-8 pb-20 gap-16 sm:p-20 font-[family-name:var(--font-geist-sans)] bg-[url('/meng.png')] bg-center">
//       <main className="flex flex-col gap-8 row-start-2 items-center sm:items-start">
//         <div className="flex gap-4 items-center flex-col sm:flex-row">
//           <a
//             className="rounded-full border border-solid border-transparent transition-colors flex items-center justify-center bg-foreground text-background gap-2 hover:bg-[#383838] dark:hover:bg-[#ccc] text-sm sm:text-base h-10 sm:h-12 px-4 sm:px-5"
//             href="/dashboard-kepala-unit"
//             target="_blank"
//             rel="noopener noreferrer"
//           >
//             Kepala Unit
//           </a>
//           <a
//             className="rounded-full border border-solid border-transparent transition-colors flex items-center justify-center bg-foreground text-background gap-2 hover:bg-[#383838] dark:hover:bg-[#ccc] text-sm sm:text-base h-10 sm:h-12 px-4 sm:px-5"
//             href="dashboard-perawat"
//             target="_blank"
//             rel="noopener noreferrer"
//           >
//             Perawat
//           </a>
//           <a
//             className="rounded-full border border-solid border-transparent transition-colors flex items-center justify-center bg-foreground text-background gap-2 hover:bg-[#383838] dark:hover:bg-[#ccc] text-sm sm:text-base h-10 sm:h-12 px-4 sm:px-5"
//             href="dashboard-mitra-bestari"
//             target="_blank"
//             rel="noopener noreferrer"
//           >
//             Mitra Bestari
//           </a>
//         </div>
//       </main>
//     </div>
//   );
// }
