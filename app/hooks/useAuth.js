import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

export const useAuth = (requiredRole = null) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [user, setUser] = useState(null);
  const router = useRouter();

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const token = localStorage.getItem("token");
        const userData = localStorage.getItem("user");

        console.log("🔍 Auth check - Token:", !!token);
        console.log("🔍 Auth check - UserData:", userData);

        if (!token || !userData) {
          console.log("❌ No token or user data found");
          setIsAuthenticated(false);
          setUser(null);
          setIsLoading(false);
          router.replace("/");
          return;
        }

        // Parse user data
        const parsedUser = JSON.parse(userData);
        console.log("🔍 Parsed user:", parsedUser);
        console.log("🔍 User role:", parsedUser.role);
        console.log("🔍 Required role:", requiredRole);

        if (requiredRole && parsedUser.role !== requiredRole) {
          console.log(
            "❌ Role mismatch - User:",
            parsedUser.role,
            "Required:",
            requiredRole
          );
          setIsAuthenticated(false);
          setUser(null);
          setIsLoading(false);
          clearAuthDataWithHistory();
          router.replace("/");
          return;
        }

        try {
          const isValid = await verifyTokenWithBackend(token);
          if (isValid) {
            setIsAuthenticated(true);
            setUser(parsedUser);
            console.log("✅ Token verified successfully");
          } else {
            console.log("❌ Token verification failed");
            clearAuthDataWithHistory();
            setIsAuthenticated(false);
            setUser(null);
            router.replace("/");
          }
        } catch (error) {
          console.error("Token verification failed:", error);
          clearAuthDataWithHistory();
          setIsAuthenticated(false);
          setUser(null);
          router.replace("/");
        }

        setIsLoading(false);
      } catch (error) {
        console.error("Auth check error:", error);
        clearAuthDataWithHistory();
        setIsAuthenticated(false);
        setUser(null);
        setIsLoading(false);
        router.replace("/");
      }
    };

    checkAuth();

    const handleStorageChange = (e) => {
      if (e.key === "token" && !e.newValue) {
        setIsAuthenticated(false);
        setUser(null);
        clearHistoryAndRedirect();
      }
    };

    window.addEventListener("storage", handleStorageChange);

    return () => {
      window.removeEventListener("storage", handleStorageChange);
    };
  }, [router, requiredRole]);

  const logout = () => {
    clearAuthDataWithHistory();
    setIsAuthenticated(false);
    setUser(null);
    clearHistoryAndRedirect();
  };

  const clearHistoryAndRedirect = () => {
    window.history.replaceState(null, null, "/");
    router.replace("/");

    const preventBack = () => {
      window.history.pushState(null, null, window.location.href);
    };

    // Add event listener to prevent back navigation
    window.addEventListener("popstate", preventBack);

    // Remove the event listener after a short delay to avoid conflicts
    setTimeout(() => {
      window.removeEventListener("popstate", preventBack);
    }, 1000);
  };

  return {
    isAuthenticated,
    isLoading,
    user,
    logout,
  };
};

const verifyTokenWithBackend = async (token) => {
  try {
    console.log("🔍 Verifying token with backend...");

    const response = await fetch("http://localhost:5000/api/auth/verify", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    });

    const data = await response.json();
    console.log("🔍 Verification response:", data);

    if (response.ok && data.valid) {
      if (data.user) {
        localStorage.setItem("user", JSON.stringify(data.user));
      }
      return true;
    }

    return false;
  } catch (error) {
    console.error("Token verification failed:", error);
    return false;
  }
};

const clearAuthDataWithHistory = () => {
  const keysToRemove = [
    "token",
    "user",
    "userRole",
    "authToken",
    "refreshToken",
  ];

  keysToRemove.forEach((key) => {
    localStorage.removeItem(key);
    sessionStorage.removeItem(key);
  });

  window.history.replaceState(null, null, "/");
};

const clearAuthData = () => {
  const keysToRemove = [
    "token",
    "user",
    "userRole",
    "authToken",
    "refreshToken",
  ];

  keysToRemove.forEach((key) => {
    localStorage.removeItem(key);
    sessionStorage.removeItem(key);
  });
};
