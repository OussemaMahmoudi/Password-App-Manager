export { showToast, showLoading, hideLoading, validationRules };
function togglePasswordVisibility(fieldId) {
  const field = document.getElementById(fieldId);
  const eyeIcon = document.getElementById(`${fieldId}Eye`);
  
  if (field.type === "password") {
    field.type = "text";
    eyeIcon.innerHTML = '<path fill-rule="evenodd" d="M3.707 2.293a1 1 0 00-1.414 1.414l14 14a1 1 0 001.414-1.414l-1.473-1.473A10.014 10.014 0 0019.542 10C18.268 5.943 14.478 3 10 3a9.958 9.958 0 00-4.512 1.074l-1.78-1.781zm4.261 4.26l1.514 1.515a2.003 2.003 0 012.45 2.45l1.514 1.514a4 4 0 00-5.478-5.478z" clip-rule="evenodd"/><path d="M12.454 16.697L9.75 13.992a4 4 0 01-3.742-3.741L2.335 6.578A9.98 9.98 0 00.458 10c1.274 4.057 5.065 7 9.542 7 .847 0 1.669-.105 2.454-.303z"/>';
  } else {
    field.type = "password";
    eyeIcon.innerHTML = '<path d="M10 12a2 2 0 100-4 2 2 0 000 4z"/><path fill-rule="evenodd" d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.064 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z" clip-rule="evenodd"/>';
  }
}

function showToast(message, type = 'success') {
  const toast = document.createElement('div');
  toast.className = `fixed bottom-4 right-4 px-4 py-2 rounded-lg shadow-lg text-white ${
    type === 'success' ? 'bg-green-500' : 'bg-red-500'
  }`;
  toast.textContent = message;
  document.body.appendChild(toast);

  setTimeout(() => {
    toast.remove();
  }, 3000);
}


const validationRules = {
  email: {
    pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    message: "Email invalide"
  },
  password: {
    minLength: 6,
    message: "Minimum 6 caractères"
  },
  confirmPassword: {
    validate: (value, password) => value === password,
    message: "Les mots de passe ne correspondent pas"
  },
  username: {
    minLength: 3,
    message: "Minimum 3 caractères"
  },
  website: {
    pattern: /\..{2,}$/,
    message: "Doit contenir un domaine (ex: .com)"
  },
  login: {
    minLength: 4,
    message: "Minimum 4 caractères"
  }
};

function validateField(input, rules) {
  const value = input.value.trim();
  const errorElement = document.getElementById(`${input.id}Error`);
  const iconElement = document.getElementById(`${input.id}Icon`);

  if (value.length === 0) {
    resetField(input, errorElement, iconElement);
    return false;
  }

  let isValid = true;
  
  if (rules.minLength && value.length < rules.minLength) {
    isValid = false;
  }
  
  if (rules.pattern && !rules.pattern.test(value)) {
    isValid = false;
  }

  if (isValid) {
    input.classList.remove("border-red-500", "border-gray-300");
    input.classList.add("border-green-500");
    errorElement?.classList.add("hidden");
    if (iconElement) {
      iconElement.innerHTML = '<i class="fas fa-check text-green-500"></i>';
    }
  } else {
    input.classList.remove("border-green-500", "border-gray-300");
    input.classList.add("border-red-500");
    errorElement?.classList.remove("hidden");
    if (iconElement) {
      iconElement.innerHTML = '<i class="fas fa-times text-red-500"></i>';
    }
  }

  return isValid;
}

function resetField(input, errorElement, iconElement) {
  input.classList.remove("border-green-500", "border-red-500");
  input.classList.add("border-gray-300");
  errorElement?.classList.add("hidden");
  if (iconElement) iconElement.innerHTML = '';
}

