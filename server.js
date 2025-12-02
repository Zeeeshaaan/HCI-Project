const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static(__dirname));

// In-memory data storage (in production, use a database)
let doctors = [
  {
    id: 'doc-1',
    name: 'Dr. Ayesha Khan',
    specialty: 'Dermatologist',
    city: 'Karachi',
    experience: '12 years',
    fee: 2500,
    education: 'MBBS (AKU), FCPS Dermatology',
    about: 'Skin and aesthetic medicine specialist helping Karachi families with acne, allergies, and cosmetic dermatology.',
    hours: 'Mon - Sat, 10:00 AM - 4:00 PM',
    rating: 4.9,
    image: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=400&q=80',
    email: 'ayesha.derm@pakhealth.pk',
    password: 'derm123',
    reviews: [
      { name: 'Zainab Tariq', rating: 5, comment: 'Cleared my eczema flare in two visits. Very kind.', date: '2025-01-02' },
      { name: 'Ahmed Ali', rating: 5, comment: 'Explained treatment with patience.', date: '2024-12-18' }
    ]
  },
  {
    id: 'doc-2',
    name: 'Dr. Fahad Siddiqui',
    specialty: 'Cardiologist',
    city: 'Lahore',
    experience: '15 years',
    fee: 3200,
    education: 'MBBS (KEMU), MRCP (UK)',
    about: 'Interventional cardiologist at Ittefaq Hospital specialising in preventive heart care.',
    hours: 'Tue - Sun, 9:00 AM - 2:00 PM',
    rating: 4.8,
    image: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=400&q=80',
    email: 'fahad.cardio@pakhealth.pk',
    password: 'cardio123',
    reviews: [
      { name: 'Bilal Sheikh', rating: 5, comment: 'Helped regulate my BP with a custom plan.', date: '2025-01-10' },
      { name: 'Hira Imran', rating: 4, comment: 'Clinic staff was busy but doctor is excellent.', date: '2024-11-29' }
    ]
  },
  {
    id: 'doc-3',
    name: 'Dr. Sana Malik',
    specialty: 'Pediatrician',
    city: 'Islamabad',
    experience: '10 years',
    fee: 2200,
    education: 'MBBS (RMC), FCPS Pediatrics',
    about: 'Child specialist offering vaccination, growth, and allergy clinics in Sector F-8.',
    hours: 'Mon - Fri, 11:00 AM - 6:00 PM',
    rating: 4.7,
    image: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=400&q=80',
    email: 'sana.peds@pakhealth.pk',
    password: 'peds123',
    reviews: [
      { name: 'Shabnam Iqbal', rating: 5, comment: 'My twins adore her vaccination days.', date: '2025-01-05' }
    ]
  },
  {
    id: 'doc-4',
    name: 'Dr. Hamza Qureshi',
    specialty: 'Neurologist',
    city: 'Faisalabad',
    experience: '14 years',
    fee: 3000,
    education: 'MBBS (DUHS), Fellowship in Neurology (AKU)',
    about: 'Neurologist managing migraines, epilepsy, and neuro-rehab at Allied Hospital.',
    hours: 'Wed - Mon, 12:00 PM - 7:00 PM',
    rating: 4.6,
    image: 'https://images.unsplash.com/photo-1520813792240-56fc4a3765a7?auto=format&fit=crop&w=400&q=80',
    email: 'hamza.neuro@pakhealth.pk',
    password: 'neuro123',
    reviews: [
      { name: 'Hira Imran', rating: 5, comment: 'Understands migraine triggers unique to Pakistan.', date: '2024-12-01' }
    ]
  }
];

let patients = [];
let appointments = [];

// API Routes

// Get all doctors
app.get('/api/doctors', (req, res) => {
  res.json(doctors);
});

// Get doctor by ID
app.get('/api/doctors/:id', (req, res) => {
  const doctor = doctors.find(d => d.id === req.params.id);
  if (!doctor) {
    return res.status(404).json({ error: 'Doctor not found' });
  }
  res.json(doctor);
});

// Patient signup
app.post('/api/patients/signup', (req, res) => {
  const { firstName, lastName, email, phone, password, confirm } = req.body;
  
  if (password !== confirm) {
    return res.status(400).json({ error: 'Passwords do not match' });
  }
  
  if (patients.find(p => p.email === email)) {
    return res.status(400).json({ error: 'Email already registered' });
  }
  
  const patient = { firstName, lastName, email, phone, password };
  patients.push(patient);
  res.json({ message: 'Signup successful', patient });
});

// Patient login
app.post('/api/patients/login', (req, res) => {
  const { email, password } = req.body;
  const patient = patients.find(p => p.email === email && p.password === password);
  
  if (!patient) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }
  
  res.json({ message: 'Login successful', patient });
});

// Doctor login
app.post('/api/doctors/login', (req, res) => {
  const { email, password } = req.body;
  const doctor = doctors.find(d => d.email.toLowerCase() === email.toLowerCase() && d.password === password);
  
  if (!doctor) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }
  
  res.json({ message: 'Login successful', doctor: { id: doctor.id, name: doctor.name } });
});

// Get patient appointments
app.get('/api/appointments/patient/:email', (req, res) => {
  const patientAppointments = appointments.filter(apt => apt.patientEmail === req.params.email);
  res.json(patientAppointments);
});

// Get doctor appointments
app.get('/api/appointments/doctor/:doctorId', (req, res) => {
  const doctorAppointments = appointments.filter(apt => apt.doctorId === req.params.doctorId);
  res.json(doctorAppointments);
});

// Create appointment
app.post('/api/appointments', (req, res) => {
  const { doctorId, patientEmail, firstName, lastName, email, phone, date, details } = req.body;
  
  const appointment = {
    id: `apt-${Date.now()}`,
    doctorId,
    patientEmail,
    firstName,
    lastName,
    email,
    phone,
    date,
    details,
    status: 'Pending',
    createdAt: new Date().toISOString()
  };
  
  appointments.push(appointment);
  res.json({ message: 'Appointment created', appointment });
});

// Update appointment status
app.put('/api/appointments/:id', (req, res) => {
  const { status } = req.body;
  const appointment = appointments.find(apt => apt.id === req.params.id);
  
  if (!appointment) {
    return res.status(404).json({ error: 'Appointment not found' });
  }
  
  appointment.status = status;
  res.json({ message: 'Appointment updated', appointment });
});

// Add review to doctor
app.post('/api/doctors/:id/reviews', (req, res) => {
  const { name, rating, comment } = req.body;
  const doctor = doctors.find(d => d.id === req.params.id);
  
  if (!doctor) {
    return res.status(404).json({ error: 'Doctor not found' });
  }
  
  const review = {
    name,
    rating: Number(rating),
    comment,
    date: new Date().toISOString().split('T')[0]
  };
  
  doctor.reviews.unshift(review);
  doctor.rating = doctor.reviews.reduce((sum, r) => sum + r.rating, 0) / doctor.reviews.length;
  
  res.json({ message: 'Review added', doctor });
});

// Update patient profile
app.put('/api/patients/:email', (req, res) => {
  const { firstName, lastName, phone, password } = req.body;
  const patient = patients.find(p => p.email === req.params.email);
  
  if (!patient) {
    return res.status(404).json({ error: 'Patient not found' });
  }
  
  patient.firstName = firstName;
  patient.lastName = lastName;
  patient.phone = phone;
  if (password) {
    patient.password = password;
  }
  
  res.json({ message: 'Profile updated', patient });
});

// Get all appointments (for admin/stats)
app.get('/api/appointments', (req, res) => {
  res.json(appointments);
});

// Serve static files
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, req.path === '/' ? 'index.html' : req.path));
});

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});


