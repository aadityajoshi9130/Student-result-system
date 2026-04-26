(() => {
  if (!guard.requireRole("Admin")) return;

  const session = SessionManager.getSession();
  const dataStore = DataStore.getInstance();
  dom.qs("#adminName").textContent = session.name;

  const teacherIdInput = dom.qs("#teacherId");
  const teacherNameInput = dom.qs("#teacherName");
  const teacherEmailInput = dom.qs("#teacherEmail");
  const teacherSubjectSelect = dom.qs("#teacherSubject");
  const teacherDivisionInputs = Array.from(
    document.querySelectorAll('#teacherDivision input[name="teacherDivision"]')
  );
  const teacherForm = dom.qs("#teacherForm");
  const teacherTableBody = dom.qs("#teachersTable tbody");
  const teacherSearch = dom.qs("#teacherSearch");
  const saveTeacherBtn = dom.qs("#saveTeacherBtn");
  const resetTeacherBtn = dom.qs("#resetTeacherBtn");

  let editingId = null;

  const getSelectedDivisions = () =>
    teacherDivisionInputs.filter((input) => input.checked).map((input) => input.value);

  const setSelectedDivisions = (divisions) => {
    const selected = new Set((divisions || []).map((division) => String(division).toUpperCase()));
    teacherDivisionInputs.forEach((input) => {
      input.checked = selected.has(input.value.toUpperCase());
    });
  };

  const populateSubjects = () => {
    dom.clear(teacherSubjectSelect);
    dataStore.getAllSubjects().forEach((subject) => {
      const option = dom.createEl("option");
      option.value = subject.getSubjectName();
      option.textContent = `${subject.getSubjectName()} (${subject.getSubjectCode()})`;
      teacherSubjectSelect.appendChild(option);
    });
  };

  const resetForm = () => {
    editingId = null;
    teacherIdInput.value = dataStore.generateTeacherId();
    teacherNameInput.value = "";
    teacherEmailInput.value = "";
    setSelectedDivisions(["A"]);
    if (teacherSubjectSelect.options.length > 0) {
      teacherSubjectSelect.selectedIndex = 0;
    }
    saveTeacherBtn.textContent = "Add Teacher";
  };

  const renderTable = () => {
    dom.clear(teacherTableBody);
    const term = teacherSearch.value.trim().toLowerCase();
    dataStore.getAllTeachers().forEach((teacher) => {
      const match =
        !term ||
        teacher.getUserId().toLowerCase().includes(term) ||
        teacher.getName().toLowerCase().includes(term) ||
        teacher.getEmail().toLowerCase().includes(term) ||
        teacher.getSubjectName().toLowerCase().includes(term) ||
        teacher
          .getDivisions()
          .join(", ")
          .toLowerCase()
          .includes(term);
      if (!match) return;

      const row = dom.createEl("tr");
      row.innerHTML = `
        <td class="id-text">${teacher.getUserId()}</td>
        <td>${teacher.getName()}</td>
        <td>${teacher.getEmail()}</td>
        <td>${teacher.getSubjectName()}</td>
        <td>${teacher.getDivisions().join(", ")}</td>
        <td class="actions">
          <button class="btn btn-outline" data-action="edit">Edit</button>
          <button class="btn btn-accent" data-action="delete">Delete</button>
        </td>
      `;

      row.querySelector('[data-action="edit"]').addEventListener("click", () => {
        editingId = teacher.getUserId();
        teacherIdInput.value = teacher.getUserId();
        teacherNameInput.value = teacher.getName();
        teacherEmailInput.value = teacher.getEmail();
        teacherSubjectSelect.value = teacher.getSubjectName();
        setSelectedDivisions(teacher.getDivisions());
        saveTeacherBtn.textContent = "Update Teacher";
      });

      row.querySelector('[data-action="delete"]').addEventListener("click", () => {
        try {
          dataStore.removeUser(teacher.getUserId());
          showToast("Teacher removed.", "success");
          resetForm();
          renderTable();
        } catch (error) {
          showToast(error.message, "danger");
        }
      });

      teacherTableBody.appendChild(row);
    });
  };

  teacherForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const name = teacherNameInput.value.trim();
    const email = teacherEmailInput.value.trim();
    const subject = teacherSubjectSelect.value;
    const divisions = getSelectedDivisions();

    if (!name || !email || !subject || divisions.length === 0) {
      showToast("Please fill in all fields and select at least one division.", "warning");
      return;
    }

    try {
      if (editingId) {
        dataStore.updateUser(editingId, (teacher) => {
          teacher.setName(name);
          teacher.setEmail(email);
          teacher.setSubjectName(subject);
          teacher.setDivisions(divisions);
        });
        showToast("Teacher updated.", "success");
      } else {
        const newTeacher = new Teacher(
          teacherIdInput.value,
          name,
          email,
          "000",
          subject,
          divisions
        );
        dataStore.addUser(newTeacher);
        showToast("Teacher added.", "success");
      }
      resetForm();
      renderTable();
    } catch (error) {
      showToast(error.message, "danger");
    }
  });

  teacherSearch.addEventListener("input", renderTable);
  resetTeacherBtn.addEventListener("click", resetForm);

  const handleLogout = () => {
    SessionManager.destroySession();
    window.location.href = "../login.html";
  };
  dom.qs("#logoutBtn").addEventListener("click", (event) => {
    event.preventDefault();
    handleLogout();
  });
  dom.qs("#topLogout").addEventListener("click", handleLogout);

  populateSubjects();
  resetForm();
  renderTable();
})();
