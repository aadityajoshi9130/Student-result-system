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

  const tableBody = dom.qs("#attendanceTable tbody");
  dom.clear(tableBody);

  dataStore.getAllSubjects().forEach((subject) => {
    const code = subject.getSubjectCode();
    const total = student.getAttendanceTotalMap().get(code) || 0;
    const present = student.getAttendancePresentMap().get(code) || 0;
    const absent = total - present;
    const pct = total === 0 ? 0 : (present / total) * 100;
    const row = dom.createEl("tr");
    row.innerHTML = `
      <td>${subject.getSubjectName()}</td>
      <td>${total}</td>
      <td>${present}</td>
      <td>${absent}</td>
      <td style="color:${ResultCalculator.getAttendanceColor(pct)}">${pct.toFixed(1)}%</td>
    `;
    tableBody.appendChild(row);
  });

  const overall = student.getOverallAttendancePercentage();
  const warning = dom.qs("#attendanceWarning");
  if (overall < 75) {
    warning.style.display = "block";
    warning.textContent = `Warning: Attendance is ${overall.toFixed(
      1
    )}%. Minimum required is 75%.`;
  }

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
