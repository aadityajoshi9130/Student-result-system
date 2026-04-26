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
  const updateBtn = dom.qs("#updateMarksBtn");
  const lastUpdated = dom.qs("#lastUpdated");

  const updateKey = "dypatiltcs_marks_updates";
  const getUpdateMap = () => JSON.parse(localStorage.getItem(updateKey) || "{}");
  const setUpdateMap = (map) => localStorage.setItem(updateKey, JSON.stringify(map));

  const getStudents = () => dataStore.getStudentsByDivision(selectedDivision);

  const populateStudents = () => {
    dom.clear(studentSelect);

    const students = getStudents();
    if (students.length === 0) {
      const option = dom.createEl("option");
      option.value = "";
      option.textContent = "No students available";
      studentSelect.appendChild(option);
      studentSelect.disabled = true;
      return;
    }

    studentSelect.disabled = false;
    const placeholder = dom.createEl("option");
    placeholder.value = "";
    placeholder.textContent = "Select student";
    placeholder.selected = true;
    placeholder.disabled = true;
    studentSelect.appendChild(placeholder);

    students.forEach((student) => {
      const option = dom.createEl("option");
      option.value = student.getUserId();
      option.textContent = `${student.getUserId()} - ${student.getName()}`;
      studentSelect.appendChild(option);
    });
  };

  const loadStudentMarks = () => {
    const studentId = studentSelect.value;
    if (!studentId) {
      internalInput.value = "";
      endSemInput.value = "";
      lastUpdated.textContent = "Last updated: -";
      return;
    }
    const student = dataStore.getUser(studentId);
    if (!(student instanceof Student) || !subjectCode) return;
    internalInput.value = student.getInternalMarks().get(subjectCode) ?? "";
    endSemInput.value = student.getEndSemMarks().get(subjectCode) ?? "";
    const map = getUpdateMap();
    const stamp = map[`${studentId}_${subjectCode}`];
    lastUpdated.textContent = stamp ? `Last updated: ${format.dateTime(stamp)}` : "Last updated: -";
  };

  updateBtn.addEventListener("click", () => {
    if (!subjectCode) {
      showToast("Subject mapping not found.", "danger");
      return;
    }
    const studentId = studentSelect.value;
    if (!studentId) {
      showToast("Please select a student.", "warning");
      return;
    }
    const student = dataStore.getUser(studentId);
    if (!(student instanceof Student)) {
      showToast("Student not found.", "danger");
      return;
    }
    try {
      student.setMarks(subjectCode, internalInput.value, endSemInput.value);
      dataStore.save();
      const map = getUpdateMap();
      map[`${studentId}_${subjectCode}`] = Date.now();
      setUpdateMap(map);
      showToast("Marks updated.", "success");
      loadStudentMarks();
    } catch (error) {
      showToast(error.message, "danger");
    }
  });

  studentSelect.addEventListener("change", loadStudentMarks);

  divisionSelect.addEventListener("change", () => {
    selectedDivision = divisionSelect.value;
    populateStudents();
    loadStudentMarks();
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
  loadStudentMarks();
})();
