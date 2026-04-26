(() => {
  if (!guard.requireRole("Admin")) return;

  const session = SessionManager.getSession();
  const dataStore = DataStore.getInstance();
  dom.qs("#adminName").textContent = session.name;

  const studentIdInput = dom.qs("#studentId");
  const studentNameInput = dom.qs("#studentName");
  const studentEmailInput = dom.qs("#studentEmail");
  const studentDivisionSelect = dom.qs("#studentDivision");
  const studentForm = dom.qs("#studentForm");
  const studentTableBody = dom.qs("#studentsTable tbody");
  const studentSearch = dom.qs("#studentSearch");
  const divisionFilter = dom.qs("#divisionFilter");
  const saveStudentBtn = dom.qs("#saveStudentBtn");
  const resetStudentBtn = dom.qs("#resetStudentBtn");

  let editingId = null;

  const resetForm = () => {
    editingId = null;
    studentIdInput.value = dataStore.generateStudentId();
    studentNameInput.value = "";
    studentEmailInput.value = "";
    studentDivisionSelect.value = "A";
    saveStudentBtn.textContent = "Add Student";
  };

  const renderTable = () => {
    dom.clear(studentTableBody);
    const term = studentSearch.value.trim().toLowerCase();
    const division = divisionFilter.value;
    dataStore.getAllStudents().forEach((student) => {
      const matchesDivision = division === "all" || student.getDivision() === division;
      const matchesTerm =
        !term ||
        student.getUserId().toLowerCase().includes(term) ||
        student.getName().toLowerCase().includes(term) ||
        student.getEmail().toLowerCase().includes(term);
      if (!matchesDivision || !matchesTerm) return;

      const row = dom.createEl("tr");
      row.innerHTML = `
        <td class="id-text">${student.getUserId()}</td>
        <td>${student.getName()}</td>
        <td>${student.getEmail()}</td>
        <td>${student.getDivision()}</td>
        <td class="actions">
          <button class="btn btn-outline" data-action="edit">Edit</button>
          <button class="btn btn-accent" data-action="delete">Delete</button>
        </td>
      `;

      row.querySelector('[data-action="edit"]').addEventListener("click", () => {
        editingId = student.getUserId();
        studentIdInput.value = student.getUserId();
        studentNameInput.value = student.getName();
        studentEmailInput.value = student.getEmail();
        studentDivisionSelect.value = student.getDivision();
        saveStudentBtn.textContent = "Update Student";
      });

      row.querySelector('[data-action="delete"]').addEventListener("click", () => {
        try {
          dataStore.removeUser(student.getUserId());
          showToast("Student removed.", "success");
          resetForm();
          renderTable();
        } catch (error) {
          showToast(error.message, "danger");
        }
      });

      studentTableBody.appendChild(row);
    });
  };

  studentForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const name = studentNameInput.value.trim();
    const email = studentEmailInput.value.trim();
    const division = studentDivisionSelect.value;
    if (!name || !email || !division) {
      showToast("Please fill in all fields.", "warning");
      return;
    }

    try {
      if (editingId) {
        dataStore.updateUser(editingId, (student) => {
          student.setName(name);
          student.setEmail(email);
          student.setDivision(division);
        });
        showToast("Student updated.", "success");
      } else {
        const newStudent = new Student(
          studentIdInput.value,
          name,
          email,
          "000",
          division
        );
        dataStore.addUser(newStudent);
        showToast("Student added.", "success");
      }
      resetForm();
      renderTable();
    } catch (error) {
      showToast(error.message, "danger");
    }
  });

  studentSearch.addEventListener("input", renderTable);
  divisionFilter.addEventListener("change", renderTable);
  resetStudentBtn.addEventListener("click", resetForm);

  const handleLogout = () => {
    SessionManager.destroySession();
    window.location.href = "../login.html";
  };
  dom.qs("#logoutBtn").addEventListener("click", (event) => {
    event.preventDefault();
    handleLogout();
  });
  dom.qs("#topLogout").addEventListener("click", handleLogout);

  resetForm();
  renderTable();
})();
