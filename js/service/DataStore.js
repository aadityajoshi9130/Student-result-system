class DataStore {
  static #instance;

  #users;
  #subjects;
  #activityLog;
  #storageKey;

  constructor() {
    if (DataStore.#instance) {
      throw new Error("Use DataStore.getInstance() instead of new.");
    }
    this.#users = new Map();
    this.#subjects = new Map();
    this.#activityLog = [];
    this.#storageKey = "dypatiltcs_datastore";
    this.#load();
  }

  static getInstance() {
    if (!DataStore.#instance) {
      DataStore.#instance = new DataStore();
    }
    return DataStore.#instance;
  }

  #load() {
    const raw = localStorage.getItem(this.#storageKey);
    if (raw) {
      try {
        const data = JSON.parse(raw);
        this.#hydrate(data);
        this.#ensureDefaultSubjects();
        this.#ensureFirstLoginPasswords();
        this.#persist();
        return;
      } catch (e) {
        console.warn("Failed to parse stored data, reseeding.");
      }
    }
    this.#initializeDefaultData();
    this.#ensureSampleDatabaseData();
    this.#persist();
  }

  #persist() {
    const data = this.#serialize();
    localStorage.setItem(this.#storageKey, JSON.stringify(data));
  }

  save() {
    this.#persist();
  }

  #serialize() {
    return {
      users: Array.from(this.#users.values()).map((user) => this.#serializeUser(user)),
      subjects: Array.from(this.#subjects.values()).map((subject) => ({
        subjectCode: subject.getSubjectCode(),
        subjectName: subject.getSubjectName(),
        department: subject.getDepartment(),
      })),
      activityLog: this.#activityLog,
    };
  }

  #serializeUser(user) {
    if (user instanceof Admin) {
      return {
        type: "Admin",
        userId: user.getUserId(),
        name: user.getName(),
        email: user.getEmail(),
        password: user.getPassword(),
        role: user.getRole(),
      };
    }
    if (user instanceof Teacher) {
      const divisions = user.getDivisions();
      return {
        type: "Teacher",
        userId: user.getUserId(),
        name: user.getName(),
        email: user.getEmail(),
        password: user.getPassword(),
        role: user.getRole(),
        subjectName: user.getSubjectName(),
        divisions,
        division: divisions[0] || "",
      };
    }
    if (user instanceof Student) {
      return {
        type: "Student",
        userId: user.getUserId(),
        name: user.getName(),
        email: user.getEmail(),
        password: user.getPassword(),
        role: user.getRole(),
        division: user.getDivision(),
        internalMarks: this.#mapToObject(user.getInternalMarks()),
        endSemMarks: this.#mapToObject(user.getEndSemMarks()),
        attendancePresent: this.#mapToObject(user.getAttendancePresentMap()),
        attendanceTotal: this.#mapToObject(user.getAttendanceTotalMap()),
      };
    }
    throw new Error("Unknown user type.");
  }

  #mapToObject(map) {
    const obj = {};
    for (const [key, value] of map.entries()) {
      obj[key] = value;
    }
    return obj;
  }

  #objectToMap(obj) {
    const map = new Map();
    Object.keys(obj || {}).forEach((key) => {
      map.set(key, obj[key]);
    });
    return map;
  }

  #hydrate(data) {
    this.#users.clear();
    this.#subjects.clear();
    this.#activityLog = Array.isArray(data.activityLog) ? data.activityLog : [];

    (data.subjects || []).forEach((s) => {
      const subject = new Subject(s.subjectCode, s.subjectName, s.department);
      this.#subjects.set(subject.getSubjectCode(), subject);
    });

    (data.users || []).forEach((u) => {
      if (u.type === "Admin") {
        const admin = new Admin(u.userId, u.name, u.email, u.password);
        this.#users.set(admin.getUserId(), admin);
      } else if (u.type === "Teacher") {
        const divisions = Array.isArray(u.divisions)
          ? u.divisions
          : u.division
            ? [u.division]
            : [];
        const teacher = new Teacher(
          u.userId,
          u.name,
          u.email,
          u.password,
          u.subjectName,
          divisions
        );
        this.#users.set(teacher.getUserId(), teacher);
      } else if (u.type === "Student") {
        const student = new Student(u.userId, u.name, u.email, u.password, u.division);
        const internalMarks = this.#objectToMap(u.internalMarks);
        const endSemMarks = this.#objectToMap(u.endSemMarks);
        for (const [subject, internal] of internalMarks.entries()) {
          const endSem = endSemMarks.get(subject);
          if (endSem !== undefined) {
            student.setMarks(subject, internal, endSem);
          }
        }
        const attendancePresent = this.#objectToMap(u.attendancePresent);
        const attendanceTotal = this.#objectToMap(u.attendanceTotal);
        for (const [subject, total] of attendanceTotal.entries()) {
          const present = attendancePresent.get(subject) || 0;
          student.setAttendance(subject, present, total);
        }
        this.#users.set(student.getUserId(), student);
      }
    });
  }

  #initializeDefaultData() {
    const subjects = [
      new Subject("CS201", "Data Structures", "Computer Science"),
      new Subject("CS202", "DBMS", "Computer Science"),
      new Subject("CS203", "Digital Logic", "Electronics"),
      new Subject("MA201", "Mathematics", "Mathematics"),
      new Subject("CS204", "Operating Systems", "Computer Science"),
      new Subject("CS205", "OOPS Java Lab", "Computer Science"),
    ];
    subjects.forEach((subject) => this.#subjects.set(subject.getSubjectCode(), subject));

    const admin = new Admin("admin", "System Admin", "info@dypatiltcs.com", "admin@123");
    this.#users.set(admin.getUserId(), admin);

    const teachers = [
      new Teacher("TCH001", "Neha Kulkarni", "neha.k@dypatiltcs.com", "000", "Data Structures", ["A"]),
      new Teacher("TCH002", "Rajesh Patil", "rajesh.p@dypatiltcs.com", "000", "DBMS", ["A"]),
      new Teacher("TCH003", "Anita Joshi", "anita.j@dypatiltcs.com", "000", "Digital Logic", ["B"]),
      new Teacher("TCH004", "Vivek Deshmukh", "vivek.d@dypatiltcs.com", "000", "Mathematics", ["A"]),
      new Teacher("TCH005", "Prashant Kale", "prashant.k@dypatiltcs.com", "000", "Operating Systems", ["B"]),
    ];
    teachers.forEach((teacher) => this.#users.set(teacher.getUserId(), teacher));

    const students = [
      new Student("STU001", "Aarav Sharma", "aarav.s@dypatiltcs.com", "000", "A"),
      new Student("STU002", "Pooja Meshram", "pooja.m@dypatiltcs.com", "000", "A"),
      new Student("STU003", "Rohan Khandare", "rohan.k@dypatiltcs.com", "000", "A"),
      new Student("STU004", "Sneha Jadhav", "sneha.j@dypatiltcs.com", "000", "A"),
      new Student("STU005", "Aditya More", "aditya.m@dypatiltcs.com", "000", "B"),
      new Student("STU006", "Kavita Raut", "kavita.r@dypatiltcs.com", "000", "B"),
      new Student("STU007", "Nikhil Desai", "nikhil.d@dypatiltcs.com", "000", "B"),
      new Student("STU008", "Megha Tiwari", "megha.t@dypatiltcs.com", "000", "B"),
      new Student("STU009", "Isha Patwardhan", "isha.p@dypatiltcs.com", "000", "A"),
      new Student("STU010", "Sahil Mane", "sahil.m@dypatiltcs.com", "000", "B"),
      new Student("STU011", "Tanvi Chavan", "tanvi.c@dypatiltcs.com", "000", "C"),
      new Student("STU012", "Omkar Salunkhe", "omkar.s@dypatiltcs.com", "000", "C"),
    ];

    students.forEach((student) => this.#users.set(student.getUserId(), student));

    const stu001 = this.#users.get("STU001");
    if (stu001 instanceof Student) {
      stu001.setMarks("CS201", 32, 48);
      stu001.setMarks("CS202", 28, 42);
      stu001.setMarks("MA201", 35, 52);

      stu001.setAttendance("CS201", 38, 42);
      stu001.setAttendance("CS202", 35, 40);
      stu001.setAttendance("MA201", 40, 42);
    }

    const stu002 = this.#users.get("STU002");
    if (stu002 instanceof Student) {
      stu002.setMarks("CS201", 30, 45);
    }

    const stu003 = this.#users.get("STU003");
    if (stu003 instanceof Student) {
      stu003.setMarks("CS202", 26, 39);
    }

    const stu005 = this.#users.get("STU005");
    if (stu005 instanceof Student) {
      stu005.setMarks("CS204", 29, 40);
    }

    this.#activityLog = [
      { timestamp: Date.now(), message: "System initialized with default users and subjects." },
    ];
  }

  addUser(user) {
    if (this.#resolveUserIdKey(user.getUserId())) {
      throw new Error("Duplicate user ID.");
    }
    this.#users.set(user.getUserId(), user);
    this.#logActivity(`Added ${user.getRole()} ${user.getUserId()}.`);
    this.#persist();
  }

  updateUser(userId, updater) {
    const resolvedUserId = this.#resolveUserIdKey(userId);
    const user = resolvedUserId ? this.#users.get(resolvedUserId) : null;
    if (!user) {
      throw new Error("User not found.");
    }
    updater(user);
    this.#logActivity(`Updated ${user.getRole()} ${user.getUserId()}.`);
    this.#persist();
  }

  removeUser(userId) {
    const resolvedUserId = this.#resolveUserIdKey(userId);
    const user = resolvedUserId ? this.#users.get(resolvedUserId) : null;
    if (!user) {
      throw new Error("User not found.");
    }
    if (user instanceof Admin || user.getUserId() === "admin") {
      throw new Error("Admin account cannot be deleted.");
    }
    this.#users.delete(resolvedUserId);
    this.#logActivity(`Removed ${user.getRole()} ${resolvedUserId}.`);
    this.#persist();
  }

  getUser(userId) {
    const normalizedId = this.#normalizeUserId(userId);
    if (!normalizedId) {
      return null;
    }

    return this.#users.get(this.#resolveUserIdKey(normalizedId)) || null;
  }

  getAllUsers() {
    return Array.from(this.#users.values());
  }

  getAllTeachers() {
    return this.getAllUsers().filter((user) => user instanceof Teacher);
  }

  getAllStudents() {
    return this.getAllUsers().filter((user) => user instanceof Student);
  }

  getStudentsByDivision(division) {
    const normalizedDivision = String(division || "").trim().toUpperCase();
    return this.getAllStudents().filter(
      (student) => student.getDivision().toUpperCase() === normalizedDivision
    );
  }

  getAllSubjects() {
    return Array.from(this.#subjects.values());
  }

  getSubjectByCode(code) {
    return this.#subjects.get(code) || null;
  }

  getActivityLog() {
    return this.#activityLog.slice().reverse();
  }

  authenticate(userId, password, role) {
    const user = this.getUser(userId);
    if (!user) return null;
    if (user.getRole() !== role) return null;
    return user.authenticate(password) ? user : null;
  }

  generateTeacherId() {
    const ids = this.getAllTeachers().map((t) => t.getUserId());
    return this.#generateNextId("TCH", ids);
  }

  generateStudentId() {
    const ids = this.getAllStudents().map((s) => s.getUserId());
    return this.#generateNextId("STU", ids);
  }

  resetAndReseedSampleData() {
    this.#users.clear();
    this.#subjects.clear();
    this.#activityLog = [];

    this.#initializeDefaultData();
    this.#ensureSampleStudents();
    this.#ensureSampleDatabaseData();
    this.#ensureFirstLoginPasswords();
    this.#logActivity("Admin reset and reseeded sample database data.");
    this.#persist();
  }

  #generateNextId(prefix, ids) {
    const nums = ids
      .map((id) => Number(id.replace(prefix, "")))
      .filter((num) => !Number.isNaN(num));
    const next = nums.length ? Math.max(...nums) + 1 : 1;
    return `${prefix}${String(next).padStart(3, "0")}`;
  }

  #normalizeUserId(userId) {
    return String(userId || "").trim();
  }

  #resolveUserIdKey(userId) {
    const normalizedId = this.#normalizeUserId(userId);
    if (!normalizedId) {
      return null;
    }

    if (this.#users.has(normalizedId)) return normalizedId;

    const upper = normalizedId.toUpperCase();
    if (this.#users.has(upper)) return upper;

    const lower = normalizedId.toLowerCase();
    if (this.#users.has(lower)) return lower;

    return null;
  }

  #ensureDefaultSubjects() {
    const requiredSubjects = [
      new Subject("CS201", "Data Structures", "Computer Science"),
      new Subject("CS202", "DBMS", "Computer Science"),
      new Subject("CS203", "Digital Logic", "Electronics"),
      new Subject("MA201", "Mathematics", "Mathematics"),
      new Subject("CS204", "Operating Systems", "Computer Science"),
      new Subject("CS205", "OOPS Java Lab", "Computer Science"),
    ];

    requiredSubjects.forEach((subject) => {
      if (!this.#subjects.has(subject.getSubjectCode())) {
        this.#subjects.set(subject.getSubjectCode(), subject);
      }
    });
  }

  #ensureSampleStudents() {
    const sampleStudents = [
      new Student("STU009", "Isha Patwardhan", "isha.p@dypatiltcs.com", "000", "A"),
      new Student("STU010", "Sahil Mane", "sahil.m@dypatiltcs.com", "000", "B"),
      new Student("STU011", "Tanvi Chavan", "tanvi.c@dypatiltcs.com", "000", "C"),
      new Student("STU012", "Omkar Salunkhe", "omkar.s@dypatiltcs.com", "000", "C"),
    ];

    sampleStudents.forEach((student) => {
      if (!this.#users.has(student.getUserId())) {
        this.#users.set(student.getUserId(), student);
      }
    });
  }

  #ensureFirstLoginPasswords() {
    this.#users.forEach((user) => {
      const isTeacherOrStudent = user instanceof Teacher || user instanceof Student;
      const password = user.getPassword();
      if (!isTeacherOrStudent) return;
      if (password === "teacher@123" || password === "student@123") {
        user.setPassword("000");
      }
    });
  }

  #ensureSampleDatabaseData() {
    const sampleSubjects = [
      new Subject("CS206", "Computer Networks", "Computer Science"),
      new Subject("CS207", "Software Engineering", "Computer Science"),
    ];

    sampleSubjects.forEach((subject) => {
      if (!this.#subjects.has(subject.getSubjectCode())) {
        this.#subjects.set(subject.getSubjectCode(), subject);
      }
    });

    const sampleTeachers = [
      new Teacher("TCH006", "Priya Desai", "priya.d@dypatiltcs.com", "000", "OOPS Java Lab", ["A", "B"]),
      new Teacher("TCH007", "Harish Kadam", "harish.k@dypatiltcs.com", "000", "Computer Networks", ["B", "C"]),
    ];

    sampleTeachers.forEach((teacher) => {
      if (!this.#users.has(teacher.getUserId())) {
        this.#users.set(teacher.getUserId(), teacher);
      }
    });

    const sampleStudents = [
      new Student("STU013", "Riya Nair", "riya.n@dypatiltcs.com", "000", "A"),
      new Student("STU014", "Kunal Jagtap", "kunal.j@dypatiltcs.com", "000", "B"),
      new Student("STU015", "Mitali Pawar", "mitali.p@dypatiltcs.com", "000", "C"),
      new Student("STU016", "Ritesh Pawar", "ritesh.p@dypatiltcs.com", "000", "C"),
    ];

    sampleStudents.forEach((student) => {
      if (!this.#users.has(student.getUserId())) {
        this.#users.set(student.getUserId(), student);
      }
    });

    const sampleRecords = [
      {
        studentId: "STU009",
        marks: {
          CS205: [34, 51],
          CS206: [29, 47],
        },
        attendance: {
          CS205: [33, 38],
          CS206: [31, 38],
        },
      },
      {
        studentId: "STU010",
        marks: {
          CS204: [27, 43],
          CS205: [31, 46],
        },
        attendance: {
          CS204: [30, 39],
          CS205: [32, 39],
        },
      },
      {
        studentId: "STU011",
        marks: {
          CS206: [28, 44],
          MA201: [30, 45],
        },
        attendance: {
          CS206: [29, 37],
          MA201: [34, 39],
        },
      },
      {
        studentId: "STU012",
        marks: {
          CS207: [33, 49],
          CS205: [26, 40],
        },
        attendance: {
          CS207: [35, 40],
          CS205: [30, 40],
        },
      },
      {
        studentId: "STU013",
        marks: {
          CS201: [30, 45],
          CS205: [35, 53],
        },
        attendance: {
          CS201: [36, 42],
          CS205: [34, 41],
        },
      },
      {
        studentId: "STU014",
        marks: {
          CS202: [24, 39],
          CS206: [29, 42],
        },
        attendance: {
          CS202: [28, 40],
          CS206: [30, 40],
        },
      },
      {
        studentId: "STU015",
        marks: {
          CS203: [31, 48],
          CS207: [32, 50],
        },
        attendance: {
          CS203: [33, 39],
          CS207: [32, 38],
        },
      },
      {
        studentId: "STU016",
        marks: {
          CS205: [29, 44],
          MA201: [28, 41],
        },
        attendance: {
          CS205: [31, 39],
          MA201: [30, 39],
        },
      },
    ];

    sampleRecords.forEach((record) => {
      const student = this.#users.get(record.studentId);
      if (!(student instanceof Student)) return;

      Object.entries(record.marks).forEach(([subjectCode, values]) => {
        const [internal, endSem] = values;
        const hasMarks =
          student.getInternalMarks().has(subjectCode) && student.getEndSemMarks().has(subjectCode);
        if (!hasMarks) {
          student.setMarks(subjectCode, internal, endSem);
        }
      });

      Object.entries(record.attendance).forEach(([subjectCode, values]) => {
        const [present, total] = values;
        const hasAttendance = student.getAttendanceTotalMap().has(subjectCode);
        if (!hasAttendance) {
          student.setAttendance(subjectCode, present, total);
        }
      });
    });
  }

  #logActivity(message) {
    this.#activityLog.push({ timestamp: Date.now(), message });
  }
}
