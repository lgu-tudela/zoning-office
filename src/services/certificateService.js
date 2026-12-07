import { supabase, isSupabaseConfigured } from '../lib/supabase';

export async function fetchIssuedCertificates(limit = 20) {
  if (!isSupabaseConfigured || !supabase) return [];
  const { data, error } = await supabase
    .from('issued_certificates')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(limit);
  if (error) throw error;
  return data || [];
}

export async function fetchCertificateByApplicationId(applicationId) {
  if (!isSupabaseConfigured || !supabase || !applicationId) return null;
  const { data, error } = await supabase
    .from('issued_certificates')
    .select('*')
    .eq('application_id', applicationId)
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) throw error;
  return data;
}

export async function saveIssuedCertificate(payload) {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error(
      'Supabase is not configured. Set VITE_BACKEND_MODE=supabase and your Supabase keys in .env.'
    );
  }

  const record = {
    application_id: payload.applicationId || null,
    template_type: payload.templateType,
    clearance_subtype: payload.clearanceSubtype || null,
    barangay: payload.barangay,
    tc_arp_no: payload.tcArpNo || null,
    lot_no: payload.lotNo || null,
    block_no: payload.blockNo || null,
    survey_no: payload.surveyNo || null,
    declared_owner: payload.declaredOwner || '____________________',
    property_area: payload.propertyArea || null,
    boundary_north: payload.boundaryNorth || null,
    boundary_south: payload.boundarySouth || null,
    boundary_east: payload.boundaryEast || null,
    boundary_west: payload.boundaryWest || null,
    zone_classification: payload.zoneClassification,
    clup_citation: payload.clupCitation,
    project_title: payload.projectTitle || null,
    building_area: payload.buildingArea || null,
    additional_note: payload.additionalNote || null,
    purpose_text: payload.purposeText || null,
    issue_date: payload.issueDate,
    signatory_name: payload.signatoryName,
    signatory_title: payload.signatoryTitle,
    or_number: payload.orNumber || null,
    or_date: payload.orDate || null,
    amount_paid:
      payload.amountPaid !== '' && payload.amountPaid !== null
        ? Number(payload.amountPaid)
        : 0,
    issued_by: payload.issuedBy || null,
  };

  if (payload.id) {
    const { data, error } = await supabase
      .from('issued_certificates')
      .update(record)
      .eq('id', payload.id)
      .select()
      .single();
    if (error) throw error;
    return data;
  }

  const { data, error } = await supabase
    .from('issued_certificates')
    .insert(record)
    .select()
    .single();
  if (error) throw error;
  return data;
}
