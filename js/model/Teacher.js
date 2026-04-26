class Teacher extends User {
  #subjectName;
  #divisions;

  constructor(userId, name, email, password, subjectName, divisions) {
    super(userId, name, email, password, "Teacher");
    this.#subjectName = subjectName;
    this.setDivisions(divisions);
  }

  getSubjectName() {
    return this.#subjectName;
  }

  setSubjectName(subjectName) {
    this.#subjectName = subjectName;
  }

  getDivisions() {
    return [...this.#divisions];
  }

  getDivision() {
    return this.#divisions[0] || "";
  }

  setDivision(division) {
    this.setDivisions([division]);
  }

  setDivisions(divisions) {
    const source = Array.isArray(divisions) ? divisions : [divisions];
    this.#divisions = source
      .map((division) => String(division || "").trim().toUpperCase())
      .filter((division, index, arr) => division && arr.indexOf(division) === index);
  }

  canAccessSubject(subject) {
    return this.#subjectName === subject;
  }

  canAccessDivision(division) {
    return this.#divisions.includes(String(division || "").trim().toUpperCase());
  }

  getDisplayDetails() {
    return `Teacher: ${this.getName()} (${this.getUserId()}) - ${this.#subjectName} | Div ${this.#divisions.join(", ")}`;
  }
}
