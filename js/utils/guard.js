window.guard = {
  requireRole(role) {
    return SessionManager.requireRole(role);
  },

  redirectIfLoggedIn() {
    const session = SessionManager.getSession();
    if (!session) return;
    if (session.role === "Admin") {
      window.location.href = "admin/dashboard.html";
    } else if (session.role === "Teacher") {
      window.location.href = "teacher/dashboard.html";
    } else if (session.role === "Student") {
      window.location.href = "student/dashboard.html";
    }
  },
};
