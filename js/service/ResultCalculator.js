class ResultCalculator {
  static calculateGrade(total) {
    if (total === null || total === undefined) {
      return "NA";
    }
    if (total >= 90) return "A";
    if (total >= 75) return "B";
    if (total >= 50) return "C";
    return "F";
  }

  static calculateStatus(grade) {
    if (grade === "NA") return "NA";
    return grade === "F" ? "FAIL" : "PASS";
  }

  static getGradeColor(grade) {
    switch (grade) {
      case "A":
      case "B":
        return "var(--success)";
      case "C":
        return "var(--warning)";
      case "F":
        return "var(--danger)";
      default:
        return "var(--muted)";
    }
  }

  static getAttendanceColor(pct) {
    if (pct >= 75) return "var(--success)";
    return "var(--danger)";
  }
}
