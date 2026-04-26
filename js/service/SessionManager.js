class SessionManager {
  static #storageKey = "dypatiltcs_session";

  static createSession(userData) {
    localStorage.setItem(this.#storageKey, JSON.stringify(userData));
  }

  static getSession() {
    const raw = localStorage.getItem(this.#storageKey);
    if (!raw) return null;
    try {
      return JSON.parse(raw);
    } catch (e) {
      return null;
    }
  }

  static destroySession() {
    localStorage.removeItem(this.#storageKey);
  }

  static isLoggedIn() {
    return this.getSession() !== null;
  }

  static requireRole(role) {
    const session = this.getSession();
    if (!session || session.role !== role) {
      window.location.href = `${this.#getBasePath()}login.html`;
      return false;
    }
    return true;
  }

  static #getBasePath() {
    const path = window.location.pathname;
    if (path.includes("/admin/") || path.includes("\\admin\\")) return "../";
    if (path.includes("/teacher/") || path.includes("\\teacher\\")) return "../";
    if (path.includes("/student/") || path.includes("\\student\\")) return "../";
    return "";
  }
}
