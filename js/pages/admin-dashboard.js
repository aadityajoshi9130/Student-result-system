(() => {
  if (!guard.requireRole("Admin")) return;

  const session = SessionManager.getSession();
  const dataStore = DataStore.getInstance();

  dom.qs("#adminName").textContent = session.name;
  const activityList = dom.qs("#activityList");

  const renderDashboard = () => {
    const students = dataStore.getAllStudents();
    const teachers = dataStore.getAllTeachers();
    const subjects = dataStore.getAllSubjects();
    const divisions = new Set(students.map((student) => student.getDivision()));

    dom.qs("#statStudents").textContent = students.length;
    dom.qs("#statTeachers").textContent = teachers.length;
    dom.qs("#statSubjects").textContent = subjects.length;
    dom.qs("#statDivisions").textContent = divisions.size;

    dom.clear(activityList);
    const activities = dataStore.getActivityLog();
    if (activities.length === 0) {
      activityList.textContent = "No recent activity yet.";
      return;
    }

    const list = dom.createEl("ul");
    activities.slice(0, 8).forEach((entry) => {
      const item = dom.createEl("li");
      item.textContent = `${format.dateTime(entry.timestamp)} - ${entry.message}`;
      list.appendChild(item);
    });
    activityList.appendChild(list);
  };

  dom.qs("#resetReseedBtn").addEventListener("click", () => {
    const ok = window.confirm(
      "This will remove all current teachers/students and load fresh sample data. Continue?"
    );
    if (!ok) return;

    dataStore.resetAndReseedSampleData();
    showToast("Sample data reset and reseeded.", "success");
    renderDashboard();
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

  renderDashboard();
})();
