import { validateField, updateFieldStatus, resetField } from '../shared/form-validation.js';
document.addEventListener('DOMContentLoaded', () => {
  const toggleBtn = document.getElementById('togglePasswordBtn');
  const passwordInput = document.getElementById('password');
  const confirmInput = document.getElementById('confirm_password');
  const eyeIcon = document.getElementById('passwordEye');

  if (toggleBtn && passwordInput && confirmInput && eyeIcon) {
    toggleBtn.addEventListener('click', (e) => {
      e.preventDefault();
      
      const isPassword = passwordInput.type === "password";
      passwordInput.type = isPassword ? "text" : "password";
      confirmInput.type = isPassword ? "text" : "password";
      
      if (isPassword) {
        eyeIcon.classList.replace('fa-eye', 'fa-eye-slash');
      } else {
        eyeIcon.classList.replace('fa-eye-slash', 'fa-eye');
      }
    });
  }

  const usernameInput = document.getElementById('username');
  const emailInput = document.getElementById('email');
  
  usernameInput?.addEventListener('input', () => {
    validateField(usernameInput, {
      minLength: 3,
      message: "Minimum 3 caractères"
    });
  });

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
    validateConfirmPassword();
  });

  confirmInput?.addEventListener('input', validateConfirmPassword);

  function validateConfirmPassword() {
    const passwordValue = passwordInput.value;
    const confirmValue = confirmInput.value;
    const errorElement = document.getElementById('confirmError');
    const iconElement = document.getElementById('confirmIcon');

    if (confirmValue.length === 0) {
      resetField(confirmInput, errorElement, iconElement);
      return false;
    }

    const isValid = passwordValue === confirmValue;

    updateFieldStatus(
      confirmInput, 
      errorElement, 
      iconElement, 
      isValid, 
      "Ne correspondent pas"
    );
    return isValid;
  }

  const form = document.getElementById('registerForm');
  form?.addEventListener('submit', (e) => {
    const isUsernameValid = validateField(usernameInput, {
      minLength: 3,
      message: "Minimum 3 caractères"
    });
    const isEmailValid = validateField(emailInput, {
      pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
      message: "Email invalide"
    });
    const isPasswordValid = validateField(passwordInput, {
      minLength: 6,
      message: "Minimum 6 caractères"
    });
    const isConfirmValid = validateConfirmPassword();

    if (!isUsernameValid || !isEmailValid || !isPasswordValid || !isConfirmValid) {
      e.preventDefault();
      showToast('Veuillez corriger les erreurs', 'error');
    }
  });
});