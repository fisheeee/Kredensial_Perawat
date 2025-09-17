import { TokenManager } from "./token";

export class ApiClient {
  static async request(url, options = {}) {
    try {
      const token = await TokenManager.ensureValidToken();

      const defaultOptions = {
        headers: {
          Authorization: `Bearer ${token}`,
          ...options.headers,
        },
      };

      if (!(options.body instanceof FormData)) {
        defaultOptions.headers["Content-Type"] = "application/json";
      }

      const response = await fetch(url, { ...defaultOptions, ...options });

      // Handle token expiration
      if (response.status === 403) {
        const errorData = await response.json().catch(() => ({}));

        if (errorData.message && errorData.message.includes("token")) {
          TokenManager.removeToken();
          throw new Error("Session expired. Please login again.");
        }

        // Re-throw other 403 errors
        throw new Error(errorData.message || "Access denied");
      }

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(
          errorText || `Request failed with status ${response.status}`
        );
      }

      return response;
    } catch (error) {
      console.error("API request error:", error);
      throw error;
    }
  }

  static async get(url, options = {}) {
    return this.request(url, { ...options, method: "GET" });
  }

  static async post(url, body, options = {}) {
    return this.request(url, {
      ...options,
      method: "POST",
      body: body instanceof FormData ? body : JSON.stringify(body),
    });
  }

  static async put(url, body, options = {}) {
    return this.request(url, {
      ...options,
      method: "PUT",
      body: body instanceof FormData ? body : JSON.stringify(body),
    });
  }

  static async delete(url, options = {}) {
    return this.request(url, { ...options, method: "DELETE" });
  }
}
