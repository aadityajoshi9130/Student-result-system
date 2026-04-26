(() => {
  if (!guard.requireRole("Admin")) return;

  const session = SessionManager.getSession();
  const dataStore = DataStore.getInstance();
  dom.qs("#adminName").textContent = session.name;

  const usersTableBody = dom.qs("#usersTable tbody");
  const userSearch = dom.qs("#userSearch");

  const roleBadge = (role) => {
    if (role === "Admin") return `<span class="badge badge-admin">Admin</span>`;
    if (role === "Teacher") return `<span class="badge badge-teacher">Teacher</span>`;
    return `<span class="badge badge-student">Student</span>`;
  };

  const renderTable = () => {
    dom.clear(usersTableBody);
    const term = userSearch.value.trim().toLowerCase();
    dataStore.getAllUsers().forEach((user) => {
      const match =
        !term ||
        user.getUserId().toLowerCase().includes(term) ||
        user.getName().toLowerCase().includes(term) ||
        user.getRole().toLowerCase().includes(term);
      if (!match) return;

      let info = "-";
      if (user instanceof Teacher) {
        info = `${user.getSubjectName()} | Div ${user.getDivisions().join(", ")}`;
      } else if (user instanceof Student) {
        info = `Div ${user.getDivision()}`;
      }

      const row = dom.createEl("tr");
      row.innerHTML = `
        <td class="id-text">${user.getUserId()}</td>
        <td>${user.getName()}</td>
        <td>${roleBadge(user.getRole())}</td>
        <td>${user.getEmail()}</td>
        <td>${info}</td>
      `;
      usersTableBody.appendChild(row);
    });
  };

  userSearch.addEventListener("input", renderTable);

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
})();
