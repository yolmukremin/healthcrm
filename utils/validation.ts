export interface ValidationResult {
  isValid: boolean;
  errors: string[];
}

export const validateEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

export const validatePhone = (phone: string): boolean => {
  const phoneRegex = /^[\+]?[(]?[0-9]{1,4}[)]?[-\s\.]?[(]?[0-9]{1,4}[)]?[-\s\.]?[0-9]{1,9}$/;
  return phoneRegex.test(phone.replace(/\s/g, ''));
};

export const validateRequired = (value: any): boolean => {
  if (typeof value === 'string') {
    return value.trim().length > 0;
  }
  return value !== null && value !== undefined;
};

export const validateMinLength = (value: string, min: number): boolean => {
  return value.trim().length >= min;
};

export const validateMaxLength = (value: string, max: number): boolean => {
  return value.trim().length <= max;
};

export const validateNumber = (value: any): boolean => {
  return !isNaN(Number(value)) && isFinite(Number(value));
};

export const validatePositiveNumber = (value: any): boolean => {
  return validateNumber(value) && Number(value) > 0;
};

export const validateUrl = (url: string): boolean => {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
};

export const validateUser = (userData: {
  name?: string;
  email?: string;
  password?: string;
  role?: string;
}): ValidationResult => {
  const errors: string[] = [];

  if (!validateRequired(userData.name)) {
    errors.push('Name is required');
  }

  if (!validateRequired(userData.email)) {
    errors.push('Email is required');
  } else if (!validateEmail(userData.email)) {
    errors.push('Invalid email format');
  }

  if (userData.password && !validateMinLength(userData.password, 6)) {
    errors.push('Password must be at least 6 characters');
  }

  if (!validateRequired(userData.role)) {
    errors.push('Role is required');
  }

  return {
    isValid: errors.length === 0,
    errors
  };
};

export const validateLead = (leadData: {
  patientName?: string;
  email?: string;
  phone?: string;
  treatmentInterest?: string;
}): ValidationResult => {
  const errors: string[] = [];

  if (!validateRequired(leadData.patientName)) {
    errors.push('Patient name is required');
  }

  if (!validateRequired(leadData.email)) {
    errors.push('Email is required');
  } else if (!validateEmail(leadData.email)) {
    errors.push('Invalid email format');
  }

  if (leadData.phone && !validatePhone(leadData.phone)) {
    errors.push('Invalid phone number format');
  }

  if (!validateRequired(leadData.treatmentInterest)) {
    errors.push('Treatment interest is required');
  }

  return {
    isValid: errors.length === 0,
    errors
  };
};

export const validateExpense = (expenseData: {
  amount?: number;
  description?: string;
  category?: string;
  date?: string;
}): ValidationResult => {
  const errors: string[] = [];

  if (!validateRequired(expenseData.amount)) {
    errors.push('Amount is required');
  } else if (!validatePositiveNumber(expenseData.amount)) {
    errors.push('Amount must be a positive number');
  }

  if (!validateRequired(expenseData.description)) {
    errors.push('Description is required');
  }

  if (!validateRequired(expenseData.category)) {
    errors.push('Category is required');
  }

  if (!validateRequired(expenseData.date)) {
    errors.push('Date is required');
  }

  return {
    isValid: errors.length === 0,
    errors
  };
};

