export function validateNewPassword(password: string, confirmation: string): string | null {
  if (password.length < 8) return "Choose a password with at least 8 characters.";
  if (password !== confirmation) return "Passwords don't match.";
  return null;
}