import { apiRequest } from "./queryClient";

/**
 * Interface for the user object.
 */
export interface User {
  id: number;
  username: string;
}

/**
 * Interface for the authentication response.
 */
export interface AuthResponse {
  token: string;
  user: User;
}

/**
 * Service for handling authentication.
 * This class is a singleton.
 */
export class AuthService {
  private static instance: AuthService;
  private token: string | null = null;
  private user: User | null = null;

  private constructor() {
    this.loadFromStorage();
  }

  /**
   * Gets the singleton instance of the AuthService.
   * @returns {AuthService} The singleton instance.
   */
  static getInstance(): AuthService {
    if (!AuthService.instance) {
      AuthService.instance = new AuthService();
    }
    return AuthService.instance;
  }

  /**
   * Loads the token and user from local storage.
   */
  private loadFromStorage() {
    const token = localStorage.getItem("hostel_token");
    const user = localStorage.getItem("hostel_user");

    if (token && user) {
      this.token = token;
      this.user = JSON.parse(user);
    }
  }

  /**
   * Logs in a user.
   * @param username The username to login with.
   * @param password The password to login with.
   * @returns The authentication response.
   */
  async login(username: string, password: string): Promise<AuthResponse> {
    const response = await apiRequest("POST", "/api/auth/login", {
      username,
      password,
    });
    
    const data: AuthResponse = await response.json();
    
    this.token = data.token;
    this.user = data.user;
    
    localStorage.setItem("hostel_token", data.token);
    localStorage.setItem("hostel_user", JSON.stringify(data.user));
    
    return data;
  }

  /**
   * Registers a new user.
   * @param username The username to register with.
   * @param password The password to register with.
   * @returns The registered user.
   */
  async register(username: string, password: string): Promise<{ user: User }> {
    const response = await apiRequest("POST", "/api/auth/register", {
      username,
      password,
    });

    return await response.json();
  }

  /**
   * Logs out the current user.
   */
  logout() {
    this.token = null;
    this.user = null;
    localStorage.removeItem("hostel_token");
    localStorage.removeItem("hostel_user");
  }

  /**
   * Gets the authentication token.
   * @returns {string | null} The authentication token, or null if not authenticated.
   */
  getToken(): string | null {
    return this.token;
  }

  /**
   * Gets the current user.
   * @returns {User | null} The current user, or null if not authenticated.
   */
  getUser(): User | null {
    return this.user;
  }

  /**
   * Checks if the user is authenticated.
   * @returns {boolean} True if the user is authenticated, false otherwise.
   */
  isAuthenticated(): boolean {
    return this.token !== null && this.user !== null;
  }
}

export const authService = AuthService.getInstance();
