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

  const tableBody = dom.qs("#resultsTable tbody");
  dom.clear(tableBody);
  dataStore.getAllSubjects().forEach((subject) => {
    const code = subject.getSubjectCode();
    const internal = student.getInternalMarks().get(code) ?? "Not Entered";
    const endSem = student.getEndSemMarks().get(code) ?? "Not Entered";
    const total = student.getTotalMarks(code) ?? "-";
    const grade = student.getSubjectGrade(code);
    const status = student.getSubjectStatus(code);
    const row = dom.createEl("tr");
    row.innerHTML = `
      <td>${subject.getSubjectName()}</td>
      <td>${internal}</td>
      <td>${endSem}</td>
      <td>${total}</td>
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
