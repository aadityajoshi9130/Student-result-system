class User {
  #userId;
  #name;
  #email;
  #password;
  #role;

  constructor(userId, name, email, password, role) {
    this.#userId = userId;
    this.#name = name;
    this.#email = email;
    this.#password = password;
    this.#role = role;
  }

  getUserId() {
    return this.#userId;
  }

  getName() {
    return this.#name;
  }

  setName(name) {
    this.#name = name;
  }

  getEmail() {
    return this.#email;
  }

  setEmail(email) {
    this.#email = email;
  }

  getPassword() {
    return this.#password;
  }

  setPassword(password) {
    this.#password = String(password ?? "");
  }

  getRole() {
    return this.#role;
  }

  authenticate(inputPassword) {
    return this.#password === inputPassword;
  }

  getDisplayDetails() {
    throw new Error("getDisplayDetails() must be overridden in subclass.");
  }
}
