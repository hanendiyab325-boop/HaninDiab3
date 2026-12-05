function validatePercent(value, label) {
  if (value === "" || value === null || value === undefined) {
    throw new Error(`حقل "${label}" فارغ، من فضلك أدخل قيمة.`);
  }

  const num = Number(value);

  if (Number.isNaN(num)) {
    throw new Error(`حقل "${label}" يجب أن يكون رقماً.`);
  }

  if (num < 0 || num > 100) {
    throw new Error(`حقل "${label}" يجب أن يكون بين 0 و 100.`);
  }

  return num;
}

class Student {
  #id;
  #name;
  #grades;
  #attendance;

  constructor(id, name, grades, attendance) {
    this.#id = id;
    this.name = name;
    this.grades = grades;
    this.attendance = attendance;
  }

  get id() { return this.#id; }

  get name() { return this.#name; }
  set name(value) {
    if (typeof value !== "string" || value.trim() === "") {
      throw new Error("اسم الطالب مطلوب، من فضلك أدخله.");
    }
    this.#name = value.trim();
  }

  get grades() { return this.#grades; }
  set grades(values) {
    if (!Array.isArray(values) || values.length !== 3) {
      throw new Error("يجب إدخال درجات المواد الثلاث.");
    }

    const labels = [
      "درجة المادة الأولى",
      "درجة المادة الثانية",
      "درجة المادة الثالثة"
    ];

    this.#grades = values.map((value, index) =>
      validatePercent(value, labels[index])
    );
  }

  get attendance() { return this.#attendance; }
  set attendance(value) {
    this.#attendance = validatePercent(value, "نسبة الحضور");
  }

  calculateAverage() {
    const sum = this.#grades.reduce((total, grade) => total + grade, 0);
    return sum / this.#grades.length;
  }

  getGrade() {
    const average = this.calculateAverage();

    if (average >= 90) return "A";
    else if (average >= 80) return "B";
    else if (average >= 70) return "C";
    else if (average >= 60) return "D";
    else if (average >= 50) return "E";
    else return "F";
  }

  getResult() {
    return this.calculateAverage() >= 50 && this.#attendance >= 75
      ? "ناجح"
      : "يحتاج مراجعة";
  }
}

const studentsList = [];
let nextId = 1;

const nameInput = document.getElementById("studentName");
const grade1Input = document.getElementById("grade1");
const grade2Input = document.getElementById("grade2");
const grade3Input = document.getElementById("grade3");
const attendanceInput = document.getElementById("attendance");
const addBtn = document.getElementById("addBtn");
const mercyBtn = document.getElementById("mercyBtn");
const errorBox = document.getElementById("errorBox");
const studentsBox = document.getElementById("studentsBox");
const reportBox = document.getElementById("reportBox");

function escapeHTML(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

function renderStudents() {
  if (studentsList.length === 0) {
    studentsBox.innerHTML = `
      <div class="empty-state">
        <span class="empty-icon" aria-hidden="true">🗂️</span>
        <p>لم تتم إضافة أي طالب بعد.</p>
        <small>ابدأ بإدخال بيانات أول طالب من النموذج.</small>
      </div>`;
    return;
  }

  const items = studentsList.map(student => `
    <li class="list-group-item">
      <div class="student-main">
        <span class="student-avatar" aria-hidden="true">${escapeHTML(student.name.charAt(0))}</span>
        <div class="student-info">
          <strong>${escapeHTML(student.name)}</strong>
          <small>رقم الطالب: ${student.id}</small>
        </div>
      </div>
      <div class="student-badges">
        <span class="badge badge-average">المتوسط: ${student.calculateAverage().toFixed(1)}</span>
        <span class="badge badge-grade">التقدير: ${student.getGrade()}</span>
        <span class="badge ${student.getResult() === "ناجح" ? "badge-success" : "badge-danger"}">${student.getResult()}</span>
      </div>
    </li>
  `).join("");

  studentsBox.innerHTML = `<ul class="list-group">${items}</ul>`;
}

function clearInputs() {
  nameInput.value = "";
  grade1Input.value = "";
  grade2Input.value = "";
  grade3Input.value = "";
  attendanceInput.value = "";
  nameInput.focus();
}

addBtn.onclick = function () {
  errorBox.classList.add("d-none");
  errorBox.textContent = "";

  try {
    const student = new Student(
      nextId,
      nameInput.value,
      [grade1Input.value, grade2Input.value, grade3Input.value],
      attendanceInput.value
    );

    studentsList.push(student);
    nextId++;
    renderStudents();
    clearInputs();
  } catch (error) {
    errorBox.textContent = error.message;
    errorBox.classList.remove("d-none");
  }
};

mercyBtn.onclick = function () {
  // Filter: المتوسط من 40 إلى 49
  const strugglingStudents = studentsList.filter(student => {
    const average = student.calculateAverage();
    return average >= 40 && average <= 49;
  });

  // Map: إضافة 5 درجات رأفة
  const mercyGrades = strugglingStudents.map(student => ({
    name: student.name,
    oldAverage: student.calculateAverage(),
    newAverage: student.calculateAverage() + 5
  }));

  const totalNewAverages = mercyGrades.reduce(
    (total, student) => total + student.newAverage,
    0
  );

  const mercyAverage = mercyGrades.length > 0
    ? totalNewAverages / mercyGrades.length
    : 0;

  if (mercyGrades.length === 0) {
    reportBox.innerHTML = `
      <div class="alert alert-info">
        لا يوجد طلاب متعثرون حالياً ضمن متوسط 40 إلى 49.
      </div>`;
    return;
  }

  const namesHTML = mercyGrades.map(student => `
    <li>
      <span>${escapeHTML(student.name)}</span>
      <strong>من ${student.oldAverage.toFixed(1)} إلى ${student.newAverage.toFixed(1)}</strong>
    </li>
  `).join("");

  reportBox.innerHTML = `
    <div class="report-summary">
      <div class="summary-number">${mercyGrades.length}</div>
      <div>
        <strong>عدد الطلاب المتعثرين</strong>
        <small>تمت إضافة 5 درجات رأفة لكل طالب في التقرير</small>
      </div>
    </div>
    <p class="report-label">أسماء الطلاب ودرجاتهم</p>
    <ul class="mercy-list">${namesHTML}</ul>
    <div class="average-result">
      <span>المتوسط العام بعد الرأفة</span>
      <strong>${mercyAverage.toFixed(2)}</strong>
    </div>
  `;
};
