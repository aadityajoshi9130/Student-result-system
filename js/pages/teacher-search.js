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

  const subjectName = teacher.getSubjectName();
  const subject = dataStore.getAllSubjects().find((s) => s.getSubjectName() === subjectName);
  const subjectCode = subject ? subject.getSubjectCode() : null;
  const divisions = teacher.getDivisions();
  let selectedDivision = divisions[0] || "";

  dom.qs("#teacherName").textContent = teacher.getName();
  const divisionSelect = dom.qs("#divisionName");
  divisions.forEach((division) => {
    const option = dom.createEl("option");
    option.value = division;
    option.textContent = division;
    divisionSelect.appendChild(option);
  });
  divisionSelect.value = selectedDivision;

  const getStudents = () => dataStore.getStudentsByDivision(selectedDivision);

  const searchInput = dom.qs("#searchInput");
  const result = dom.qs("#searchResult");

  const renderResult = (student) => {
    if (!student || !subjectCode) {
      result.textContent = "No matching student found.";
      return;
    }
    const internal = student.getInternalMarks().get(subjectCode) ?? "Not Entered";
    const endSem = student.getEndSemMarks().get(subjectCode) ?? "Not Entered";
    const total = student.getTotalMarks(subjectCode) ?? "-";
    const grade = student.getSubjectGrade(subjectCode);
    const status = student.getSubjectStatus(subjectCode);
    const attendancePct = student.getAttendancePercentage(subjectCode).toFixed(1);

    result.innerHTML = `
      <div class="card" style="margin-top: 12px">
        <h3>${student.getName()} (${student.getUserId()})</h3>
        <p>Division: ${student.getDivision()}</p>
        <p>Marks - Internal: ${internal}, End Sem: ${endSem}, Total: ${total}</p>
        <p>Grade: ${grade} | Status: ${status}</p>
        <p>Attendance in ${subjectName}: ${attendancePct}%</p>
      </div>
    `;
  };

  searchInput.addEventListener("input", () => {
    const term = searchInput.value.trim().toLowerCase();
    if (!term) {
      result.textContent = "Enter a student ID or name to view details.";
      return;
    }
    const students = getStudents();
    const student = students.find(
      (s) =>
        s.getUserId().toLowerCase().includes(term) ||
        s.getName().toLowerCase().includes(term)
    );
    renderResult(student);
  });

  divisionSelect.addEventListener("change", () => {
    selectedDivision = divisionSelect.value;
    searchInput.dispatchEvent(new Event("input"));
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
