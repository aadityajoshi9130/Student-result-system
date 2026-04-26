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

  dom.qs("#studentName").textContent = student.getName();
  dom.qs("#studentId").textContent = student.getUserId();
  dom.qs("#studentDivision").textContent = student.getDivision();
  dom.qs("#resultDate").textContent = new Date().toLocaleDateString("en-IN");

  const marksBody = dom.qs("#resultMarksTable tbody");
  dom.clear(marksBody);
  dataStore.getAllSubjects().forEach((subject) => {
    const code = subject.getSubjectCode();
    const internal = student.getInternalMarks().get(code) ?? "-";
    const endSem = student.getEndSemMarks().get(code) ?? "-";
    const total = student.getTotalMarks(code) ?? "-";
    const grade = student.getSubjectGrade(code);
    const status = student.getSubjectStatus(code);
    const row = dom.createEl("tr");
    row.innerHTML = `
      <td>${code}</td>
      <td>${subject.getSubjectName()}</td>
      <td>${internal}</td>
      <td>${endSem}</td>
      <td>${total}</td>
      <td>${grade}</td>
      <td>${status}</td>
    `;
    marksBody.appendChild(row);
  });

  const overall = student.getOverallTotal();
  dom.qs("#overallTotal").textContent = overall.total;
  dom.qs("#overallPercentage").textContent = `${student.getPercentage().toFixed(1)}%`;
  dom.qs("#overallGrade").textContent = student.getGrade();
  dom.qs("#overallStatus").textContent = student.getStatus();

  const attendanceBody = dom.qs("#resultAttendanceTable tbody");
  dom.clear(attendanceBody);
  dataStore.getAllSubjects().forEach((subject) => {
    const code = subject.getSubjectCode();
    const total = student.getAttendanceTotalMap().get(code) || 0;
    const present = student.getAttendancePresentMap().get(code) || 0;
    const pct = total === 0 ? 0 : (present / total) * 100;
    const row = dom.createEl("tr");
    row.innerHTML = `
      <td>${subject.getSubjectName()}</td>
      <td>${total}</td>
      <td>${present}</td>
      <td>${pct.toFixed(1)}%</td>
    `;
    attendanceBody.appendChild(row);
  });

  dom.qs("#printBtn").addEventListener("click", () => window.print());
})();
