import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { generateReferenceNumber } from '../utils/referenceGenerator';

const STORAGE_BUCKET = 'application-documents';

/**
 * Uploads selected applicant documents to Supabase private Storage
 * and invokes the secure submit_zoning_application RPC.
 */
export async function submitApplication(formData, filesByType, onProgress) {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error(
      'Online submission requires a configured Supabase backend (.env with VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY).'
    );
  }

  const referenceNumber = generateReferenceNumber();
  const uploadedDocs = [];
  const fileEntries = Object.entries(filesByType || {}).filter(([, file]) => Boolean(file));
  const totalFiles = fileEntries.length;

  for (let idx = 0; idx < totalFiles; idx += 1) {
    const [docType, file] = fileEntries[idx];
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
    const filePath = `${referenceNumber}/${docType}_${Date.now()}_${safeName}`;

    onProgress?.({
      stage: 'uploading',
      current: idx + 1,
      total: totalFiles,
      filename: file.name,
    });

    const { error: uploadError } = await supabase.storage
      .from(STORAGE_BUCKET)
      .upload(filePath, file, {
        cacheControl: '3600',
        upsert: false,
        contentType: file.type || undefined,
      });

    if (uploadError) {
      throw new Error(`Failed to upload "${file.name}": ${uploadError.message}`);
    }

    uploadedDocs.push({
      document_type: docType,
      file_path: filePath,
      original_filename: file.name,
      file_size: file.size,
      mime_type: file.type || 'application/octet-stream',
    });
  }

  onProgress?.({
    stage: 'saving',
    current: totalFiles,
    total: totalFiles,
    filename: 'Saving application record...',
  });

  const { data, error } = await supabase.rpc('submit_zoning_application', {
    p_reference_number: referenceNumber,
    p_applicant_name: formData.applicant_name,
    p_contact_number: formData.contact_number,
    p_email: formData.email,
    p_address: formData.address,
    p_property_location: formData.property_location,
    p_barangay: formData.barangay,
    p_lot_number: formData.lot_number,
    p_block_number: formData.block_number || null,
    p_survey_number: formData.survey_number || null,
    p_property_identification_number: formData.property_identification_number || null,
    p_property_area: Number(formData.property_area),
    p_property_ownership: formData.property_ownership,
    p_project_name: formData.project_name,
    p_project_type: formData.project_type,
    p_project_category: formData.project_category,
    p_project_cost: Number(formData.project_cost),
    p_building_area: Number(formData.building_area || 0),
    p_project_description: formData.project_description,
    p_estimated_fee: formData.estimated_fee ?? null,
    p_documents: uploadedDocs,
  });

  if (error) {
    throw new Error(error.message || 'Unable to submit application.');
  }

  return data;
}

/**
 * Public application status tracking via secure RPC requiring BOTH
 * reference number and applicant email verification.
 */
export async function trackApplication(referenceNumber, email) {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error(
      'Application tracking requires a configured Supabase backend (.env with VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY).'
    );
  }

  const { data, error } = await supabase.rpc('track_application', {
    p_reference_number: referenceNumber.trim(),
    p_email: email.trim(),
  });

  if (error) {
    throw new Error(error.message || 'Unable to retrieve application status.');
  }

  return data;
}

// ============================================================================
// Admin Staff Application Management Functions (Protected by RLS)
// ============================================================================

export async function fetchApplications({ search = '', status = 'ALL' } = {}) {
  if (!supabase) return [];

  let query = supabase
    .from('applications')
    .select('*')
    .order('created_at', { ascending: false });

  if (status && status !== 'ALL') {
    query = query.eq('status', status);
  }

  if (search && search.trim()) {
    const q = search.trim();
    query = query.or(
      `reference_number.ilike.%${q}%,applicant_name.ilike.%${q}%,project_name.ilike.%${q}%,barangay.ilike.%${q}%`
    );
  }

  const { data, error } = await query;
  if (error) throw error;
  return data || [];
}

export async function fetchApplicationDetails(applicationId) {
  if (!supabase) return null;

  const [appRes, docsRes, historyRes] = await Promise.all([
    supabase.from('applications').select('*').eq('id', applicationId).single(),
    supabase
      .from('application_documents')
      .select('*')
      .eq('application_id', applicationId)
      .order('uploaded_at', { ascending: true }),
    supabase
      .from('application_status_history')
      .select('*')
      .eq('application_id', applicationId)
      .order('created_at', { ascending: false }),
  ]);

  if (appRes.error) throw appRes.error;
  if (docsRes.error) throw docsRes.error;
  if (historyRes.error) throw historyRes.error;

  return {
    application: appRes.data,
    documents: docsRes.data || [],
    history: historyRes.data || [],
  };
}

export async function getSignedDocumentUrl(filePath) {
  if (!supabase) throw new Error('Supabase not configured.');
  const { data, error } = await supabase.storage
    .from(STORAGE_BUCKET)
    .createSignedUrl(filePath, 300); // 5-minute temporary signed URL for staff review
  if (error) throw error;
  return data.signedUrl;
}

export async function updateApplicationReview({
  applicationId,
  previousStatus,
  newStatus,
  adminRemarks,
  missingRequirements,
  assessedFee,
  assessmentNotes,
  updatedBy,
  updatedByName,
}) {
  if (!supabase) throw new Error('Supabase not configured.');

  const { data: updatedApp, error: updateError } = await supabase
    .from('applications')
    .update({
      status: newStatus,
      admin_remarks: adminRemarks,
      missing_requirements: missingRequirements || [],
      assessed_fee: assessedFee === '' || assessedFee === null ? null : Number(assessedFee),
      assessment_notes: assessmentNotes,
    })
    .eq('id', applicationId)
    .select()
    .single();

  if (updateError) throw updateError;

  const { error: historyError } = await supabase.from('application_status_history').insert({
    application_id: applicationId,
    previous_status: previousStatus,
    new_status: newStatus,
    remarks: adminRemarks || `Status updated to ${newStatus}`,
    updated_by: updatedBy || null,
    updated_by_name: updatedByName || 'Zoning Staff',
  });

  if (historyError) throw historyError;

  return updatedApp;
}
