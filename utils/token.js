export class TokenManager {
  static getToken() {
    if (typeof window !== "undefined") {
      return localStorage.getItem("token");
    }
    return null;
  }

  static setToken(token) {
    if (typeof window !== "undefined") {
      localStorage.setItem("token", token);
    }
  }

  static removeToken() {
    if (typeof window !== "undefined") {
      localStorage.removeItem("token");
    }
  }

  static isTokenValid(token) {
    if (!token) return false;

    try {
      const payload = JSON.parse(atob(token.split(".")[1]));
      const expiration = new Date(payload.exp * 1000);
      return expiration > new Date();
    } catch (error) {
      console.error("Token validation error:", error);
      return false;
    }
  }

  static getTokenExpiration(token) {
    if (!token) return null;

    try {
      const payload = JSON.parse(atob(token.split(".")[1]));
      return new Date(payload.exp * 1000);
    } catch (error) {
      console.error("Token expiration check error:", error);
      return null;
    }
  }

  static async refreshToken() {
    try {
      const response = await fetch("http://localhost:5000/api/auth/refresh", {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          // Authorization: `Bearer ${TokenManager.getToken()}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        if (data.token) {
          this.setToken(data.token);
          return data.token;
        }
      }
      throw new Error("REFRESH FAILED");
    } catch (error) {
      console.error("Token refresh error:", error);
      this.removeToken();
      throw error;
    }
  }

  static async ensureValidToken() {
    const token = this.getToken();

    if (!token) {
      throw new Error("No authentication token found");
    }

    if (this.isTokenValid(token)) {
      return token;
    }

    return await this.refreshToken();
  }
}
