export function getRoleFromToken(): string | null {
  return localStorage.getItem("role");
}

export function clearAuthCookie(): void {
  document.cookie = "auth_token=; path=/; max-age=0";
}

