(() => {
  guard.redirectIfLoggedIn();
  const dataStore = DataStore.getInstance();

  const form = dom.qs("#loginForm");
  const roleSelect = dom.qs("#role");
  const userIdInput = dom.qs("#userId");
  const passwordInput = dom.qs("#password");
  const newPasswordInput = dom.qs("#newPassword");
  const confirmPasswordInput = dom.qs("#confirmPassword");
  const firstLoginFields = dom.qs("#firstLoginFields");
  const errorArea = dom.qs("#errorArea");
  const toggleBtn = dom.qs("#togglePassword");
  const loginBtn = dom.qs("#loginBtn");
  const firstLoginDefaultPassword = "000";

  let pendingFirstLoginUser = null;

  const createSessionAndRedirect = (user, role) => {
    SessionManager.createSession({
      userId: user.getUserId(),
      name: user.getName(),
      email: user.getEmail(),
      role: user.getRole(),
      division: user instanceof Student ? user.getDivision() : user instanceof Teacher ? user.getDivision() : null,
      divisions: user instanceof Teacher ? user.getDivisions() : null,
      subjectName: user instanceof Teacher ? user.getSubjectName() : null,
    });

    showToast("Login successful. Redirecting...", "success");
    setTimeout(() => {
      if (role === "Admin") {
        window.location.href = "admin/dashboard.html";
      } else if (role === "Teacher") {
        window.location.href = "teacher/dashboard.html";
      } else {
        window.location.href = "student/dashboard.html";
      }
    }, 500);
  };

  const enterFirstLoginMode = (user) => {
    pendingFirstLoginUser = user;
    firstLoginFields.hidden = false;
    roleSelect.disabled = true;
    userIdInput.readOnly = true;
    passwordInput.readOnly = true;
    passwordInput.type = "password";
    toggleBtn.textContent = "Show";
    newPasswordInput.value = "";
    confirmPasswordInput.value = "";
    newPasswordInput.focus();
    loginBtn.textContent = "Set Password & Login";
    showToast("First login detected. Set a new password to continue.", "warning");
  };

  toggleBtn.addEventListener("click", () => {
    const isPassword = passwordInput.type === "password";
    passwordInput.type = isPassword ? "text" : "password";
    toggleBtn.textContent = isPassword ? "Hide" : "Show";
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    errorArea.textContent = "";
    loginBtn.textContent = "Processing...";
    loginBtn.disabled = true;

    const role = roleSelect.value;
    const userId = userIdInput.value.trim();
    const password = passwordInput.value.trim();

    if (pendingFirstLoginUser) {
      const newPassword = newPasswordInput.value.trim();
      const confirmPassword = confirmPasswordInput.value.trim();

      if (!newPassword || !confirmPassword) {
        errorArea.textContent = "Please enter and confirm the new password.";
        loginBtn.textContent = "Set Password & Login";
        loginBtn.disabled = false;
        return;
      }

      if (newPassword.length < 4) {
        errorArea.textContent = "New password must be at least 4 characters.";
        loginBtn.textContent = "Set Password & Login";
        loginBtn.disabled = false;
        return;
      }

      if (newPassword !== confirmPassword) {
        errorArea.textContent = "New password and confirm password do not match.";
        loginBtn.textContent = "Set Password & Login";
        loginBtn.disabled = false;
        return;
      }

      if (newPassword === firstLoginDefaultPassword) {
        errorArea.textContent = "Please choose a password other than 000.";
        loginBtn.textContent = "Set Password & Login";
        loginBtn.disabled = false;
        return;
      }

      try {
        dataStore.updateUser(pendingFirstLoginUser.getUserId(), (user) => {
          user.setPassword(newPassword);
        });
        pendingFirstLoginUser = dataStore.getUser(userId);
      } catch (error) {
        errorArea.textContent = error.message;
        loginBtn.textContent = "Set Password & Login";
        loginBtn.disabled = false;
        return;
      }

      createSessionAndRedirect(pendingFirstLoginUser, role);
      return;
    }

    if (!role || !userId || !password) {
      errorArea.textContent = "Please fill in all fields.";
      loginBtn.textContent = "Sign In";
      loginBtn.disabled = false;
      return;
    }

    const user = dataStore.authenticate(userId, password, role);
    if (!user) {
      errorArea.textContent = "Invalid credentials or role mismatch.";
      showToast("Login failed. Please check your details.", "danger");
      loginBtn.textContent = "Sign In";
      loginBtn.disabled = false;
      return;
    }

    const requiresFirstLoginSetup =
      (role === "Teacher" || role === "Student") && password === firstLoginDefaultPassword;

    if (requiresFirstLoginSetup) {
      enterFirstLoginMode(user);
      loginBtn.disabled = false;
      return;
    }

    createSessionAndRedirect(user, role);
  });
})();
