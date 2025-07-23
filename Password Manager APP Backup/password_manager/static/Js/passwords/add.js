import { validateField, updateFieldStatus, resetField } from '../shared/form-validation.js';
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

  const websiteInput = document.getElementById('website');
  const loginInput = document.getElementById('login');

  websiteInput?.addEventListener('input', () => {
    validateField(websiteInput, {
      pattern: /\.\w{2,}$/,
      message: "Doit contenir un domaine (ex: .com)"
    });
  });

  loginInput?.addEventListener('input', () => {
    validateField(loginInput, {
      minLength: 4,
      message: "Minimum 4 caractères"
    });
  });

  passwordInput?.addEventListener('input', () => {
    validateField(passwordInput, { 
      minLength: 8,
      message: "Minimum 8 caractères"
    });
  });

  const form = document.querySelector('form');
  form?.addEventListener('submit', (e) => {
    const isWebsiteValid = validateField(websiteInput, {
      pattern: /\.\w{2,}$/,
      message: "Doit contenir un domaine (ex: .com)"
    });
    
    const isLoginValid = validateField(loginInput, {
      minLength: 4,
      message: "Minimum 4 caractères"
    });

    const isPasswordValid = validateField(passwordInput, { 
      minLength: 8,
      message: "Minimum 8 caractères"
    });

    if (!isWebsiteValid || !isLoginValid || !isPasswordValid) {
      e.preventDefault();
      showToast('Veuillez corriger les erreurs', 'error');
    }
  });
});