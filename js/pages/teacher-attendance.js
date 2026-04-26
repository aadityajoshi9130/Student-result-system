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

  const getStudents = () => dataStore.getStudentsByDivision(selectedDivision);

  const attendanceDate = dom.qs("#attendanceDate");
  attendanceDate.valueAsDate = new Date();
  const attendanceDateStatus = dom.qs("#attendanceDateStatus");
  const attendanceHistoryBody = dom.qs("#attendanceHistoryTable tbody");
  const submitAttendanceBtn = dom.qs("#submitAttendance");
  const cancelEditAttendanceBtn = dom.qs("#cancelEditAttendance");

  const attendanceHistoryKey = "dypatiltcs_attendance_history";
  const getAttendanceHistory = () => JSON.parse(localStorage.getItem(attendanceHistoryKey) || "[]");
  const setAttendanceHistory = (history) =>
    localStorage.setItem(attendanceHistoryKey, JSON.stringify(history));
  let editingDate = null;

  const resetEditMode = () => {
    editingDate = null;
    attendanceDate.disabled = false;
    divisionSelect.disabled = false;
    submitAttendanceBtn.textContent = "Submit Attendance";
    cancelEditAttendanceBtn.hidden = true;
  };

  const getHistoryForSelection = () =>
    getAttendanceHistory()
      .filter(
        (record) =>
          record.teacherId === teacher.getUserId() &&
          record.subjectCode === subjectCode &&
          record.division === selectedDivision
      )
      .sort((a, b) => b.date.localeCompare(a.date));

  const findRecordForDate = (date) =>
    getHistoryForSelection().find((record) => record.date === date) || null;

  const getEntryMap = (entries) => {
    const map = new Map();
    (entries || []).forEach((entry) => map.set(entry.studentId, entry.isPresent));
    return map;
  };

  const collectEntriesFromTable = (students) => {
    const entries = [];
    for (const student of students) {
      const presentInput = document.querySelector(
        `input[name="att_${student.getUserId()}"][value="present"]`
      );
      const absentInput = document.querySelector(
        `input[name="att_${student.getUserId()}"][value="absent"]`
      );
      const isPresent = presentInput && presentInput.checked;
      const isAbsent = absentInput && absentInput.checked;
      if (!isPresent && !isAbsent) {
        return null;
      }
      entries.push({ studentId: student.getUserId(), isPresent });
    }
    return entries;
  };

  const applyEntriesToTable = (entries) => {
    const entryMap = getEntryMap(entries);
    getStudents().forEach((student) => {
      const isPresent = entryMap.get(student.getUserId());
      if (isPresent === undefined) return;
      const selector = isPresent ? "present" : "absent";
      const input = document.querySelector(
        `input[name="att_${student.getUserId()}"][value="${selector}"]`
      );
      if (input) input.checked = true;
    });
  };

  const applyAttendanceDelta = (students, newEntries, previousEntries) => {
    const newEntryMap = getEntryMap(newEntries);
    const previousEntryMap = getEntryMap(previousEntries);
    students.forEach((student) => {
      const studentId = student.getUserId();
      const currentPresent = student.getAttendancePresentMap().get(subjectCode) || 0;
      const currentTotal = student.getAttendanceTotalMap().get(subjectCode) || 0;

      const newIsPresent = newEntryMap.get(studentId);
      const previousIsPresent = previousEntryMap.get(studentId);
      const hasPrevious = previousIsPresent !== undefined;

      const updatedPresent = hasPrevious
        ? currentPresent - (previousIsPresent ? 1 : 0) + (newIsPresent ? 1 : 0)
        : currentPresent + (newIsPresent ? 1 : 0);
      const updatedTotal = hasPrevious ? currentTotal : currentTotal + 1;

      student.setAttendance(subjectCode, Math.max(updatedPresent, 0), Math.max(updatedTotal, 0));
    });
  };

  const enterEditMode = (record) => {
    if (!Array.isArray(record.entries) || record.entries.length === 0) {
      showToast("This old attendance record cannot be edited because detailed entries are missing.", "warning");
      return;
    }

    editingDate = record.date;
    attendanceDate.value = record.date;
    attendanceDate.disabled = true;
    divisionSelect.disabled = true;
    submitAttendanceBtn.textContent = "Update Attendance";
    cancelEditAttendanceBtn.hidden = false;
    renderTable();
    applyEntriesToTable(record.entries);
    summary.textContent = `Editing attendance for ${record.date}.`;
    refreshDateStatus();
  };

  const refreshDateStatus = () => {
    if (!attendanceDate.value) {
      attendanceDateStatus.textContent = "";
      return;
    }
    if (editingDate === attendanceDate.value) {
      attendanceDateStatus.textContent = "Edit mode active for this date. Update and submit to save changes.";
      return;
    }
    const existing = findRecordForDate(attendanceDate.value);
    if (existing) {
      attendanceDateStatus.textContent = `Already submitted on this date at ${format.dateTime(existing.timestamp)}. Use Edit in history to modify.`;
    } else {
      attendanceDateStatus.textContent = "No attendance submitted for this date yet.";
    }
  };

  const renderHistory = () => {
    dom.clear(attendanceHistoryBody);
    const history = getHistoryForSelection();
    if (history.length === 0) {
      const row = dom.createEl("tr");
      row.innerHTML = '<td colspan="6" class="text-muted">No attendance submitted yet.</td>';
      attendanceHistoryBody.appendChild(row);
      return;
    }

    history.forEach((record) => {
      const row = dom.createEl("tr");
      const isLegacyRecord = !Array.isArray(record.entries) || record.entries.length === 0;
      row.innerHTML = `
        <td>${record.date}</td>
        <td>${record.division}</td>
        <td>${record.presentCount}</td>
        <td>${record.totalCount}</td>
        <td>${format.dateTime(record.timestamp)}</td>
        <td>
          <button class="btn btn-outline" data-action="edit" ${isLegacyRecord ? "disabled" : ""}>Edit</button>
        </td>
      `;
      row.querySelector('[data-action="edit"]')?.addEventListener("click", () => enterEditMode(record));
      attendanceHistoryBody.appendChild(row);
    });
  };

  const tableBody = dom.qs("#attendanceTable tbody");
  const summary = dom.qs("#attendanceSummary");

  const renderTable = () => {
    dom.clear(tableBody);
    const students = getStudents();
    students.forEach((student) => {
      const row = dom.createEl("tr");
      row.innerHTML = `
        <td class="id-text">${student.getUserId()}</td>
        <td>${student.getName()}</td>
        <td><input type="radio" name="att_${student.getUserId()}" value="present" /></td>
        <td><input type="radio" name="att_${student.getUserId()}" value="absent" /></td>
      `;
      tableBody.appendChild(row);
    });
  };

  const markAll = (value) => {
    const students = getStudents();
    students.forEach((student) => {
      const input = document.querySelector(`input[name="att_${student.getUserId()}"][value="${value}"]`);
      if (input) input.checked = true;
    });
  };

  dom.qs("#markAllPresent").addEventListener("click", () => markAll("present"));
  dom.qs("#markAllAbsent").addEventListener("click", () => markAll("absent"));

  submitAttendanceBtn.addEventListener("click", () => {
    if (!subjectCode) {
      showToast("Subject mapping not found.", "danger");
      return;
    }
    if (!attendanceDate.value) {
      showToast("Please select a date.", "warning");
      return;
    }

    const existingRecord = findRecordForDate(attendanceDate.value);
    const isEditingExisting = editingDate === attendanceDate.value;

    if (existingRecord && !isEditingExisting) {
      showToast("Attendance for this date is already submitted for this division.", "warning");
      return;
    }

    const students = getStudents();
    const newEntries = collectEntriesFromTable(students);
    if (!newEntries) {
      showToast("Please mark attendance for all students.", "warning");
      return;
    }

    if (isEditingExisting && (!Array.isArray(existingRecord.entries) || existingRecord.entries.length === 0)) {
      showToast("This old attendance record cannot be edited due to missing detailed entries.", "danger");
      return;
    }

    const previousEntries = isEditingExisting ? existingRecord.entries : [];
    applyAttendanceDelta(students, newEntries, previousEntries);

    const presentCount = newEntries.filter((entry) => entry.isPresent).length;

    dataStore.save();
    const history = getAttendanceHistory();
    if (isEditingExisting) {
      const idx = history.findIndex(
        (record) =>
          record.teacherId === teacher.getUserId() &&
          record.subjectCode === subjectCode &&
          record.division === selectedDivision &&
          record.date === attendanceDate.value
      );
      if (idx >= 0) {
        history[idx] = {
          ...history[idx],
          presentCount,
          totalCount: students.length,
          entries: newEntries,
          timestamp: Date.now(),
        };
      }
    } else {
      history.push({
        teacherId: teacher.getUserId(),
        subjectCode,
        division: selectedDivision,
        date: attendanceDate.value,
        presentCount,
        totalCount: students.length,
        entries: newEntries,
        timestamp: Date.now(),
      });
    }
    setAttendanceHistory(history);

    const total = students.length;
    const pct = total === 0 ? 0 : (presentCount / total) * 100;
    summary.textContent = `Total: ${total} | Present: ${presentCount} | Attendance: ${pct.toFixed(1)}%`;
    showToast(isEditingExisting ? "Attendance updated." : "Attendance submitted.", "success");
    resetEditMode();
    renderTable();
    renderHistory();
    refreshDateStatus();
  });

  cancelEditAttendanceBtn.addEventListener("click", () => {
    resetEditMode();
    summary.textContent = "";
    renderTable();
    refreshDateStatus();
  });

  divisionSelect.addEventListener("change", () => {
    resetEditMode();
    selectedDivision = divisionSelect.value;
    summary.textContent = "";
    renderTable();
    renderHistory();
    refreshDateStatus();
  });

  attendanceDate.addEventListener("change", refreshDateStatus);

  const handleLogout = () => {
    SessionManager.destroySession();
    window.location.href = "../login.html";
  };
  dom.qs("#logoutBtn").addEventListener("click", (event) => {
    event.preventDefault();
    handleLogout();
  });
  dom.qs("#topLogout").addEventListener("click", handleLogout);

  renderTable();
  renderHistory();
  refreshDateStatus();
})();
