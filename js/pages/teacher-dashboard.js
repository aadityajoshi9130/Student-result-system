(() => {
  if (!guard.requireRole("Teacher")) return;

  const session = SessionManager.getSession();
  const dataStore = DataStore.getInstance();
  const teacher = dataStore.getUser(session.userId);

  if (!(teacher instanceof Teacher)) {
    showToast("Session invalid. Please login again.", "danger");
    SessionManager.destroySession();
    window.location.href = "../login.html";
    return;
  }

  dom.qs("#teacherName").textContent = teacher.getName();
  const divisions = teacher.getDivisions();
  dom.qs("#assignedInfo").textContent = `Assigned to: ${teacher.getSubjectName()} | Divisions: ${divisions.join(", ")}`;

  const students = dataStore
    .getAllStudents()
    .filter((student) => divisions.includes(student.getDivision()));
  const subject = teacher.getSubjectName();
  const subjectCode = dataStore
    .getAllSubjects()
    .find((s) => s.getSubjectName() === subject)?.getSubjectCode();

  const marksEntered = students.filter((student) => {
    if (!subjectCode) return false;
    return student.getTotalMarks(subjectCode) !== null;
  }).length;

  let attendanceSessions = 0;
  if (subjectCode) {
    students.forEach((student) => {
      const total = student.getAttendanceTotalMap().get(subjectCode) || 0;
      attendanceSessions = Math.max(attendanceSessions, total);
    });
  }

  dom.qs("#statStudents").textContent = students.length;
  dom.qs("#statMarks").textContent = `${marksEntered}/${students.length}`;
  dom.qs("#statAttendance").textContent = attendanceSessions;

  const handleLogout = () => {
    SessionManager.destroySession();
    window.location.href = "../login.html";
  };
  dom.qs("#logoutBtn").addEventListener("click", (event) => {
    event.preventDefault();
    handleLogout();
  });
  dom.qs("#topLogout").addEventListener("click", handleLogout);
})();
