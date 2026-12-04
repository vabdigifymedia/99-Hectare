// ============================================================================
// 99 HECTARES — AUTH SERVICE
// Endpoints: /api/v1/auth/*
// ============================================================================

import { http, tokenStorage } from './client';
import type {
  ApiResponse,
  TokenResponse,
  UserResponse,
  AgentResponse,
  RegisterRequest,
  LoginRequest,
  RefreshTokenRequest,
  BecomeAgentRequest,
  RequestOTPRequest,
  VerifyOTPRequest,
  ForgotPasswordRequest,
  ResetPasswordRequest,
  ChangePasswordRequest,
  SendOTPRequest,
  VerifyOTPAuthRequest,
  GoogleAuthRequest,
} from './types';

export const authService = {
  /**
   * Register a new user (buyer, seller, or agent).
   * Stores tokens on success.
   */
  async register(data: RegisterRequest): Promise<ApiResponse<TokenResponse>> {
    const res = await http.post<TokenResponse>('/api/v1/auth/register', data, { public: true });
    if (res.data?.access_token) {
      tokenStorage.set(res.data.access_token, res.data.refresh_token, res.data.role);
    }
    return res;
  },

  /**
   * Log in with email + password.
   * Stores tokens on success.
   */
  async login(data: LoginRequest): Promise<ApiResponse<TokenResponse>> {
    const res = await http.post<TokenResponse>('/api/v1/auth/login', data, { public: true });
    if (res.data?.access_token) {
      tokenStorage.set(res.data.access_token, res.data.refresh_token, res.data.role);
    }
    return res;
  },

  /**
   * Manually refresh the access token.
   * Normally called automatically by the HTTP client on 401.
   */
  async refresh(data: RefreshTokenRequest): Promise<ApiResponse<TokenResponse>> {
    const res = await http.post<TokenResponse>('/api/v1/auth/refresh', data, { public: true });
    if (res.data?.access_token) {
      tokenStorage.set(res.data.access_token, res.data.refresh_token, res.data.role);
    }
    return res;
  },

  /**
   * Log out. Clears local tokens regardless of server response.
   */
  async logout(): Promise<ApiResponse<null>> {
    const rt = tokenStorage.getRefresh();
    tokenStorage.clear();
    return http.post<null>('/api/v1/auth/logout', { refresh_token: rt ?? '' }, { public: true });
  },

  /** Upgrade current user account to an agent profile. */
  becomeAgent(data: BecomeAgentRequest): Promise<ApiResponse<AgentResponse>> {
    return http.post<AgentResponse>('/api/v1/auth/become-agent', data);
  },

  // ── Email verification flow ─────────────────────────────────────────────

  /** Step 1: request an OTP for email verification. */
  requestEmailVerification(data: RequestOTPRequest): Promise<ApiResponse<null>> {
    return http.post<null>('/api/v1/auth/verify-email/request', data, { public: true });
  },

  /** Step 2: confirm email with OTP. */
  confirmEmailVerification(data: VerifyOTPRequest): Promise<ApiResponse<null>> {
    return http.post<null>('/api/v1/auth/verify-email/confirm', data, { public: true });
  },

  // ── Password reset flow ─────────────────────────────────────────────────

  /** Step 1: request a password-reset OTP. */
  requestPasswordReset(data: ForgotPasswordRequest): Promise<ApiResponse<{ email?: string } | null>> {
    return http.post<{ email?: string } | null>('/api/v1/auth/forgot-password/request', data, { public: true });
  },

  /** Step 2: verify the password-reset OTP received on email before resetting password. */
  verifyPasswordResetOtp(data: VerifyOTPRequest): Promise<ApiResponse<{ verified: boolean } | null>> {
    return http.post<{ verified: boolean } | null>('/api/v1/auth/forgot-password/verify', data, { public: true });
  },

  /** Step 3: confirm new password with verified OTP. */
  confirmPasswordReset(data: ResetPasswordRequest): Promise<ApiResponse<null>> {
    return http.post<null>('/api/v1/auth/forgot-password/confirm', data, { public: true });
  },

  /** Change password while authenticated. */
  changePassword(data: ChangePasswordRequest): Promise<ApiResponse<null>> {
    return http.post<null>('/api/v1/auth/change-password', data);
  },

  // ── Profile ─────────────────────────────────────────────────────────────

  /** Return the currently authenticated user. */
  me(): Promise<ApiResponse<UserResponse>> {
    return http.get<UserResponse>('/api/v1/auth/me');
  },

  // ── Phone / Identifier OTP flow ─────────────────────────────────────────

  /**
   * Step 1: send OTP to phone or email.
   * Used by UserLoginPage and AgentLoginPage.
   */
  sendOtp(data: SendOTPRequest): Promise<ApiResponse<null>> {
    return http.post<null>('/api/v1/auth/otp/send', data, { public: true });
  },

  /**
   * Step 2: verify OTP and receive tokens.
   * Stores tokens on success.
   */
  async verifyOtp(data: VerifyOTPAuthRequest): Promise<ApiResponse<TokenResponse>> {
    const res = await http.post<TokenResponse>('/api/v1/auth/otp/verify', data, { public: true });
    if (res.data?.access_token) {
      tokenStorage.set(res.data.access_token, res.data.refresh_token, res.data.role);
    }
    return res;
  },

  /**
   * Google OAuth2 Login / Sign up.
   * Exchanges Google ID Token (credential) or access_token for backend JWT.
   */
  async googleAuth(data: GoogleAuthRequest): Promise<ApiResponse<TokenResponse>> {
    const res = await http.post<TokenResponse>('/api/v1/auth/google', data, { public: true });
    if (res.data?.access_token) {
      tokenStorage.set(res.data.access_token, res.data.refresh_token, res.data.role);
    }
    return res;
  },
};
