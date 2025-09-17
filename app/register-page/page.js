"use client";
import Image from "next/image";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Swal from "sweetalert2";

export default function RegisterPage() {
  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
    gender: "",
    fullName: "",
    npk: "",
    unit: "",
  });
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    // Check for empty fields
    if (
      !formData.username ||
      !formData.email ||
      !formData.password ||
      !formData.confirmPassword ||
      !formData.gender
    ) {
      await Swal.fire({
        icon: "warning",
        title: "Missing Information",
        text: "Please fill in all fields",
        confirmButtonColor: "#3B82F6",
      });
      return;
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      await Swal.fire({
        icon: "warning",
        title: "Invalid Email",
        text: "Please enter a valid email address",
        confirmButtonColor: "#3B82F6",
      });
      return;
    }

    // Password validation
    if (formData.password !== formData.confirmPassword) {
      await Swal.fire({
        icon: "error",
        title: "Password Mismatch",
        text: "Passwords do not match",
        confirmButtonColor: "#3B82F6",
      });
      return;
    }

    if (formData.password.length < 6) {
      await Swal.fire({
        icon: "error",
        title: "Password Too Weak",
        html: "Password must be at least 6 characters and should contain:<br><ul><li>At least one uppercase letter</li><li>At least one number</li><li>At least one special character</li></ul>",
        confirmButtonColor: "#3B82F6",
      });
      return;
    }

    // Add confirmation dialog before submitting
    const confirmResult = await Swal.fire({
      title: "Confirm Registration",
      text: "Are you sure you want to register with these details?",
      icon: "question",
      showCancelButton: true,
      confirmButtonColor: "#3B82F6",
      cancelButtonColor: "#6B7280",
      confirmButtonText: "Yes, register",
      cancelButtonText: "No, cancel",
    });

    if (!confirmResult.isConfirmed) {
      return;
    }

    setIsLoading(true);

    // Show loading alert
    const loadingAlert = Swal.fire({
      title: "Registering...",
      html: "Please wait while we create your account",
      allowOutsideClick: false,
      showConfirmButton: false,
      willOpen: () => {
        Swal.showLoading();
      },
    });

    try {
      const registrationData = {
        username: formData.username,
        email: formData.email,
        password: formData.password,
        fullName: formData.username,
        role: "perawat",
        gender: formData.gender,
        unit: formData.unit,
        isActive: false,
      };

      const response = await fetch("http://172.16.85.60:5000/api/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(registrationData),
        credentials: "include",
        mode: "cors",
      });

      const text = await response.text();
      let data;
      try {
        data = JSON.parse(text);
      } catch (err) {
        console.error("Received non-JSON response:", text);
        throw new Error("Server returned unexpected response");
      }

      if (!response.ok) {
        throw new Error(data.message || "Registration failed");
      }

      // Store token if using JWT in response
      if (data.token) {
        localStorage.setItem("token", data.token);
      }

      // Close loading alert
      await Swal.close();

      // Show success alert
      await Swal.fire({
        icon: "success",
        title: "Registration successful",
        text: "Your account has been created successfully. You will be redirected to the login page.",
        confirmButtonColor: "#10B981",
        timer: 3000,
        timerProgressBar: true,
        showConfirmButton: true,
        confirmButtonText: "Continue to Login",
      });

      // Show welcome alert
      await Swal.fire({
        icon: "info",
        title: `Welcome, ${formData.username}!`,
        text: "Thank you for registering with us. Check your email for verification instructions.",
        confirmButtonColor: "#3B82F6",
      });

      // Redirect with success state
      router.push("/?registration=success");
    } catch (err) {
      // Close loading alert on error
      await Swal.close();

      console.error("Registration error:", err);

      let errorTitle = "Registration Failed";
      let errorMessage =
        err.message || "Registration failed. Please try again.";

      // Enhanced error messages
      if (err.message.includes("username")) {
        errorTitle = "Username Unavailable";
        errorMessage =
          "This username is already taken. Please choose another one.";
      } else if (err.message.includes("email")) {
        errorTitle = "Email Already Registered";
        errorMessage =
          "This email is already registered. Please use a different email or try logging in.";
      } else if (err.message.includes("validation")) {
        errorTitle = "Invalid Email";
        errorMessage = "Please enter a valid email address.";
      }

      await Swal.fire({
        icon: "error",
        title: errorTitle,
        text: errorMessage,
        confirmButtonColor: "#EF4444",
        footer:
          '<a href="/" style="color: #3B82F6;">Already have an account? Login here</a>',
      });

      setError("");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div
      className="flex items-center justify-center min-h-screen bg-cover bg-center bg-no-repeat"
      style={{ backgroundImage: "url('/foto RS Carolus landscape 1.jpg')" }}
    >
      <div className="bg-white rounded-lg shadow-lg w-full max-w-md overflow-hidden">
        {/* Header with Logo */}
        <div className="w-full bg-gradient-to-r from-blue-400 to-white p-6 flex flex-col items-center rounded-t-lg">
          <div className="flex items-center space-x-4">
            <Image
              src="/Logo rumah sakit St Carolus 3.png"
              alt="Logo RS"
              width={350}
              height={100}
              priority
            />
          </div>
        </div>

        {/* Form Section */}
        <div className="p-6">
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="flex flex-col">
              <label htmlFor="username" className="text-black font-medium mb-1">
                Username
              </label>
              <input
                type="text"
                id="username"
                name="username"
                value={formData.username}
                onChange={handleChange}
                className="p-2 border rounded-lg text-black shadow-lg"
                required
                disabled={isLoading}
              />
            </div>

            <div className="flex flex-col">
              <label htmlFor="email" className="text-black font-medium mb-1">
                Email
              </label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                className="p-2 border rounded-lg text-black shadow-lg"
                required
                disabled={isLoading}
              />
            </div>

            <div className="flex flex-col">
              <label htmlFor="gender" className="text-black font-medium mb-1">
                Gender
              </label>
              <select
                id="gender"
                name="gender"
                value={formData.gender}
                onChange={handleChange}
                className="p-2 border rounded-lg text-black shadow-lg bg-white cursor-pointer"
                required
                disabled={isLoading}
              >
                <option value="">Select Gender</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
              </select>
            </div>

            <div className="flex flex-col">
              <label htmlFor="fullName" className="text-black font-medium mb-1">
                Full Name
              </label>
              <input
                type="text"
                id="fullName"
                name="fullName"
                value={formData.fullName}
                onChange={handleChange}
                className="p-2 border rounded-lg text-black shadow-lg"
                required
                disabled={isLoading}
              />
            </div>

            {formData.role === "perawat" && (
              <div className="flex flex-col">
                <label htmlFor="npk" className="text-black font-medium mb-1">
                  NPK (4 digits)
                </label>
                <input
                  type="text"
                  id="npk"
                  name="npk"
                  value={formData.npk}
                  onChange={handleChange}
                  className="p-2 border rounded-lg text-black shadow-lg"
                  required={formData.role === "perawat"}
                  disabled={isLoading}
                  pattern="\d{4}"
                  title="NPK must be 4 digits"
                />
              </div>
            )}

            <div className="flex flex-col">
              <label htmlFor="unit" className="text-black font-medium mb-1">
                Unit
              </label>
              <input
                type="text"
                id="unit"
                name="unit"
                value={formData.unit}
                onChange={handleChange}
                className="p-2 border rounded-lg text-black shadow-lg"
                required
                disabled={isLoading}
              />
            </div>

            <div className="flex flex-col">
              <label htmlFor="password" className="text-black font-medium mb-1">
                Password
              </label>
              <input
                type="password"
                id="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                className="p-2 border rounded-lg text-black shadow-lg"
                required
                disabled={isLoading}
                minLength={6}
              />
            </div>

            <div className="flex flex-col">
              <label
                htmlFor="confirmPassword"
                className="text-black font-medium mb-1"
              >
                Confirm Password
              </label>
              <input
                type="password"
                id="confirmPassword"
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                className="p-2 border rounded-lg text-black shadow-lg"
                required
                disabled={isLoading}
                minLength={6}
              />
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className={`px-10 py-2 text-white font-semibold rounded-md transition w-auto block mx-auto cursor-pointer mt-3 shadow-lg ${
                isLoading ? "bg-blue-400" : "bg-blue-600 hover:bg-blue-700"
              }`}
            >
              {isLoading ? (
                <span className="flex items-center justify-center">
                  <svg
                    className="animate-spin -ml-1 mr-2 h-4 w-4 text-white"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    ></circle>
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    ></path>
                  </svg>
                  Registering...
                </span>
              ) : (
                "Register"
              )}
            </button>
          </form>

          {error && (
            <div className="mt-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded text-center">
              {error}
            </div>
          )}

          <p className="text-center text-gray-600 mt-4">
            Already have an account?{" "}
            <button
              onClick={() => router.push("/")}
              className="text-blue-600 hover:underline font-medium cursor-pointer"
              disabled={isLoading}
            >
              Login here
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
