const STORAGE_KEY = 'heart_failure_risk_records_v1';

const weights = {
  age: 0.10,
  systolicBP: 0.15,
  heartRate: 0.15,
  bmi: 0.10,
  dyspnea: 0.15,
  edema: 0.10,
  fatigue: 0.10,
  diabetes: 0.075,
  smoking: 0.075,
  gender: 0.025
};

const form = document.getElementById('riskForm');
const totalResult = document.getElementById('totalResult');
const categoryResult = document.getElementById('categoryResult');
const commentResult = document.getElementById('commentResult');
const patientTableBody = document.getElementById('patientTableBody');
const patientCount = document.getElementById('patientCount');
const averageScore = document.getElementById('averageScore');
const highRiskCount = document.getElementById('highRiskCount');

function getValue(id) {
  return document.getElementById(id).value.trim();
}

function getNumber(id) {
  const value = Number(document.getElementById(id).value);
  return Number.isFinite(value) ? value : 0;
}

function normalizeAge(age) {
  if (age < 40) return 20;
  if (age < 50) return 40;
  if (age < 60) return 60;
  if (age < 70) return 80;
  return 100;
}

function normalizeBP(bp) {
  if (bp < 100) return 35;
  if (bp <= 129) return 20;
  if (bp <= 139) return 45;
  if (bp <= 159) return 70;
  return 100;
}

function normalizeHeartRate(hr) {
  if (hr < 60) return 35;
  if (hr <= 90) return 20;
  if (hr <= 110) return 65;
  return 100;
}

function normalizeBMI(bmi) {
  if (bmi < 18.5) return 45;
  if (bmi < 25) return 15;
  if (bmi < 30) return 50;
  if (bmi < 35) return 75;
  return 100;
}

function normalizeGender(gender) {
  return gender === 'male' ? 60 : 40;
}

function calculateTotal() {
  const ageScore = normalizeAge(getNumber('age'));
  const bpScore = normalizeBP(getNumber('systolicBP'));
  const hrScore = normalizeHeartRate(getNumber('heartRate'));
  const bmiScore = normalizeBMI(getNumber('bmi'));
  const dyspneaScore = getNumber('dyspnea');
  const edemaScore = getNumber('edema');
  const fatigueScore = getNumber('fatigue');
  const diabetesScore = getNumber('diabetes');
  const smokingScore = getNumber('smoking');
  const genderScore = normalizeGender(getValue('gender'));

  const total =
    ageScore * weights.age +
    bpScore * weights.systolicBP +
    hrScore * weights.heartRate +
    bmiScore * weights.bmi +
    dyspneaScore * weights.dyspnea +
    edemaScore * weights.edema +
    fatigueScore * weights.fatigue +
    diabetesScore * weights.diabetes +
    smokingScore * weights.smoking +
    genderScore * weights.gender;

  return Math.round(total * 100) / 100;
}

function getCategory(score) {
  if (score < 35) {
    return {
      name: 'Past xavf',
      className: 'past',
      comment: 'Ko‘rsatkichlar nisbatan barqaror. Sog‘lom turmush tarzini davom ettirish tavsiya etiladi.'
    };
  }
  if (score < 55) {
    return {
      name: 'O‘rtacha xavf',
      className: 'medium',
      comment: 'Davriy nazorat, tuz va vazn nazorati, jismoniy faollikni moslashtirish tavsiya etiladi.'
    };
  }
  if (score < 75) {
    return {
      name: 'Yuqori xavf',
      className: 'high',
      comment: 'Kardiolog ko‘rigi, chuqur laborator va instrumental tekshiruv zarur bo‘lishi mumkin.'
    };
  }
  return {
    name: 'Juda yuqori xavf',
    className: 'critical',
    comment: 'Shoshilinch klinik baholash tavsiya etiladi. Bu natija tashxis emas, balki xavf signali hisoblanadi.'
  };
}

function loadRecords() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch (error) {
    console.error('Storage xatosi:', error);
    return [];
  }
}

function saveRecords(records) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
}

function renderStats(records) {
  patientCount.textContent = records.length;

  const avg = records.length
    ? (records.reduce((sum, item) => sum + item.total, 0) / records.length).toFixed(2)
    : '0';
  averageScore.textContent = avg;

  const highRisks = records.filter(item => item.category === 'Yuqori xavf' || item.category === 'Juda yuqori xavf').length;
  highRiskCount.textContent = highRisks;
}

function renderTable() {
  const records = loadRecords();
  patientTableBody.innerHTML = '';

  records.forEach((record, index) => {
    const row = document.createElement('tr');
    row.innerHTML = `
      <td>${record.fullName}</td>
      <td>${record.age}</td>
      <td>${record.genderLabel}</td>
      <td>${record.bmi}</td>
      <td>${record.total}</td>
      <td><span class="badge ${record.categoryClass}">${record.category}</span></td>
      <td>${record.date}</td>
      <td><button data-index="${index}" class="delete-btn danger">O‘chirish</button></td>
    `;
    patientTableBody.appendChild(row);
  });

  renderStats(records);

  document.querySelectorAll('.delete-btn').forEach(btn => {
    btn.addEventListener('click', () => deleteRecord(Number(btn.dataset.index)));
  });
}

function deleteRecord(index) {
  const records = loadRecords();
  records.splice(index, 1);
  saveRecords(records);
  renderTable();
}

function showResult(total, category) {
  totalResult.textContent = total;
  categoryResult.textContent = category.name;
  commentResult.textContent = category.comment;
}

document.getElementById('calculateBtn').addEventListener('click', () => {
  const total = calculateTotal();
  const category = getCategory(total);
  showResult(total, category);
});

form.addEventListener('submit', (event) => {
  event.preventDefault();

  const total = calculateTotal();
  const category = getCategory(total);

  const record = {
    fullName: getValue('fullName'),
    age: getNumber('age'),
    gender: getValue('gender'),
    genderLabel: getValue('gender') === 'male' ? 'Erkak' : 'Ayol',
    systolicBP: getNumber('systolicBP'),
    heartRate: getNumber('heartRate'),
    bmi: getNumber('bmi'),
    dyspnea: getNumber('dyspnea'),
    edema: getNumber('edema'),
    fatigue: getNumber('fatigue'),
    diabetes: getNumber('diabetes'),
    smoking: getNumber('smoking'),
    total,
    category: category.name,
    categoryClass: category.className,
    comment: category.comment,
    date: new Date().toLocaleDateString('uz-UZ')
  };

  const records = loadRecords();
  records.unshift(record);
  saveRecords(records);

  showResult(total, category);
  form.reset();
  renderTable();
});

document.getElementById('exportBtn').addEventListener('click', () => {
  const records = loadRecords();
  if (!records.length) {
    alert('Eksport qilish uchun ma’lumot yo‘q.');
    return;
  }

  const headers = [
    'F.I.Sh.',
    'Yosh',
    'Jins',
    'Sistolik QB',
    'Yurak urish tezligi',
    'BMI',
    'Nafas qisishi',
    'Edema',
    'Charchoq',
    'Diabet',
    'Chekish',
    'Umumiy xavf balli',
    'Toifa',
    'Sana'
  ];

  const rows = records.map(item => [
    item.fullName,
    item.age,
    item.genderLabel,
    item.systolicBP,
    item.heartRate,
    item.bmi,
    item.dyspnea,
    item.edema,
    item.fatigue,
    item.diabetes,
    item.smoking,
    item.total,
    item.category,
    item.date
  ]);

  const csvContent = [headers, ...rows]
    .map(row => row.map(value => `"${String(value).replaceAll('"', '""')}"`).join(','))
    .join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'yurak_yetishmovchiligi_xavf_monitoring.csv';
  link.click();
  URL.revokeObjectURL(url);
});

document.getElementById('clearAllBtn').addEventListener('click', () => {
  const ok = confirm('Barcha ma’lumotlarni o‘chirishni istaysizmi?');
  if (!ok) return;
  localStorage.removeItem(STORAGE_KEY);
  renderTable();
});

renderTable();
