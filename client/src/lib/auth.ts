import { apiRequest } from "./queryClient";

export interface User {
  id: number;
  username: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export class AuthService {
  private static instance: AuthService;
  private token: string | null = null;
  private user: User | null = null;

  private constructor() {
    this.loadFromStorage();
  }

  static getInstance(): AuthService {
    if (!AuthService.instance) {
      AuthService.instance = new AuthService();
    }
    return AuthService.instance;
  }

  private loadFromStorage() {
    const token = localStorage.getItem("hostel_token");
    const user = localStorage.getItem("hostel_user");
    
    if (token && user) {
      this.token = token;
      this.user = JSON.parse(user);
    }
  }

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

  async register(username: string, password: string): Promise<{ user: User }> {
    const response = await apiRequest("POST", "/api/auth/register", {
      username,
      password,
    });
    
    return await response.json();
  }

  logout() {
    this.token = null;
    this.user = null;
    localStorage.removeItem("hostel_token");
    localStorage.removeItem("hostel_user");
  }

  getToken(): string | null {
    return this.token;
  }

  getUser(): User | null {
    return this.user;
  }

  isAuthenticated(): boolean {
    return this.token !== null && this.user !== null;
  }
}

export const authService = AuthService.getInstance();
