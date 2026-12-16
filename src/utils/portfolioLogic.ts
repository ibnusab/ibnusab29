export interface TiltTransform {
  rotateX: number;
  rotateY: number;
}

export interface ContactFormInput {
  name: string;
  email: string;
  subject: string;
  message: string;
}

export interface ContactValidationResult {
  valid: boolean;
  errors: Partial<Record<keyof ContactFormInput, string>>;
}

export function computeCardTilt(
  clientX: number,
  clientY: number,
  rect: { left: number; top: number; width: number; height: number },
  maxTiltDeg = 8,
): TiltTransform {
  if (rect.width <= 0 || rect.height <= 0) {
    return { rotateX: 0, rotateY: 0 };
  }
  const normalizedX = Math.max(-1, Math.min(1, ((clientX - rect.left) / rect.width) * 2 - 1));
  const normalizedY = Math.max(-1, Math.min(1, ((clientY - rect.top) / rect.height) * 2 - 1));

  return {
    rotateX: Number((-normalizedY * maxTiltDeg).toFixed(2)) || 0,
    rotateY: Number((normalizedX * maxTiltDeg).toFixed(2)) || 0,
  };
}

export function validateContactForm(input: ContactFormInput): ContactValidationResult {
  const errors: Partial<Record<keyof ContactFormInput, string>> = {};
  const trimmedName = input.name.trim();
  const trimmedEmail = input.email.trim();
  const trimmedSubject = input.subject.trim();
  const trimmedMessage = input.message.trim();

  if (trimmedName.length < 2) {
    errors.name = 'Please enter your name (at least 2 characters).';
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
    errors.email = 'Please enter a valid email address.';
  }
  if (trimmedSubject.length < 3) {
    errors.subject = 'Please provide a brief subject.';
  }
  if (trimmedMessage.length < 10) {
    errors.message = 'Please write a message of at least 10 characters.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function computeScrollProgress(scrollY: number, docHeight: number, viewportHeight: number): number {
  const scrollable = docHeight - viewportHeight;
  if (scrollable <= 0) return 0;
  return Math.max(0, Math.min(1, scrollY / scrollable));
}
