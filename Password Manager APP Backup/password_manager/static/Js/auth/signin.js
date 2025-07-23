import { validateField } from '../shared/form-validation.js';
document.addEventListener('DOMContentLoaded', () => {
  const toggleBtn = document.getElementById('togglePasswordBtn');
  const passwordInput = document.getElementById('password');
  const eyeIcon = document.getElementById('passwordEye');

  if (toggleBtn && passwordInput && eyeIcon) {
    toggleBtn.addEventListener('click', (e) => {
      e.preventDefault();
      if (passwordInput.type === "password") {
        passwordInput.type = "text";
        eyeIcon.classList.replace('fa-eye', 'fa-eye-slash');
      } else {
        passwordInput.type = "password";
        eyeIcon.classList.replace('fa-eye-slash', 'fa-eye');
      }
    });
  }

  const emailInput = document.getElementById('email');
  emailInput?.addEventListener('input', () => {
    validateField(emailInput, {
      pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
      message: "Email invalide"
    });
  });

  passwordInput?.addEventListener('input', () => {
    validateField(passwordInput, { 
      minLength: 6,
      message: "Minimum 6 caractères"
    });
  });

  const form = document.getElementById('loginForm');
  form?.addEventListener('submit', (e) => {
    const isEmailValid = validateField(emailInput, {
      pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
      message: "Email invalide"
    });
    
    const isPasswordValid = validateField(passwordInput, { 
      minLength: 6,
      message: "Minimum 6 caractères"
    });

    if (!isEmailValid || !isPasswordValid) {
      e.preventDefault();
      showToast('Veuillez corriger les erreurs', 'error');
    }
  });
});