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
    message: "Ne correspondent pas"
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

function validateField(input, rules, compareValue = null) {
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

  if (rules.validate && !rules.validate(value, compareValue)) {
    isValid = false;
  }

  updateFieldStatus(input, errorElement, iconElement, isValid, rules.message);
  return isValid;
}

function updateFieldStatus(input, errorElement, iconElement, isValid, message) {
  if (isValid) {
    input.classList.remove("border-red-500");
    input.classList.add("border-green-500");
    errorElement?.classList.add("hidden");
    if (iconElement) {
      iconElement.innerHTML = '<i class="fas fa-check text-green-500"></i>';
    }
  } else {
    input.classList.remove("border-green-500");
    input.classList.add("border-red-500");
    errorElement?.classList.remove("hidden");
    if (errorElement) errorElement.textContent = message;
    if (iconElement) {
      iconElement.innerHTML = '<i class="fas fa-times text-red-500"></i>';
    }
  }
}

function resetField(input, errorElement, iconElement) {
  input.classList.remove("border-green-500", "border-red-500");
  errorElement?.classList.add("hidden");
  if (iconElement) iconElement.innerHTML = '';
}


if (typeof exports !== 'undefined') {
  exports.validationRules = validationRules;
  exports.validateField = validateField;
  exports.resetField = resetField;
}

export { 
  validateField, 
  updateFieldStatus, 
  resetField, 
  validationRules 
};