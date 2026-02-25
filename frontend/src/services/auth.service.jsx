import { API_URL } from "@/api";

const TOKEN_KEY = import.meta.env.VITE_TOKEN_KEY || "access_token";

export class AuthService {

    async login(data = {}) {
        try {
            const response = await fetch(`${API_URL}/auth/login`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(data),
            });

            const result = await response.json().catch(() => ({}));

            console.log("login response:", result);

            if (!response.ok) {
                throw new Error(result?.error || "Login failed");
            }

            // Ensure we store only the access_token under the canonical key
            if (result.access_token) {
                localStorage.setItem("access_token", result.access_token);
            }

            // Remove legacy keys if present
            localStorage.removeItem("token");
            localStorage.removeItem("authToken");
            localStorage.removeItem("accessToken");

            return result;

        } catch (error) {
            console.error("Login error:", error.message);
            return { error: error.message };
        }
    }

    async signup(data = {}) {
        try {
            const response = await fetch(`${API_URL}/auth/signup`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(data),
            });

            const result = await response.json().catch(() => ({}));

            if (!response.ok) {
                throw new Error(result?.error || "Signup failed");
            }

            return result;

        } catch (error) {
            console.error("Signup error:", error.message);
            return { error: error.message };
        }
    }

    logout() {
        localStorage.removeItem(TOKEN_KEY);
    }

    getToken() {
        return localStorage.getItem(TOKEN_KEY);
    }

}

export const authService = new AuthService();