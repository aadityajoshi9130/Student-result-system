class Student extends User {
  #division;
  #internalMarks;
  #endSemMarks;
  #attendancePresent;
  #attendanceTotal;

  constructor(userId, name, email, password, division) {
    super(userId, name, email, password, "Student");
    this.setDivision(division);
    this.#internalMarks = new Map();
    this.#endSemMarks = new Map();
    this.#attendancePresent = new Map();
    this.#attendanceTotal = new Map();
  }

  getDivision() {
    return this.#division;
  }

  setDivision(division) {
    this.#division = String(division || "").trim().toUpperCase();
  }

  getInternalMarks() {
    return this.#internalMarks;
  }

  getEndSemMarks() {
    return this.#endSemMarks;
  }

  getAttendancePresentMap() {
    return this.#attendancePresent;
  }

  getAttendanceTotalMap() {
    return this.#attendanceTotal;
  }

  setMarks(subject, internal, endSem) {
    const internalNum = Number(internal);
    const endSemNum = Number(endSem);

    if (Number.isNaN(internalNum) || Number.isNaN(endSemNum)) {
      throw new Error("Marks must be numeric.");
    }
    if (internalNum < 0 || internalNum > 40 || endSemNum < 0 || endSemNum > 60) {
      throw new Error("Marks out of range.");
    }

    this.#internalMarks.set(subject, internalNum);
    this.#endSemMarks.set(subject, endSemNum);
  }

  setAttendance(subject, present, total) {
    const presentNum = Number(present);
    const totalNum = Number(total);
    if (Number.isNaN(presentNum) || Number.isNaN(totalNum) || presentNum < 0 || totalNum < 0) {
      throw new Error("Attendance values invalid.");
    }
    this.#attendancePresent.set(subject, presentNum);
    this.#attendanceTotal.set(subject, totalNum);
  }

  getTotalMarks(subject) {
    if (!this.#internalMarks.has(subject) || !this.#endSemMarks.has(subject)) {
      return null;
    }
    return this.#internalMarks.get(subject) + this.#endSemMarks.get(subject);
  }

  getOverallTotal() {
    let total = 0;
    let counted = 0;
    for (const subject of this.#internalMarks.keys()) {
      const subjectTotal = this.getTotalMarks(subject);
      if (subjectTotal !== null) {
        total += subjectTotal;
        counted += 1;
      }
    }
    return { total, counted };
  }

  getPercentage() {
    const { total, counted } = this.getOverallTotal();
    if (counted === 0) {
      return 0;
    }
    return (total / (counted * 100)) * 100;
  }

  getSubjectGrade(subject) {
    const total = this.getTotalMarks(subject);
    if (total === null) {
      return "NA";
    }
    return ResultCalculator.calculateGrade(total);
  }

  getSubjectStatus(subject) {
    const grade = this.getSubjectGrade(subject);
    return ResultCalculator.calculateStatus(grade);
  }

  getGrade() {
    for (const subject of this.#internalMarks.keys()) {
      if (this.getSubjectGrade(subject) === "F") {
        return "F";
      }
    }
    const percentage = this.getPercentage();
    return ResultCalculator.calculateGrade(Math.round(percentage));
  }

  getStatus() {
    return ResultCalculator.calculateStatus(this.getGrade());
  }

  markAttendance(subject, isPresent) {
    const present = this.#attendancePresent.get(subject) || 0;
    const total = this.#attendanceTotal.get(subject) || 0;
    this.#attendanceTotal.set(subject, total + 1);
    this.#attendancePresent.set(subject, present + (isPresent ? 1 : 0));
  }

  getAttendancePercentage(subject) {
    const present = this.#attendancePresent.get(subject) || 0;
    const total = this.#attendanceTotal.get(subject) || 0;
    if (total === 0) {
      return 0;
    }
    return (present / total) * 100;
  }

  getOverallAttendancePercentage() {
    let present = 0;
    let total = 0;
    for (const subject of this.#attendanceTotal.keys()) {
      present += this.#attendancePresent.get(subject) || 0;
      total += this.#attendanceTotal.get(subject) || 0;
    }
    if (total === 0) {
      return 0;
    }
    return (present / total) * 100;
  }

  getAllMarksData() {
    const data = [];
    for (const subject of this.#internalMarks.keys()) {
      const internal = this.#internalMarks.get(subject);
      const endSem = this.#endSemMarks.get(subject) ?? null;
      const total = this.getTotalMarks(subject);
      data.push({
        subject,
        internal,
        endSem,
        total,
        grade: total === null ? "NA" : ResultCalculator.calculateGrade(total),
        status: total === null ? "NA" : ResultCalculator.calculateStatus(ResultCalculator.calculateGrade(total)),
      });
    }
    return data;
  }

  getAllAttendanceData() {
    const data = [];
    for (const subject of this.#attendanceTotal.keys()) {
      const total = this.#attendanceTotal.get(subject) || 0;
      const present = this.#attendancePresent.get(subject) || 0;
      data.push({
        subject,
        total,
        present,
        absent: total - present,
        percentage: total === 0 ? 0 : (present / total) * 100,
      });
    }
    return data;
  }

  getDisplayDetails() {
    return `Student: ${this.getName()} (${this.getUserId()}) - Div ${this.#division}`;
  }
}
