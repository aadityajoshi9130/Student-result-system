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
  dom.qs("#subjectName").value = subjectName;
  const divisionSelect = dom.qs("#divisionName");
  divisions.forEach((division) => {
    const option = dom.createEl("option");
    option.value = division;
    option.textContent = division;
    divisionSelect.appendChild(option);
  });
  divisionSelect.value = selectedDivision;

  const studentSelect = dom.qs("#studentSelect");
  const internalInput = dom.qs("#internalMarks");
  const endSemInput = dom.qs("#endSemMarks");
  const saveBtn = dom.qs("#saveMarksBtn");
  const tableBody = dom.qs("#marksTable tbody");

  const getStudents = () => dataStore.getStudentsByDivision(selectedDivision);

  const populateStudents = () => {
    dom.clear(studentSelect);
    const students = getStudents();
    students.forEach((student) => {
      const option = dom.createEl("option");
      option.value = student.getUserId();
      option.textContent = `${student.getUserId()} - ${student.getName()}`;
      studentSelect.appendChild(option);
    });
  };

  const renderTable = () => {
    dom.clear(tableBody);
    const students = getStudents();
    students.forEach((student) => {
      const internal = subjectCode ? student.getInternalMarks().get(subjectCode) : null;
      const endSem = subjectCode ? student.getEndSemMarks().get(subjectCode) : null;
      const total = subjectCode ? student.getTotalMarks(subjectCode) : null;
      const status = subjectCode ? student.getSubjectStatus(subjectCode) : "NA";

      const row = dom.createEl("tr");
      row.innerHTML = `
        <td class="id-text">${student.getUserId()}</td>
        <td>${student.getName()}</td>
        <td>${internal ?? "Not Entered"}</td>
        <td>${endSem ?? "Not Entered"}</td>
        <td>${total ?? "-"}</td>
        <td>${status}</td>
      `;
      tableBody.appendChild(row);
    });
  };

  saveBtn.addEventListener("click", () => {
    if (!subjectCode) {
      showToast("Subject mapping not found.", "danger");
      return;
    }
    const studentId = studentSelect.value;
    const internal = internalInput.value;
    const endSem = endSemInput.value;
    const student = dataStore.getUser(studentId);
    if (!(student instanceof Student)) {
      showToast("Student not found.", "danger");
      return;
    }
    try {
      student.setMarks(subjectCode, internal, endSem);
      dataStore.save();
      showToast("Marks saved.", "success");
      internalInput.value = "";
      endSemInput.value = "";
      renderTable();
    } catch (error) {
      showToast(error.message, "danger");
    }
  });

  divisionSelect.addEventListener("change", () => {
    selectedDivision = divisionSelect.value;
    populateStudents();
    renderTable();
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

  populateStudents();
  renderTable();
})();
