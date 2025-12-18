// Utility functions for the application

/**
 * Format error messages consistently
 */
export const formatError = (message: string, statusCode: number = 500) => {
  return {
    status: 'error',
    message,
    statusCode
  };
};

/**
 * Format success responses consistently
 */
export const formatSuccess = (data: any, message: string = 'Success') => {
  return {
    status: 'success',
    message,
    data
  };
};

/**
 * Validate email format
 */
export const isValidEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

/**
 * Validate password strength (min 8 chars, 1 uppercase, 1 lowercase, 1 number)
 */
export const isValidPassword = (password: string): boolean => {
  const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;
  return passwordRegex.test(password);
};
