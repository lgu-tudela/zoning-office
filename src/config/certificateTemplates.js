/**
 * Official LGU Tudela Certificate & Clearance Template Configuration.
 * Layout and legal wording follow the Office of the Zoning Administrator Word templates:
 *  - Locational Clearance (Permitted Use)
 *  - Zoning Certification
 */

export const CLUP_ORDINANCE_PRESETS = [
  {
    id: 'clup-2022-2025',
    label: '2022–2025 CLUP (SB Res. 22-277 / SP Res. 01-2025 / MO 22-15)',
    certificationText:
      'adopted by the Sangguniang Bayan through SB Resolution No. 22-277 dated September 26, 2022, subsequently approved by the Sangguniang Panlalawigan through SP Resolution No. 01-2025 dated January 14, 2025, and implemented under Municipal Ordinance No. 22-15, approved on November 13, 2024',
    clearanceText:
      'as designated under the Comprehensive Land Use Plan (CLUP) adopted by the Sangguniang Bayan through SB Resolution No. 22-277 dated September 26, 2022, approved by the Sangguniang Panlalawigan through SP Resolution No. 01-2025 dated January 14, 2025, and implemented under Municipal Ordinance No. 22-15, approved on November 13, 2024',
  },
  {
    id: 'clup-2013',
    label: '2013 CLUP (SB Res. 13-29 / SP Res. 310-13 / MO 13-05)',
    certificationText:
      'adopted by the Sangguniang Bayan on January 28, 2013 with SB Resolution # 13-29, adopted by the Sangguniang Panlalawigan on the 11th day of October 2013 with SP Resolution # 310-13, and Zoning Ordinance approved by the Sangguniang Bayan on August 5, 2013 with Municipal Ordinance # 13-05',
    clearanceText:
      'as per Comprehensive Land Use Plan adopted by the Sangguniang Bayan on January 28, 2013 with SB Resolution # 13-29; and adopted by the Sangguniang Panlalawigan on the 11th day of October 2013 with SP Resolution # 310-13 and Zoning Ordinance approved by the Sangguniang Bayan on August 5, 2013 with Municipal Ordinance # 13-05',
  },
];

export const DEFAULT_SIGNATORY = {
  name: 'ARCHIMEDEZ A. QUITORIANO',
  title: 'Zoning Administrator',
};

export const ZONE_CLASSIFICATIONS = [
  'Residential Zone',
  'Commercial Zone',
  'Industrial Zone',
  'Agro-Industrial Zone',
  'Agricultural Zone',
  'Institutional Zone',
  'Open Space / Parks & Recreation Zone',
  'Socialized Housing Zone',
];

export function getOrdinalParts(dateStr) {
  if (!dateStr) {
    return { day: '___', suffix: '', monthYear: '________ 20__' };
  }
  const date = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(date.getTime())) {
    return { day: dateStr, suffix: '', monthYear: '' };
  }

  const day = date.getDate();
  const suffix =
    day % 10 === 1 && day !== 11
      ? 'st'
      : day % 10 === 2 && day !== 12
      ? 'nd'
      : day % 10 === 3 && day !== 13
      ? 'rd'
      : 'th';

  const month = date.toLocaleString('en-US', { month: 'long' });
  const year = date.getFullYear();
  return { day: String(day), suffix, monthYear: `${month} ${year}` };
}

export function formatOrdinalDate(dateStr) {
  const { day, suffix, monthYear } = getOrdinalParts(dateStr);
  if (!monthYear) return day;
  return `${day}${suffix} day of ${monthYear}`;
}

export function formatLongDate(dateStr) {
  if (!dateStr) return '________________';
  const date = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(date.getTime())) return dateStr;
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}
