class Admin extends User {
  constructor(userId, name, email, password) {
    super(userId, name, email, password, "Admin");
  }

  getDisplayDetails() {
    return `Admin: ${this.getName()} (${this.getUserId()})`;
  }
}
