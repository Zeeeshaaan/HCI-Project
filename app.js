(() => {
  const API_BASE_URL = 'http://localhost:3000/api';
  const USE_BACKEND = true; // Set to false to use localStorage only
  
  const storageKeys = {
    doctors: 'phc_doctors',
    patients: 'phc_patients',
    patientSession: 'phc_logged_in_patient',
    doctorSession: 'phc_logged_in_doctor',
    appointments: 'phc_appointments'
  };

  // API utility functions
  async function apiRequest(endpoint, options = {}) {
    if (!USE_BACKEND) {
      return null; // Fallback to localStorage
    }
    try {
      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        headers: {
          'Content-Type': 'application/json',
          ...options.headers
        },
        ...options
      });
      if (!response.ok) {
        throw new Error(`API error: ${response.statusText}`);
      }
      return await response.json();
    } catch (error) {
      console.warn('API request failed, falling back to localStorage:', error);
      return null;
    }
  }

  const defaultDoctors = [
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

  const chatbotPrompts = [
    { label: 'Find cardiologist', message: 'Show cardiologists in Lahore' },
    { label: 'Dermatologist fees', message: 'How much does a dermatologist charge?' },
    { label: 'Dashboard help', message: 'How do I check appointment status?' },
    { label: 'Talk to human', message: 'Connect me to a human agent' }
  ];

  const specialtyKeywords = {
    cardiologist: ['cardio', 'cardiologist', 'heart'],
    dermatologist: ['derma', 'skin', 'dermatologist'],
    pediatrician: ['pediatric', 'child', 'kids', 'pediatrician'],
    neurologist: ['neuro', 'brain', 'neurologist'],
    'ent specialist': ['ent', 'ear', 'nose', 'throat'],
    'orthopedic surgeon': ['ortho', 'bone', 'spine', 'orthopedic']
  };

  const cityKeywords = ['karachi', 'lahore', 'islamabad', 'faisalabad', 'rawalpindi', 'peshawar'];

  let chatHistory = [];
  let lastSuggestedDoctors = [];

  function init() {
    setupPageLoader();
    seedDoctors();
    attachNavToggle();
    attachGlobalListeners();
    renderPage();
    initChatbot();
    initScrollAnimations();
    initHeroVideo();
  }

  function initHeroVideo() {
    const video = document.querySelector('.hero-video');
    if (!video) return;
    
    // Handle video loading
    video.addEventListener('loadeddata', () => {
      video.style.opacity = '1';
    });
    
    video.addEventListener('error', () => {
      // If video fails to load, show the gradient background
      const placeholder = document.querySelector('.hero-video-placeholder');
      if (placeholder) {
        placeholder.style.display = 'block';
      }
      video.style.display = 'none';
    });
    
    // Try to play video
    video.play().catch(() => {
      // If autoplay fails, show placeholder
      const placeholder = document.querySelector('.hero-video-placeholder');
      if (placeholder) {
        placeholder.style.display = 'block';
      }
    });
  }

  function seedDoctors() {
    if (!localStorage.getItem(storageKeys.doctors)) {
      localStorage.setItem(storageKeys.doctors, JSON.stringify(defaultDoctors));
    }
    if (!localStorage.getItem(storageKeys.patients)) {
      localStorage.setItem(storageKeys.patients, JSON.stringify([]));
    }
    if (!localStorage.getItem(storageKeys.appointments)) {
      localStorage.setItem(storageKeys.appointments, JSON.stringify([]));
    }
  }

  function renderPage() {
    const page = document.body.dataset.page;
    if (page === 'home') {
      updateNavigation();
      renderFeaturedDoctors();
      renderTestimonials();
      bindSearch();
    } else if (page === 'doctor-profile') {
      updateNavigation();
      loadDoctorProfile();
    } else if (page === 'patient-dashboard') {
      guardPatient();
      renderPatientDashboard();
    } else if (page === 'doctor-dashboard') {
      guardDoctor();
      renderDoctorDashboard();
    }
    bindNewsletter();
    bindContactForm();
  }

  function updateNavigation() {
    const patient = getLoggedInPatient();
    const doctor = getLoggedInDoctor();
    const navLinks = document.querySelectorAll('nav a, .mobile-drawer a');
    
    // Find login/signup links and replace with logout if logged in
    navLinks.forEach((link) => {
      if (link.textContent.includes('Login') || link.textContent.includes('Signup')) {
        if (patient) {
          link.textContent = 'Patient Dashboard';
          link.href = 'patient-dashboard.html';
          link.classList.remove('open-auth');
        } else if (doctor) {
          link.textContent = 'Doctor Dashboard';
          link.href = 'doctor-dashboard.html';
          link.classList.remove('open-auth');
        }
      }
    });
    
    // Add logout button if logged in
    if (patient || doctor) {
      const nav = document.querySelector('nav');
      const mobileDrawer = document.getElementById('mobileDrawer');
      
      if (nav && !document.getElementById('mainLogout')) {
        const logoutBtn = document.createElement('button');
        logoutBtn.id = 'mainLogout';
        logoutBtn.className = 'btn logout';
        logoutBtn.innerHTML = `
          <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" style="width: 18px; height: 18px;">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"></path>
          </svg>
          Logout
        `;
        logoutBtn.addEventListener('click', () => {
          if (patient) handlePatientLogout();
          else if (doctor) handleDoctorLogout();
        });
        nav.appendChild(logoutBtn);
      }
      
      if (mobileDrawer && !document.getElementById('mainLogoutMobile')) {
        const logoutBtn = document.createElement('button');
        logoutBtn.id = 'mainLogoutMobile';
        logoutBtn.className = 'btn logout';
        logoutBtn.innerHTML = `
          <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" style="width: 18px; height: 18px;">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"></path>
          </svg>
          Logout
        `;
        logoutBtn.addEventListener('click', () => {
          if (patient) handlePatientLogout();
          else if (doctor) handleDoctorLogout();
        });
        mobileDrawer.appendChild(logoutBtn);
      }
    }
  }

  async function getDoctors() {
    if (USE_BACKEND) {
      const result = await apiRequest('/doctors');
      if (result) {
        return Array.isArray(result) ? result : [];
      }
    }
    return JSON.parse(localStorage.getItem(storageKeys.doctors) || '[]');
  }
  function saveDoctors(doctors) {
    localStorage.setItem(storageKeys.doctors, JSON.stringify(doctors));
  }
  async function getPatients() {
    if (USE_BACKEND) {
      // Backend doesn't expose all patients for security
      return JSON.parse(localStorage.getItem(storageKeys.patients) || '[]');
    }
    return JSON.parse(localStorage.getItem(storageKeys.patients) || '[]');
  }
  function savePatients(patients) {
    localStorage.setItem(storageKeys.patients, JSON.stringify(patients));
  }
  async function getAppointments() {
    if (USE_BACKEND) {
      const patient = getLoggedInPatient();
      const doctor = getLoggedInDoctor();
      
      if (patient) {
        const result = await apiRequest(`/appointments/patient/${encodeURIComponent(patient.email)}`);
        if (result) return Array.isArray(result) ? result : [];
      } else if (doctor) {
        const result = await apiRequest(`/appointments/doctor/${doctor.id}`);
        if (result) return Array.isArray(result) ? result : [];
      } else {
        const result = await apiRequest('/appointments');
        if (result) return Array.isArray(result) ? result : [];
      }
    }
    return JSON.parse(localStorage.getItem(storageKeys.appointments) || '[]');
  }
  function saveAppointments(list) {
    localStorage.setItem(storageKeys.appointments, JSON.stringify(list));
  }
  function getLoggedInPatient() {
    return JSON.parse(localStorage.getItem(storageKeys.patientSession) || 'null');
  }
  function getLoggedInDoctor() {
    return JSON.parse(localStorage.getItem(storageKeys.doctorSession) || 'null');
  }

  function attachNavToggle() {
    const btn = document.getElementById('mobileMenuBtn');
    const drawer = document.getElementById('mobileDrawer');
    if (btn && drawer) {
      btn.addEventListener('click', () => {
        const isOpen = drawer.style.display === 'flex';
        drawer.style.display = isOpen ? 'none' : 'flex';
      });
    }
  }

  function attachGlobalListeners() {
    document.body.addEventListener('click', (e) => {
      const authTrigger = e.target.closest('.open-auth');
      if (authTrigger) {
        e.preventDefault();
        openAuthModal(authTrigger.dataset.modal || 'patient-login');
      }

      const closeBtn = e.target.closest('[data-close-modal]');
      if (closeBtn) {
        closeModal();
      }
    });
  }

  function openAuthModal(type) {
    const modalContainer = document.getElementById('modalContainer');
    if (!modalContainer) return;
    const templates = {
      'patient-signup': `
        <header>
          <h3>Patient Signup</h3>
          <button class="close" data-close-modal>&times;</button>
        </header>
        <form id="patientSignupForm" class="form-stack">
          <input placeholder="First Name" name="firstName" required>
          <input placeholder="Last Name" name="lastName" required>
          <input placeholder="Email" name="email" type="email" required>
          <input placeholder="Phone" name="phone" required>
          <input placeholder="Password" name="password" type="password" required>
          <input placeholder="Confirm Password" name="confirm" type="password" required>
          <button class="btn primary">Create account</button>
        </form>
        <p class="auth-switch">Already registered? <button data-switch="patient-login">Login</button></p>
      `,
      'patient-login': `
        <header>
          <h3>Patient Login</h3>
          <button class="close" data-close-modal>&times;</button>
        </header>
        <form id="patientLoginForm" class="form-stack">
          <input placeholder="Email" name="email" type="email" required>
          <input placeholder="Password" name="password" type="password" required>
          <button class="btn primary">Login</button>
        </form>
        <p class="auth-switch">New to PakHealth? <button data-switch="patient-signup">Sign up</button></p>
      `,
      'doctor-login': `
        <header>
          <h3>Doctor Login</h3>
          <button class="close" data-close-modal>&times;</button>
        </header>
        <form id="doctorLoginForm" class="form-stack">
          <input placeholder="Email" name="email" type="email" required>
          <input placeholder="Password" name="password" type="password" required>
          <button class="btn primary">Login</button>
        </form>
      `
    };
    modalContainer.innerHTML = `
      <div class="modal-overlay">
        <div class="modal">
          ${templates[type] || ''}
        </div>
      </div>`;

    const overlay = modalContainer.querySelector('.modal-overlay');
    overlay?.addEventListener('click', (evt) => {
      if (evt.target === overlay) closeModal();
    });

    modalContainer.querySelectorAll('[data-switch]').forEach((btn) => {
      btn.addEventListener('click', () => openAuthModal(btn.dataset.switch));
    });

    const signupForm = document.getElementById('patientSignupForm');
    signupForm?.addEventListener('submit', handlePatientSignup);

    const patientLoginForm = document.getElementById('patientLoginForm');
    patientLoginForm?.addEventListener('submit', handlePatientLogin);

    const doctorLoginForm = document.getElementById('doctorLoginForm');
    doctorLoginForm?.addEventListener('submit', handleDoctorLogin);
  }

  function closeModal() {
    const modalContainer = document.getElementById('modalContainer');
    if (modalContainer) modalContainer.innerHTML = '';
  }

  async function handlePatientSignup(e) {
    e.preventDefault();
    const formData = new FormData(e.target);
    const firstName = formData.get('firstName').trim();
    const lastName = formData.get('lastName').trim();
    const email = formData.get('email').trim().toLowerCase();
    const phone = formData.get('phone').trim();
    const password = formData.get('password');
    const confirm = formData.get('confirm');
    if (password !== confirm) {
      alert('Passwords do not match.');
      return;
    }
    
    if (USE_BACKEND) {
      const result = await apiRequest('/patients/signup', {
        method: 'POST',
        body: JSON.stringify({ firstName, lastName, email, phone, password, confirm })
      });
      if (result && !result.error) {
        alert('Signup successful. Please login.');
        openAuthModal('patient-login');
        return;
      } else if (result && result.error) {
        alert(result.error);
        return;
      }
    }
    
    const patients = await getPatients();
    if (patients.find((p) => p.email === email)) {
      alert('Email already registered.');
      return;
    }
    patients.push({ firstName, lastName, email, phone, password });
    savePatients(patients);
    alert('Signup successful. Please login.');
    openAuthModal('patient-login');
  }

  async function handlePatientLogin(e) {
    e.preventDefault();
    const formData = new FormData(e.target);
    const email = formData.get('email').trim().toLowerCase();
    const password = formData.get('password');
    
    if (USE_BACKEND) {
      const result = await apiRequest('/patients/login', {
        method: 'POST',
        body: JSON.stringify({ email, password })
      });
      if (result && result.patient) {
        localStorage.setItem(storageKeys.patientSession, JSON.stringify(result.patient));
        closeModal();
        window.location.href = 'patient-dashboard.html';
        return;
      } else if (result && result.error) {
        alert(result.error);
        return;
      }
    }
    
    const patients = await getPatients();
    const patient = patients.find((p) => p.email === email && p.password === password);
    if (!patient) {
      alert('Invalid credentials.');
      return;
    }
    localStorage.setItem(storageKeys.patientSession, JSON.stringify(patient));
    closeModal();
    window.location.href = 'patient-dashboard.html';
  }

  async function handleDoctorLogin(e) {
    e.preventDefault();
    const formData = new FormData(e.target);
    const email = formData.get('email').trim().toLowerCase();
    const password = formData.get('password');
    
    if (USE_BACKEND) {
      const result = await apiRequest('/doctors/login', {
        method: 'POST',
        body: JSON.stringify({ email, password })
      });
      if (result && result.doctor) {
        localStorage.setItem(storageKeys.doctorSession, JSON.stringify(result.doctor));
        closeModal();
        window.location.href = 'doctor-dashboard.html';
        return;
      } else if (result && result.error) {
        alert(result.error);
        return;
      }
    }
    
    const doctors = await getDoctors();
    const doctor = doctors.find((d) => d.email.toLowerCase() === email && d.password === password);
    if (!doctor) {
      alert('Invalid credentials.');
      return;
    }
    localStorage.setItem(storageKeys.doctorSession, JSON.stringify({ id: doctor.id, name: doctor.name }));
    closeModal();
    window.location.href = 'doctor-dashboard.html';
  }

  function bindSearch() {
    const form = document.getElementById('searchForm');
    const resultsContainer = document.getElementById('searchResults');
    if (!form || !resultsContainer) return;
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      renderLoadingCards(resultsContainer, 3);
      const specialty = document.getElementById('specialtySelect').value;
      const city = document.getElementById('citySelect').value;
      setTimeout(async () => {
        const doctors = await getDoctors();
        const matches = doctors.filter((doc) =>
          doc.specialty === specialty && doc.city === city
        );
        if (!matches.length) {
          resultsContainer.classList.remove('is-loading');
          resultsContainer.innerHTML = '<p style="color:#64748b;">No doctors found. Try another city or specialty.</p>';
          return;
        }
        renderWithReveal(resultsContainer, matches.map((doc) => doctorCardTemplate(doc)));
      }, 500);
    });
  }

  function doctorCardTemplate(doc) {
    return `
      <article class="doctor-card">
        <div class="doctor-meta">
          ${doctorStickerTemplate(doc)}
          <div>
            <h3>${doc.name}</h3>
            <p>${doc.specialty} • ${doc.city}</p>
            <p class="rating">★ ${doc.rating.toFixed(1)}</p>
          </div>
        </div>
        <p><strong>Experience:</strong> ${doc.experience}</p>
        <p><strong>Fee:</strong> PKR ${doc.fee}</p>
        <button class="btn primary full-width" onclick="window.location.href='doctor.html?id=${doc.id}'">View Profile</button>
      </article>
    `;
  }

  async function renderFeaturedDoctors() {
    const container = document.getElementById('featuredDoctors');
    if (!container) return;
    const doctors = await getDoctors();
    renderWithReveal(container, doctors.map((doc) => doctorCardTemplate(doc)));
  }

  async function renderTestimonials() {
    const container = document.getElementById('testimonialGrid');
    if (!container) return;
    const doctors = await getDoctors();
    const testimonials = doctors.flatMap((doc) =>
      doc.reviews.map((rev) => ({
        doctor: doc.name,
        ...rev
      }))
    );
    renderWithReveal(container, testimonials.map((rev) => `
      <article class="testimonial-card">
        <h4>${rev.name}</h4>
        <p class="rating">★ ${rev.rating}</p>
        <p>${rev.comment}</p>
        <small>Treated by ${rev.doctor}</small>
      </article>
    `));
  }

  async function loadDoctorProfile() {
    const params = new URLSearchParams(window.location.search);
    const doctorId = params.get('id') || 'doc-1';
    const doctors = await getDoctors();
    const doctor = doctors.find((d) => d.id === doctorId);
    const profileCard = document.getElementById('profileCard');
    const details = document.getElementById('profileDetails');
    if (!doctor || !profileCard || !details) return;
    profileCard.innerHTML = `
      ${doctorStickerTemplate(doctor, 'lg')}
      <h2>${doctor.name}</h2>
      <p>${doctor.specialty}</p>
      <p>${doctor.city}</p>
      <p class="rating">★ ${doctor.rating.toFixed(1)}</p>
      <p><strong>Experience:</strong> ${doctor.experience}</p>
      <p><strong>Fee:</strong> PKR ${doctor.fee}</p>
      <button class="btn primary full-width" id="doctorProfileBook">Book Appointment</button>
    `;
    const reviewsHtml = doctor.reviews.map((rev) => `
      <div class="testimonial-card">
        <h4>${rev.name}</h4>
        <p class="rating">★ ${rev.rating}</p>
        <p>${rev.comment}</p>
        <small>${rev.date}</small>
      </div>
    `).join('');
    details.innerHTML = `
      <h2>About</h2>
      <p>${doctor.about}</p>
      <h3>Education</h3>
      <p>${doctor.education}</p>
      <h3>Working Hours</h3>
      <p>${doctor.hours}</p>
      <h3>Patient Reviews</h3>
      <div class="testimonial-grid">${reviewsHtml || '<p>No reviews yet.</p>'}</div>
      <form class="review-form" id="reviewForm">
        <h4>Share your experience</h4>
        <input placeholder="Your name" name="name" required>
        <select name="rating" required>
          <option value="">Rating</option>
          <option value="5">5 - Excellent</option>
          <option value="4">4 - Great</option>
          <option value="3">3 - Average</option>
          <option value="2">2 - Poor</option>
          <option value="1">1 - Bad</option>
        </select>
        <textarea name="comment" rows="3" placeholder="Write your feedback" required></textarea>
        <button class="btn primary">Submit Review</button>
      </form>
      <div id="bookingConfirmation"></div>
      <div id="appointmentFormWrapper"></div>
    `;
    document.getElementById('reviewForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      addReview(doctor.id, new FormData(e.target));
      loadDoctorProfile();
    });
    document.getElementById('doctorProfileBook')?.addEventListener('click', () => {
      renderAppointmentForm(doctor);
    });
  }

  async function addReview(doctorId, formData) {
    const reviewData = {
      name: formData.get('name'),
      rating: Number(formData.get('rating')),
      comment: formData.get('comment')
    };
    
    if (USE_BACKEND) {
      const result = await apiRequest(`/doctors/${doctorId}/reviews`, {
        method: 'POST',
        body: JSON.stringify(reviewData)
      });
      if (result && !result.error) {
        alert('Review added. Shukriya!');
        loadDoctorProfile();
        return;
      }
    }
    
    const doctors = await getDoctors();
    const doc = doctors.find((d) => d.id === doctorId);
    if (!doc) return;
    const review = {
      ...reviewData,
      date: new Date().toISOString().split('T')[0]
    };
    doc.reviews.unshift(review);
    doc.rating = doc.reviews.reduce((sum, r) => sum + r.rating, 0) / doc.reviews.length;
    saveDoctors(doctors);
    alert('Review added. Shukriya!');
  }

  function renderAppointmentForm(doctor) {
    const wrapper = document.getElementById('appointmentFormWrapper');
    if (!wrapper) return;
    const patient = getLoggedInPatient();
    if (!patient) {
      alert('Please login as a patient before booking.');
      openAuthModal('patient-login');
      return;
    }
    wrapper.innerHTML = `
      <h3>Book Appointment with ${doctor.name}</h3>
      <form id="appointmentForm" class="form-stack">
        <div class="form-group"><label>First Name</label><input name="firstName" value="${patient.firstName}" required></div>
        <div class="form-group"><label>Last Name</label><input name="lastName" value="${patient.lastName}" required></div>
        <div class="form-group"><label>Email</label><input name="email" value="${patient.email}" required></div>
        <div class="form-group"><label>Phone</label><input name="phone" value="${patient.phone || ''}" required></div>
        <div class="form-group"><label>Appointment Date</label><input type="date" name="date" required></div>
        <div class="form-group"><label>Appointment Details</label><textarea name="details" rows="3" required></textarea></div>
        <button class="btn primary">Confirm Booking</button>
      </form>
    `;
    document.getElementById('appointmentForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const formData = new FormData(e.target);
      createAppointment(formData, doctor.id);
    });
  }

  async function createAppointment(formData, doctorId) {
    const patient = getLoggedInPatient();
    if (!patient) {
      alert('Login required.');
      return;
    }
    
    const appointmentData = {
      doctorId,
      patientEmail: patient.email,
      firstName: formData.get('firstName'),
      lastName: formData.get('lastName'),
      email: formData.get('email'),
      phone: formData.get('phone'),
      date: formData.get('date'),
      details: formData.get('details')
    };
    
    if (USE_BACKEND) {
      const result = await apiRequest('/appointments', {
        method: 'POST',
        body: JSON.stringify(appointmentData)
      });
      if (result && result.appointment) {
        document.getElementById('bookingConfirmation').innerHTML = `
          <div class="card" style="margin-top:1rem;">
            <h4>Appointment Confirmed</h4>
            <p>Check your patient dashboard for updates.</p>
          </div>
        `;
        return;
      }
    }
    
    const appointments = await getAppointments();
    const appointment = {
      id: `apt-${Date.now()}`,
      ...appointmentData,
      status: 'Pending',
      createdAt: new Date().toISOString()
    };
    appointments.push(appointment);
    saveAppointments(appointments);
    document.getElementById('bookingConfirmation').innerHTML = `
      <div class="card" style="margin-top:1rem;">
        <h4>Appointment Confirmed</h4>
        <p>Check your patient dashboard for updates.</p>
      </div>
    `;
  }

  function guardPatient() {
    if (!getLoggedInPatient()) {
      window.location.href = 'index.html';
    }
  }
  function guardDoctor() {
    if (!getLoggedInDoctor()) {
      window.location.href = 'index.html';
    }
  }

  async function renderPatientDashboard() {
    const patient = getLoggedInPatient();
    if (!patient) return;
    const nameEl = document.getElementById('patientNameHeadline');
    if (!nameEl) return;
    nameEl.textContent = `${patient.firstName} ${patient.lastName}`;
    
    // Update profile section
    const profileNameEl = document.getElementById('patientProfileName');
    const profileEmailEl = document.getElementById('patientProfileEmail');
    const profilePhoneEl = document.getElementById('patientProfilePhone');
    const initialsEl = document.getElementById('patientInitials');
    
    if (profileNameEl) profileNameEl.textContent = `${patient.firstName} ${patient.lastName}`;
    if (profileEmailEl) profileEmailEl.textContent = patient.email;
    if (profilePhoneEl) profilePhoneEl.textContent = patient.phone || 'Not provided';
    if (initialsEl) {
      const initials = (patient.firstName?.[0] || '') + (patient.lastName?.[0] || '');
      initialsEl.textContent = initials.toUpperCase() || 'P';
    }
    
    const appointments = await getAppointments();
    const doctors = await getDoctors();
    const patientAppointments = appointments.filter((apt) => apt.patientEmail === patient.email);
    const now = new Date();
    const upcoming = patientAppointments.filter((apt) => new Date(apt.date) >= now);
    const past = patientAppointments.filter((apt) => new Date(apt.date) < now);
    const upcomingWrap = document.getElementById('upcomingAppointments');
    const pastWrap = document.getElementById('pastAppointments');
    if (upcomingWrap) {
      upcomingWrap.innerHTML = upcoming.length ? upcoming.map(apt => renderTimelineItem(apt, doctors)).join('') : '<p>No upcoming appointments.</p>';
    }
    if (pastWrap) {
      pastWrap.innerHTML = past.length ? past.map(apt => renderTimelineItem(apt, doctors)).join('') : '<p>No past appointments.</p>';
    }

    const form = document.getElementById('patientProfileForm');
    if (form) {
      const firstNameInput = document.getElementById('patientFirstName');
      const lastNameInput = document.getElementById('patientLastName');
      const emailInput = document.getElementById('patientEmail');
      const phoneInput = document.getElementById('patientPhone');
      const passwordInput = document.getElementById('patientPassword');
      
      if (firstNameInput) firstNameInput.value = patient.firstName || '';
      if (lastNameInput) lastNameInput.value = patient.lastName || '';
      if (emailInput) emailInput.value = patient.email || '';
      if (phoneInput) phoneInput.value = patient.phone || '';
      if (passwordInput) passwordInput.value = patient.password || '';

      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const updateData = {
          firstName: firstNameInput.value.trim(),
          lastName: lastNameInput.value.trim(),
          phone: phoneInput.value.trim(),
          password: passwordInput.value
        };
        
        if (USE_BACKEND) {
          const result = await apiRequest(`/patients/${encodeURIComponent(patient.email)}`, {
            method: 'PUT',
            body: JSON.stringify(updateData)
          });
          if (result && result.patient) {
            localStorage.setItem(storageKeys.patientSession, JSON.stringify(result.patient));
            alert('Profile updated successfully!');
            renderPatientDashboard();
            return;
          }
        }
        
        patient.firstName = updateData.firstName;
        patient.lastName = updateData.lastName;
        patient.phone = updateData.phone;
        patient.password = updateData.password;
        const patients = await getPatients();
        const updatedPatients = patients.map((p) => (p.email === patient.email ? patient : p));
        savePatients(updatedPatients);
        localStorage.setItem(storageKeys.patientSession, JSON.stringify(patient));
        alert('Profile updated successfully!');
        renderPatientDashboard();
      });
    }

    document.getElementById('patientLogout')?.addEventListener('click', handlePatientLogout);
    document.getElementById('patientLogoutMobile')?.addEventListener('click', handlePatientLogout);
    document.getElementById('quickBookBtn')?.addEventListener('click', () => {
      openQuickBookModal();
    });
  }

  function renderTimelineItem(apt, doctors = null) {
    // If doctors list is provided, use it; otherwise show doctor ID
    const doctor = doctors ? doctors.find((d) => d.id === apt.doctorId) : null;
    return `
      <div class="timeline-item">
        <p><strong>${doctor?.name || 'Doctor'}</strong> • ${apt.date}</p>
        <p>${apt.details}</p>
        <span class="status-pill ${apt.status === 'Confirmed' ? 'status-confirmed' : apt.status === 'Completed' ? 'status-completed' : ''}">${apt.status}</span>
      </div>
    `;
  }

  async function openQuickBookModal() {
    const modalContainer = document.getElementById('modalContainer');
    if (!modalContainer) return;
    const doctors = await getDoctors();
    const doctorOptions = doctors.map((doc) => `<option value="${doc.id}">${doc.name} – ${doc.specialty}</option>`).join('');
    modalContainer.innerHTML = `
      <div class="modal-overlay">
        <div class="modal">
          <header>
            <h3>New Appointment</h3>
            <button class="close" data-close-modal>&times;</button>
          </header>
          <form id="quickBookForm" class="form-stack">
            <select name="doctorId" required>
              <option value="">Select Doctor</option>
              ${doctorOptions}
            </select>
            <input type="date" name="date" required>
            <textarea name="details" rows="3" placeholder="Symptoms / Notes" required></textarea>
            <button class="btn primary">Book</button>
          </form>
        </div>
      </div>
    `;
    document.getElementById('quickBookForm')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const formData = new FormData(e.target);
      const patient = getLoggedInPatient();
      if (!patient) return;
      
      const appointmentData = {
        doctorId: formData.get('doctorId'),
        patientEmail: patient.email,
        firstName: patient.firstName,
        lastName: patient.lastName,
        email: patient.email,
        phone: patient.phone,
        date: formData.get('date'),
        details: formData.get('details')
      };
      
      if (USE_BACKEND) {
        const result = await apiRequest('/appointments', {
          method: 'POST',
          body: JSON.stringify(appointmentData)
        });
        if (result && result.appointment) {
          closeModal();
          renderPatientDashboard();
          return;
        }
      }
      
      const appointments = await getAppointments();
      appointments.push({
        id: `apt-${Date.now()}`,
        ...appointmentData,
        status: 'Pending',
        createdAt: new Date().toISOString()
      });
      saveAppointments(appointments);
      closeModal();
      renderPatientDashboard();
    });
  }

  function handlePatientLogout() {
    localStorage.removeItem(storageKeys.patientSession);
    window.location.href = 'index.html';
  }

  async function renderDoctorDashboard() {
    const doctorSession = getLoggedInDoctor();
    if (!doctorSession) return;
    const nameEl = document.getElementById('doctorNameHeadline');
    const statsEl = document.getElementById('doctorStats');
    const container = document.getElementById('doctorAppointments');
    if (!nameEl || !statsEl || !container) return;
    
    // Get full doctor data
    const doctors = await getDoctors();
    const doctor = doctors.find((d) => d.id === doctorSession.id);
    if (!doctor) return;
    
    nameEl.textContent = doctor.name;
    const appointments = await getAppointments();
    const doctorAppointments = appointments.filter((apt) => apt.doctorId === doctorSession.id);
    statsEl.textContent = `Appointments managed: ${doctorAppointments.length}`;
    
    // Update profile section
    const profileNameEl = document.getElementById('doctorProfileName');
    const profileSpecialtyEl = document.getElementById('doctorProfileSpecialty');
    const profileCityEl = document.getElementById('doctorProfileCity');
    const profileEmailEl = document.getElementById('doctorProfileEmail');
    const profileExperienceEl = document.getElementById('doctorProfileExperience');
    const profileEducationEl = document.getElementById('doctorProfileEducation');
    const profileFeeEl = document.getElementById('doctorProfileFee');
    const profileHoursEl = document.getElementById('doctorProfileHours');
    const profileRatingEl = document.getElementById('doctorProfileRating');
    const profileAboutEl = document.getElementById('doctorProfileAbout');
    const initialsEl = document.getElementById('doctorInitials');
    
    if (profileNameEl) profileNameEl.textContent = doctor.name;
    if (profileSpecialtyEl) profileSpecialtyEl.textContent = doctor.specialty;
    if (profileCityEl) profileCityEl.textContent = doctor.city;
    if (profileEmailEl) profileEmailEl.textContent = doctor.email;
    if (profileExperienceEl) profileExperienceEl.textContent = doctor.experience;
    if (profileEducationEl) profileEducationEl.textContent = doctor.education;
    if (profileFeeEl) profileFeeEl.textContent = `PKR ${doctor.fee}`;
    if (profileHoursEl) profileHoursEl.textContent = doctor.hours;
    if (profileRatingEl) profileRatingEl.textContent = `★ ${doctor.rating.toFixed(1)}`;
    if (profileAboutEl) profileAboutEl.textContent = doctor.about;
    if (initialsEl) {
      const initials = doctor.name
        .replace(/dr\.?/i, '')
        .trim()
        .split(' ')
        .map((part) => part[0])
        .filter(Boolean)
        .slice(0, 2)
        .join('')
        .toUpperCase();
      initialsEl.textContent = initials || 'D';
    }
    
    container.innerHTML = doctorAppointments.length ? doctorAppointments.map((apt) => `
      <div class="timeline-item">
        <p><strong>${apt.firstName} ${apt.lastName}</strong> • ${apt.date}</p>
        <p>${apt.details}</p>
        <select data-apt="${apt.id}">
          ${['Pending', 'Confirmed', 'Completed'].map((status) => `<option value="${status}" ${apt.status === status ? 'selected' : ''}>${status}</option>`).join('')}
        </select>
      </div>
    `).join('') : '<p>No appointments yet.</p>';

    container.querySelectorAll('select').forEach((select) => {
      select.addEventListener('change', () => {
        updateAppointmentStatus(select.dataset.apt, select.value);
      });
    });

    document.getElementById('doctorLogout')?.addEventListener('click', handleDoctorLogout);
    document.getElementById('doctorLogoutMobile')?.addEventListener('click', handleDoctorLogout);
  }

  async function updateAppointmentStatus(appointmentId, status) {
    if (USE_BACKEND) {
      const result = await apiRequest(`/appointments/${appointmentId}`, {
        method: 'PUT',
        body: JSON.stringify({ status })
      });
      if (result && !result.error) {
        renderDoctorDashboard();
        const patientSession = getLoggedInPatient();
        if (patientSession) {
          renderPatientDashboard();
        }
        return;
      }
    }
    
    const appointments = await getAppointments();
    const updatedAppointments = appointments.map((apt) =>
      apt.id === appointmentId ? { ...apt, status } : apt
    );
    saveAppointments(updatedAppointments);
    renderDoctorDashboard();
    const patientSession = getLoggedInPatient();
    if (patientSession) {
      renderPatientDashboard();
    }
  }

  function handleDoctorLogout() {
    localStorage.removeItem(storageKeys.doctorSession);
    window.location.href = 'index.html';
  }

  function bindNewsletter() {
    document.querySelectorAll('.newsletter-form').forEach((form) => {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        alert('Subscribed! We will keep you informed.');
        form.reset();
      });
    });
  }

  function bindContactForm() {
    const contactForm = document.getElementById('contactForm');
    contactForm?.addEventListener('submit', (e) => {
      e.preventDefault();
      alert('Message received. Our care team will reach out soon.');
      contactForm.reset();
    });
  }

  function initChatbot() {
    if (document.querySelector('.chatbot-toggle')) return;
    const button = document.createElement('button');
    button.className = 'chatbot-toggle';
    button.innerHTML = '💬';
    button.setAttribute('aria-label', 'Chat with PakHealth assistant');
    document.body.appendChild(button);

    const panel = document.createElement('div');
    panel.className = 'chatbot-panel';
    panel.style.display = 'none';
    panel.innerHTML = `
      <header>PakHealth Assistant</header>
      <div class="chat-suggestions">
        ${chatbotPrompts.map((prompt, index) => `<button type="button" data-prompt-index="${index}">${prompt.label}</button>`).join('')}
      </div>
      <div class="chat-window" id="chatWindow">
        <div class="chat-message bot">Assalam-u-Alaikum! I can suggest doctors, explain fees, track appointments, or connect you to support.</div>
      </div>
      <div class="chat-input">
        <input type="text" id="chatInput" placeholder="Ask a question..." />
        <button id="chatSend">Send</button>
      </div>
    `;
    document.body.appendChild(panel);

    button.addEventListener('click', () => {
      panel.style.display = panel.style.display === 'none' ? 'flex' : 'none';
    });

    panel.querySelector('.chat-suggestions')?.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-prompt-index]');
      if (!btn) return;
      const prompt = chatbotPrompts[Number(btn.dataset.promptIndex)];
      if (!prompt) return;
      const input = document.getElementById('chatInput');
      input.value = prompt.message;
      send();
    });

    const send = () => {
      const input = document.getElementById('chatInput');
      const text = input.value.trim();
      if (!text) return;
      appendChatMessage(text, 'user');
      chatHistory.push({ role: 'user', text });
      input.value = '';
      queueBotResponse(text);
    };

    document.getElementById('chatSend').addEventListener('click', send);
    document.getElementById('chatInput').addEventListener('keydown', (e) => {
      if (e.key === 'Enter') send();
    });
  }

  function queueBotResponse(text) {
    setTimeout(() => {
      appendTyping();
      setTimeout(() => {
        removeTyping();
      getChatResponse(text).then((response) => {
        chatHistory.push({ role: 'bot', text: response });
        appendChatMessage(response, 'bot', true);
      });
      }, 900);
    }, 150);
  }

  function appendChatMessage(text, role, asHtml = false) {
    const windowEl = document.getElementById('chatWindow');
    if (!windowEl) return;
    const msg = document.createElement('div');
    msg.className = `chat-message ${role}`;
    if (asHtml) {
      msg.innerHTML = text;
    } else {
      msg.textContent = text;
    }
    windowEl.appendChild(msg);
    windowEl.scrollTop = windowEl.scrollHeight;
  }

  function appendTyping() {
    const windowEl = document.getElementById('chatWindow');
    if (!windowEl || document.querySelector('.typing-indicator')) return;
    const typing = document.createElement('div');
    typing.className = 'chat-message bot typing-indicator';
    typing.innerHTML = '<span></span><span></span><span></span>';
    typing.dataset.typing = 'true';
    windowEl.appendChild(typing);
    windowEl.scrollTop = windowEl.scrollHeight;
  }

  function removeTyping() {
    document.querySelectorAll('[data-typing]').forEach((el) => el.remove());
  }

  async function getChatResponse(message) {
    const text = message.toLowerCase();
    const greetingRegex = /(assalam|asalam|salam|hello|hi|hey)/;
    if (greetingRegex.test(text)) {
      return `<p>Wa Alaikum Assalam! I can suggest doctors, explain fees, share clinic hours, or walk you through the dashboards.</p><p>Try asking for a specialty and city, like “cardiologist in Lahore”.</p>`;
    }

    const specialty = detectSpecialty(text);
    const city = detectCity(text);
    if (specialty || city) {
      const doctors = await getDoctors();
      const matches = doctors.filter((doc) => {
        const specialtyMatch = specialty ? doc.specialty.toLowerCase().includes(specialty) : true;
        const cityMatch = city ? doc.city.toLowerCase() === city : true;
        return specialtyMatch && cityMatch;
      });

      if (matches.length) {
        lastSuggestedDoctors = matches.slice(0, 3).map((doc) => doc.id);
        const list = matches.slice(0, 3).map((doc) => `
          <p><strong>${doc.name}</strong><br>${doc.specialty} • ${doc.city}<br><small>Fee PKR ${doc.fee} • ${doc.hours}</small></p>
        `).join('');
        return `<p>I found these specialists${city ? ` in ${capitalize(city)}` : ''}:</p>${list}<p>Open a profile to book or type “book with ${matches[0].name.split(' ')[1]}” for quick steps.</p>`;
      }

      const specialtyText = specialty ? `a ${specialty}` : 'a doctor';
      const cityText = city ? ` in ${capitalize(city)}` : '';
      return `<p>I couldn't find ${specialtyText}${cityText}. Try another city or specialty and I'll suggest someone else.</p>`;
    }

    const doctor = await findDoctorByName(text);
    if (doctor) {
      lastSuggestedDoctors = [doctor.id];
      return `<p>${doctor.name} (${doctor.specialty}, ${doctor.city}) charges PKR ${doctor.fee} and is available ${doctor.hours}.</p><p>Login as a patient, open their profile, and tap "Book Appointment" to confirm a slot.</p>`;
    }

    if (/book/.test(text) && lastSuggestedDoctors.length) {
      const doctors = await getDoctors();
      const doc = doctors.find((d) => d.id === lastSuggestedDoctors[0]);
      if (doc) {
        return `<p>To book with ${doc.name}, open their profile from the home page or your search results, click "Book Appointment", fill the form, and confirm. Already logged in? Use the "Quick Book" button inside your patient dashboard.</p>`;
      }
    }

    if (/status|track|update/.test(text)) {
      return `<p>You can track appointment status inside the patient dashboard timeline. Each booking shows Pending, Confirmed, or Completed. Need an update? Tap the appointment to view notes.</p>`;
    }

    if (/fee|cost|price/.test(text)) {
      return `<p>Dermatology visits start around PKR 2,500, cardiology around PKR 3,200, and pediatrics around PKR 2,200. The exact fee is listed on every doctor card before you book.</p>`;
    }

    if (/contact|support|phone|email/.test(text)) {
      return `<p>You can reach our care desk at <strong>care@pakhealthconnect.pk</strong> or +92 21 3890 1111 (9 AM – 9 PM PKT). Let me know if you'd like me to alert the team for a follow-up.</p>`;
    }

    if (/human|agent/.test(text)) {
      return `<p>No problem. Share your registered email or phone and I'll pass it to a human care agent. They'll reply within a few minutes during support hours.</p>`;
    }

    if (/logout|sign out/.test(text)) {
      return `<p>Patient dashboard → top right “Logout”. Doctors can sign out from the same spot on their dashboard.</p>`;
    }

    return `<p>I can help with doctor recommendations, bookings, dashboard guidance, or support contacts. Try “find neurologist in Islamabad” or “how do I check appointment status?”.</p>`;
  }

  function doctorStickerTemplate(doc, size = 'md') {
    const initials = doc.name
      .replace(/dr\.?/i, '')
      .trim()
      .split(' ')
      .map((part) => part[0])
      .filter(Boolean)
      .slice(0, 2)
      .join('')
      .toUpperCase();
    const badge = (doc.specialty || 'Care').split(' ')[0];
    const sizeClass = size === 'lg' ? 'doctor-sticker--lg' : '';
    return `
      <div class="doctor-sticker ${sizeClass}" aria-hidden="true">
        <span class="sticker-icon">🩺</span>
        <span class="sticker-badge">${badge}</span>
        <span class="sticker-initials">${initials}</span>
      </div>
    `;
  }

  function renderWithReveal(container, templates) {
    container.classList.remove('is-loading');
    container.innerHTML = '';
    const fragment = document.createDocumentFragment();
    templates.forEach((template, index) => {
      const wrapper = document.createElement('div');
      wrapper.innerHTML = template.trim();
      const element = wrapper.firstElementChild;
      if (!element) return;
      element.classList.add('reveal-card');
      element.style.setProperty('--reveal-delay', `${index * 90}ms`);
      fragment.appendChild(element);
    });
    container.appendChild(fragment);
  }

  function renderLoadingCards(container, count = 3) {
    container.classList.add('is-loading');
    container.innerHTML = Array.from({ length: count }, () => '<div class="loading-card"></div>').join('');
  }

  function detectSpecialty(text) {
    return Object.entries(specialtyKeywords).find(([, keywords]) =>
      keywords.some((keyword) => text.includes(keyword))
    )?.[0] || null;
  }

  function detectCity(text) {
    return cityKeywords.find((city) => text.includes(city)) || null;
  }

  async function findDoctorByName(text) {
    const normalized = text.replace(/\./g, '').toLowerCase();
    const doctors = await getDoctors();
    return doctors.find((doc) => {
      const fullName = doc.name.replace(/\./g, '').toLowerCase();
      const lastName = doc.name.split(' ').slice(-1)[0].replace(/\./g, '').toLowerCase();
      return normalized.includes(fullName) || normalized.includes(lastName);
    }) || null;
  }

  function capitalize(value) {
    if (!value) return '';
    return value.charAt(0).toUpperCase() + value.slice(1);
  }

  function setupPageLoader() {
    const loader = document.getElementById('pageLoader');
    if (!loader) return;
    document.body.classList.add('is-loading');
    window.addEventListener('load', () => {
      document.body.classList.remove('is-loading');
      loader.classList.add('page-loader--hide');
      setTimeout(() => loader.remove(), 600);
    });
  }

  function initScrollAnimations() {
    const targets = document.querySelectorAll('[data-animate]');
    if (!targets.length) return;
    targets.forEach((target) => target.classList.add('animatable'));
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.2 });
    targets.forEach((target) => observer.observe(target));
  }

  document.addEventListener('DOMContentLoaded', init);
})();

