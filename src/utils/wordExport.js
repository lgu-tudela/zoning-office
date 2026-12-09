import { formatLongDate, getOrdinalParts } from '../config/certificateTemplates';

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

async function imageUrlToDataUri(url) {
  try {
    const response = await fetch(url);
    if (!response.ok) return '';
    const blob = await response.blob();
    return await new Promise((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(typeof reader.result === 'string' ? reader.result : '');
      reader.onerror = () => resolve('');
      reader.readAsDataURL(blob);
    });
  } catch {
    return '';
  }
}

/**
 * Exports the Official Zoning Certification or Locational Clearance
 * as a Microsoft Word-compatible .doc file with embedded logos and A4 layout.
 */
export async function exportCertificateToWord(data) {
  const baseUrl = import.meta.env.BASE_URL || './';
  const [leftSealUri, rightLogoUri] = await Promise.all([
    imageUrlToDataUri(`${baseUrl}tudela-seal.png`),
    imageUrlToDataUri(`${baseUrl}zoning-office-logo.jpg`),
  ]);

  const isCertification = data.templateType === 'zoning_certification';
  const formattedAmount =
    data.amountPaid !== '' && data.amountPaid !== null && data.amountPaid !== undefined
      ? Number(data.amountPaid).toLocaleString('en-PH', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })
      : '0.00';

  const ordinal = getOrdinalParts(data.issueDate);
  const projectLabel = data.projectTitle
    ? /^proposed\s+/i.test(data.projectTitle.trim())
      ? data.projectTitle.trim()
      : `proposed ${data.projectTitle.trim()}`
    : 'proposed ____________________';

  const barangay = escapeHtml(data.barangay || 'Barangay ____________');
  const tcArpNo = escapeHtml(data.tcArpNo || '____________');
  const lotNo = escapeHtml(data.lotNo || '________');
  const blockNo = escapeHtml(data.blockNo || '');
  const surveyNo = escapeHtml(data.surveyNo || '');
  const declaredOwner = escapeHtml(data.declaredOwner || '____________________');
  const propertyArea = escapeHtml(data.propertyArea || '____');
  const bNorth = escapeHtml(data.boundaryNorth || '____________');
  const bSouth = escapeHtml(data.boundarySouth || '____________');
  const bEast = escapeHtml(data.boundaryEast || '____________');
  const bWest = escapeHtml(data.boundaryWest || '____________');
  const zone = escapeHtml(data.zoneClassification || '____________');
  const clup = escapeHtml(data.clupCitation || '');
  const buildingArea = escapeHtml(data.buildingArea || '');
  const additionalNote = escapeHtml(
    data.additionalNote || 'The said area is permitted due to the position of the lot.'
  );
  const purpose = escapeHtml(
    data.purposeText ||
    (isCertification
      ? 'This Certification is issued upon the request of the owner/applicant for submission to the concerned government agencies in support of applications for permits, clearances, and other lawful purposes.'
      : 'This clearance is issued for the purpose of applying for a building permit for the above-named property.')
  );
  const signatoryName = escapeHtml(data.signatoryName || '');
  const signatoryTitle = escapeHtml(data.signatoryTitle || '');
  const orNumber = escapeHtml(data.orNumber || '________');
  const orDate = escapeHtml(formatLongDate(data.orDate));

  const bodyHtml = isCertification
    ? `
      <p style="text-align:justify; margin:0 0 11pt 0;">
        This is to certify that the parcel of land located at <b>${barangay}</b>,
        <b>Municipality of Tudela, Province of Misamis Occidental</b>, identified under
        <b>TC/ARP No. ${tcArpNo}</b>, <b>Lot No. ${lotNo}</b>${blockNo ? `, <b>Block No. ${blockNo}</b>` : ''
    }, and declared in the name of <b>${declaredOwner}</b>, with boundaries described as follows:
      </p>
      <ul style="margin:0 0 11pt 28pt; padding:0;">
        <li><b>North:</b> ${bNorth}</li>
        <li><b>South:</b> ${bSouth}</li>
        <li><b>East:</b> ${bEast}</li>
        <li><b>West:</b> ${bWest}</li>
      </ul>
      <p style="text-align:justify; margin:0 0 11pt 0;">
        is situated within an <b>${zone}</b>, as designated under the
        <b>Comprehensive Land Use Plan (CLUP)</b> of the Municipality of Tudela, ${clup}.
      </p>
      <p style="text-align:justify; margin:0 0 11pt 0;">
        This Office further certifies that the <b>${escapeHtml(projectLabel)}</b> on the
        above-described property is <b>located within the ${zone} identified in the
        Municipality&rsquo;s Comprehensive Land Use Plan (CLUP)</b>. Accordingly, the proposed use is
        <b>consistent with the approved land use classification</b> of the subject property, subject
        to compliance with all applicable national laws, local ordinances, environmental regulations,
        zoning requirements, and the issuance of the necessary permits, licenses, and clearances by
        the appropriate government agencies.
      </p>
      <p style="text-align:justify; margin:0 0 11pt 0;">${purpose}</p>
      <p style="text-align:justify; margin:0 0 11pt 0;">
        Issued this <b>${escapeHtml(ordinal.day)}${ordinal.suffix ? `<sup>${escapeHtml(ordinal.suffix)}</sup>` : ''
    } day</b> of ${escapeHtml(ordinal.monthYear)}, at Tudela, Misamis Occidental, Philippines.
      </p>
    `
    : `
      <p style="text-align:justify; text-indent:24pt; margin:0 0 11pt 0;">
        This is to certify that the real property located at <b>${barangay}</b>, Tudela, Misamis
        Occidental with TC/ARP No. <b>${tcArpNo}</b> Lot No. <b>${lotNo}</b>${surveyNo ? `, <b>${surveyNo}</b>` : ''
    } declared under the name of <b>${declaredOwner}</b> with an area of
        <b>${propertyArea} square meters</b> and with lot boundaries on the North by <b>${bNorth}</b>;
        on the South by <b>${bSouth}</b>; on the East by <b>${bEast}</b> and on the West by
        <b>${bWest}</b> is within the <b>${zone}</b> ${clup}.
      </p>
      <p style="text-align:justify; text-indent:24pt; margin:0 0 11pt 0;">
        The above-named property is to be used for the <b>${escapeHtml(
      data.projectTitle || '____________________'
    )}</b>${buildingArea ? ` with a floor area of <b>${buildingArea} square meters</b>` : ''
    }. ${additionalNote}
      </p>
      <p style="text-align:justify; text-indent:24pt; margin:0 0 11pt 0;">${purpose}</p>
      <p style="text-align:justify; text-indent:24pt; margin:0 0 11pt 0;">
        Given this <b>${escapeHtml(ordinal.day)}${ordinal.suffix ? `<sup>${escapeHtml(ordinal.suffix)}</sup>` : ''
    } day</b> of ${escapeHtml(ordinal.monthYear)} at Tudela, Misamis Occidental, Philippines.
      </p>
    `;

  const html = `
<html xmlns:o="urn:schemas-microsoft-com:office:office"
      xmlns:w="urn:schemas-microsoft-com:office:word"
      xmlns="http://www.w3.org/TR/REC-html40">
<head>
  <meta charset="utf-8" />
  <title>${isCertification ? 'Zoning Certification' : 'Locational Clearance'}</title>
  <!--[if gte mso 9]>
  <xml>
    <w:WordDocument>
      <w:View>Print</w:View>
      <w:Zoom>100</w:Zoom>
      <w:DoNotOptimizeForBrowser/>
    </w:WordDocument>
  </xml>
  <![endif]-->
  <style>
    @page Section1 {
      size: 210mm 297mm;
      margin: 12mm 18mm 12mm 18mm;
      mso-header-margin: 0mm;
      mso-footer-margin: 0mm;
    }
    div.Section1 { page: Section1; }
    body { font-family: "Times New Roman", Georgia, serif; font-size: 12pt; color: #000000; }
  </style>
</head>
<body>
  <div class="Section1">
    <table style="width:100%; border-collapse:collapse; margin-bottom:6pt;">
      <tr>
        <td style="width:82px; vertical-align:top; text-align:left;">
          ${leftSealUri ? `<img src="${leftSealUri}" width="76" height="76" />` : ''}
        </td>
        <td style="text-align:center; vertical-align:middle; font-family:Arial, sans-serif; font-size:10.5pt; line-height:1.25;">
          Republic of the Philippines<br/>
          Province of Misamis Occidental<br/>
          Municipality of Tudela<br/>
          <span style="font-size:9.5pt;">o0o</span>
        </td>
        <td style="width:82px; vertical-align:top; text-align:right;">
          ${rightLogoUri ? `<img src="${rightLogoUri}" width="76" height="76" />` : ''}
        </td>
      </tr>
    </table>

    <p style="text-align:center; font-size:15pt; margin:4pt 0 10pt 0;">
      Office of the Zoning administrator
    </p>

    <p style="text-align:center; font-size:14.5pt; font-weight:bold; letter-spacing:0.5pt; margin:6pt 0 22pt 0;">
      ${isCertification ? 'ZONING CERTIFICATION' : 'LOCATIONAL CLEARANCE'}
      ${!isCertification && data.clearanceSubtype
      ? `<br/><span style="font-size:10.5pt;">${escapeHtml(data.clearanceSubtype)}</span>`
      : ''
    }
    </p>

    <div style="font-size:12pt; line-height:1.34;">
      ${bodyHtml}
    </div>

    <table style="width:100%; border-collapse:collapse; margin-top:42pt;">
      <tr>
        <td style="width:55%;"></td>
        <td style="width:45%; text-align:center; font-family:Arial, sans-serif;">
          <div style="font-size:10.5pt; font-weight:bold; text-transform:uppercase;">${signatoryName}</div>
          <div style="font-size:10pt; font-style:italic;">${signatoryTitle}</div>
        </td>
      </tr>
    </table>

    <div style="margin-top:16pt; font-family:Arial, sans-serif; font-size:8.5pt; line-height:1.3;">
      Paid under O.R. # ${orNumber}<br/>
      Issued at Tudela, Misamis Occidental<br/>
      Issued on ${orDate}<br/>
      Amount Paid :P ${escapeHtml(formattedAmount)}
    </div>
  </div>
</body>
</html>`.trim();

  const blob = new Blob(['\ufeff', html], { type: 'application/msword' });
  const url = URL.createObjectURL(blob);
  const ownerSlug = (data.declaredOwner || 'Document')
    .trim()
    .replace(/[^a-zA-Z0-9_-]+/g, '_')
    .replace(/^_+|_+$/g, '');
  const prefix = isCertification ? 'Zoning_Certification' : 'Locational_Clearance';
  const filename = `${prefix}_${ownerSlug || 'Document'}.doc`;

  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
