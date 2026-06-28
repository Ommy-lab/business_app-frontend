console.log("SCRIPT IS LOADED");
 
document.addEventListener("DOMContentLoaded", function () {
 
  const wrapper      = document.getElementById('authWrapper');
  const loginPanel   = document.getElementById('loginPanel');
  const regPanel     = document.getElementById('registerPanel');
  const overlayTitle = document.getElementById('overlayTitle');
  const overlayText  = document.getElementById('overlayText');
  const overlayBtn   = document.getElementById('overlayBtn');
  const loginBtn     = document.getElementById('loginBtn');
  const registerBtn  = document.getElementById('registerBtn');
  const forgotLink   = document.getElementById('forgotLink');
 
  let isRegister = false;
 
  // ── Toggle panels ──────────────────────────────────────
  function toggleMode() {
    isRegister = !isRegister;
    if (isRegister) {
      wrapper.classList.add('register-mode');
      loginPanel.classList.remove('active');
      regPanel.classList.add('active');
      overlayTitle.textContent = 'Welcome Back!';
      overlayText.textContent  = 'Enter your personal details to use all of site features';
      overlayBtn.textContent   = 'SIGN IN';
    } else {
      wrapper.classList.remove('register-mode');
      regPanel.classList.remove('active');
      loginPanel.classList.add('active');
      overlayTitle.textContent = 'Hello, Friend!';
      overlayText.textContent  = 'Register with your personal details to use all of site features';
      overlayBtn.textContent   = 'SIGN UP';
    }
  }
 
  overlayBtn.addEventListener('click', toggleMode);
  forgotLink.addEventListener('click', function () {
    window.location.href = 'forgot-password.html';
  });
 
  // ── LOGIN ──────────────────────────────────────────────
  loginBtn.addEventListener('click', function () {
    const username = document.getElementById('identifier').value.trim();
    const password = document.getElementById('loginPassword').value.trim();
 
    if (!username || !password) {
      alert('Please fill in all fields.');
      return;
    }
 
    console.log("Logging in:", { username });
 
    fetch("http://localhost:3000/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password })
    })
      .then(res => {
        if (!res.ok) throw new Error("Invalid credentials");
        return res.json();
      })
      .then(data => {
        console.log("LOGIN RESPONSE:", data);
        alert(`Welcome back, ${username}!`);
        // TODO: store token and redirect
        // localStorage.setItem('token', data.token);
        // window.location.href = 'dashboard.html';
      })
      .catch(err => {
        console.error("LOGIN ERROR:", err);
        alert("Login failed. Please check your username and password.");
      });
  });
 
  // ── REGISTER ──────────────────────────────────────────
  registerBtn.addEventListener('click', function () {
    const fields = ['firstName', 'lastName', 'username', 'email', 'phoneNumber', 'regPassword'];
    const labels = ['First Name', 'Last Name', 'Username', 'Email', 'Phone Number', 'Password'];
 
    for (let i = 0; i < fields.length; i++) {
      if (!document.getElementById(fields[i]).value.trim()) {
        alert(`Please enter your ${labels[i]}.`);
        return;
      }
    }
    if (!document.getElementById('country').value) {
      alert('Please select your country.');
      return;
    }
 
    const user = {
      firstName: document.getElementById('firstName').value.trim(),
      lastName:  document.getElementById('lastName').value.trim(),
      username:  document.getElementById('username').value.trim(),
      email:     document.getElementById('email').value.trim(),
      phone:     document.getElementById('countryCode').value + document.getElementById('phoneNumber').value.trim(),
      country:   document.getElementById('country').value,
      password:  document.getElementById('regPassword').value,
    };
 
    console.log("Registering user:", user);
 
    fetch("http://localhost:3000/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(user)
    })
      .then(res => res.text())
      .then(data => {
        console.log("SERVER RESPONSE:", data);
        alert("User registered successfully!");
        ['firstName','lastName','username','email','phoneNumber','regPassword'].forEach(id => {
          document.getElementById(id).value = '';
        });
        document.getElementById('country').value = '';
        // Switch back to login
        if (isRegister) toggleMode();
      })
      .catch(err => {
        console.error("REGISTER ERROR:", err);
        alert("Registration failed. Please check your connection and try again.");
      });
  });
 
});
 
