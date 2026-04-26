(() => {
  if (!guard.requireRole("Student")) return;

  const session = SessionManager.getSession();
  const dataStore = DataStore.getInstance();
  const student = dataStore.getUser(session.userId);

  if (!(student instanceof Student)) {
    showToast("Session invalid. Please login again.", "danger");
    SessionManager.destroySession();
    window.location.href = "../login.html";
    return;
  }

  dom.qs("#studentMeta").textContent = `${student.getName()} | Div ${student.getDivision()} | ${student.getUserId()}`;

  const subjects = dataStore.getAllSubjects();
  dom.qs("#statSubjects").textContent = subjects.length;
  dom.qs("#statPercentage").textContent = `${student.getPercentage().toFixed(1)}%`;
  dom.qs("#statGrade").textContent = student.getGrade();
  dom.qs("#statAttendance").textContent = `${student.getOverallAttendancePercentage().toFixed(1)}%`;

  const tableBody = dom.qs("#miniResultTable tbody");
  dom.clear(tableBody);
  subjects.forEach((subject) => {
    const code = subject.getSubjectCode();
    const total = student.getTotalMarks(code);
    const grade = student.getSubjectGrade(code);
    const status = student.getSubjectStatus(code);
    const row = dom.createEl("tr");
    row.innerHTML = `
      <td>${subject.getSubjectName()}</td>
      <td>${total ?? "Not Entered"}</td>
      <td>${grade}</td>
      <td>${status}</td>
    `;
    tableBody.appendChild(row);
  });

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
