/**
 * Client-side validation helpers for forms and document uploads.
 */

export const ALLOWED_FILE_EXTENSIONS = ['.pdf', '.jpg', '.jpeg', '.png'];
export const ALLOWED_MIME_TYPES = ['application/pdf', 'image/jpeg', 'image/png'];
export const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

export function validateEmail(email) {
  if (!email) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email).trim());
}

export function validatePhone(phone) {
  if (!phone) return false;
  const cleaned = String(phone).replace(/[\s\-()]/g, '');
  return /^(\+?\d{7,15})$/.test(cleaned);
}

export function validateFile(file) {
  if (!file) return { valid: false, error: 'No file selected.' };

  const nameLower = (file.name || '').toLowerCase();
  const hasValidExt = ALLOWED_FILE_EXTENSIONS.some((ext) => nameLower.endsWith(ext));
  const hasValidMime = !file.type || ALLOWED_MIME_TYPES.includes(file.type);

  if (!hasValidExt || !hasValidMime) {
    return {
      valid: false,
      error: `Invalid file type for "${file.name}". Allowed formats: PDF, JPG, JPEG, PNG.`,
    };
  }

  if (file.size > MAX_FILE_SIZE_BYTES) {
    return {
      valid: false,
      error: `"${file.name}" exceeds the 10 MB maximum file size limit.`,
    };
  }

  return { valid: true, error: null };
}

export function validateApplicationForm(formData, filesByType) {
  const errors = {};

  if (!formData.applicant_name?.trim()) errors.applicant_name = 'Full name is required.';
  if (!validatePhone(formData.contact_number)) {
    errors.contact_number = 'Enter a valid contact number (at least 7 digits).';
  }
  if (!validateEmail(formData.email)) {
    errors.email = 'Enter a valid email address.';
  }
  if (!formData.address?.trim()) errors.address = 'Complete address is required.';

  if (!formData.property_location?.trim()) {
    errors.property_location = 'Property location is required.';
  }
  if (!formData.barangay?.trim()) errors.barangay = 'Barangay is required.';
  if (!formData.lot_number?.trim()) errors.lot_number = 'Lot number is required.';
  if (!formData.property_area || Number(formData.property_area) <= 0) {
    errors.property_area = 'Enter a valid property area in square meters.';
  }
  if (!formData.property_ownership?.trim()) {
    errors.property_ownership = 'Property ownership information is required.';
  }

  if (!formData.project_name?.trim()) errors.project_name = 'Project name is required.';
  if (!formData.project_type?.trim()) errors.project_type = 'Project type is required.';
  if (!formData.project_category?.trim()) errors.project_category = 'Project category is required.';
  if (formData.building_area === '' || Number(formData.building_area) < 0) {
    errors.building_area = 'Enter a valid building area (use 0 if not applicable).';
  }
  if (formData.project_cost === '' || Number(formData.project_cost) < 0) {
    errors.project_cost = 'Estimated cost is computed from building area (area × ₱15,000).';
  }
  if (!formData.project_description?.trim()) {
    errors.project_description = 'Brief project description is required.';
  }

  // Validate any attached files
  const requiredDocs = [
    'application_form',
    'proof_of_ownership',
    'barangay_clearance',
    'real_estate_tax_receipt',
    'bill_of_materials',
    'architectural_plans',
  ];

  for (const key of requiredDocs) {
    const file = filesByType?.[key];
    if (!file) {
      errors[`doc_${key}`] = 'This supporting document is required.';
    } else {
      const check = validateFile(file);
      if (!check.valid) errors[`doc_${key}`] = check.error;
    }
  }

  if (filesByType?.other_supporting_documents) {
    const check = validateFile(filesByType.other_supporting_documents);
    if (!check.valid) errors.doc_other_supporting_documents = check.error;
  }

  return errors;
}
