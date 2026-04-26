class Subject {
  #subjectCode;
  #subjectName;
  #department;

  constructor(subjectCode, subjectName, department) {
    this.#subjectCode = subjectCode;
    this.#subjectName = subjectName;
    this.#department = department;
  }

  getSubjectCode() {
    return this.#subjectCode;
  }

  getSubjectName() {
    return this.#subjectName;
  }

  getDepartment() {
    return this.#department;
  }
}
