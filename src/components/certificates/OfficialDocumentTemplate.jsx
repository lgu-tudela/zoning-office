import React, { useState } from 'react';
import { formatLongDate, getOrdinalParts } from '../../config/certificateTemplates';

/**
 * Official printable LGU Tudela template for:
 *  - Zoning Certification (exact layout matching the official LGU Tudela template)
 *  - Locational Clearance (Permitted Use)
 */
export default function OfficialDocumentTemplate({ data }) {
  const [sealSrc, setSealSrc] = useState(`${import.meta.env.BASE_URL}tudela-seal.png`);
  const [zoningLogoSrc, setZoningLogoSrc] = useState(
    `${import.meta.env.BASE_URL}zoning-office-logo.jpg`
  );
  const fallbackSeal = `${import.meta.env.BASE_URL}logo-placeholder.svg`;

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

  return (
    <article
      className="mx-auto w-full max-w-[794px] bg-white text-black shadow-md border border-slate-300 print:max-w-none print:w-full print:border-0 print:shadow-none print:m-0 px-10 py-8 sm:px-14 sm:py-10 print:px-[18mm] print:py-[14mm] font-serif leading-[1.4] print:leading-[1.35] break-inside-avoid"
      aria-label={isCertification ? 'Zoning Certification Preview' : 'Locational Clearance Preview'}
    >
      {/* Official Header: Tudela Seal on Left, Republic/Province/Municipality Centered, Zoning Logo on Right */}
      <header className="relative flex items-center justify-center min-h-[78px]">
        <img
          src={sealSrc}
          onError={() => {
            if (sealSrc !== fallbackSeal) setSealSrc(fallbackSeal);
          }}
          alt="Official Seal of the Municipality of Tudela, Misamis Occidental"
          className="absolute left-0 top-0 h-[78px] w-[78px] object-contain"
        />
        <div className="text-center font-sans text-[13px] leading-snug">
          <p>Republic of the Philippines</p>
          <p>Province of Misamis Occidental</p>
          <p>Municipality of Tudela</p>
          <p className="text-[11.5px] tracking-wider">o0o</p>
        </div>
        <img
          src={zoningLogoSrc}
          onError={() => {
            if (zoningLogoSrc !== fallbackSeal) setZoningLogoSrc(fallbackSeal);
          }}
          alt="Office of the Zoning Administrator Logo"
          className="absolute right-0 top-0 h-[78px] w-[78px] object-contain rounded-full"
        />
      </header>

      <div className="mt-2 text-center">
        <p className="text-[20px] font-normal tracking-tight">
          Office of the Zoning administrator
        </p>
      </div>

      {/* Document Title */}
      <div className="my-4 text-center">
        <h2 className="text-[19px] font-bold uppercase tracking-wide">
          {isCertification ? 'ZONING CERTIFICATION' : 'LOCATIONAL CLEARANCE'}
        </h2>
        {!isCertification && data.clearanceSubtype && (
          <p className="mt-0.5 text-[12.5px] font-bold">{data.clearanceSubtype}</p>
        )}
      </div>

      {/* Document Body */}
      {isCertification ? (
        <div className="space-y-3 text-[13.5px] print:text-[10.8pt] text-justify">
          <p>
            This is to certify that the parcel of land located at{' '}
            <strong>{data.barangay || 'Barangay ____________'}</strong>,{' '}
            <strong>Municipality of Tudela, Province of Misamis Occidental</strong>, identified
            under <strong>TC/ARP No. {data.tcArpNo || '____________'}</strong>,{' '}
            <strong>Lot No. {data.lotNo || '________'}</strong>
            {data.blockNo ? (
              <>
                , <strong>Block No. {data.blockNo}</strong>
              </>
            ) : null}
            , and declared in the name of{' '}
            <strong>{data.declaredOwner || '____________________'}</strong>, with boundaries
            described as follows:
          </p>

          <ul className="list-disc pl-10 space-y-0.5 text-[13.5px] print:text-[10.8pt]">
            <li>
              <strong>North:</strong> {data.boundaryNorth || '____________'}
            </li>
            <li>
              <strong>South:</strong> {data.boundarySouth || '____________'}
            </li>
            <li>
              <strong>East:</strong> {data.boundaryEast || '____________'}
            </li>
            <li>
              <strong>West:</strong> {data.boundaryWest || '____________'}
            </li>
          </ul>

          <p>
            is situated within an <strong>{data.zoneClassification || '____________'}</strong>, as
            designated under the <strong>Comprehensive Land Use Plan (CLUP)</strong> of the
            Municipality of Tudela, {data.clupCitation}.
          </p>

          <p>
            This Office further certifies that the <strong>{projectLabel}</strong> on the
            above-described property is{' '}
            <strong>
              located within the {data.zoneClassification || '____________'} identified in the
              Municipality&apos;s Comprehensive Land Use Plan (CLUP)
            </strong>
            . Accordingly, the proposed use is{' '}
            <strong>consistent with the approved land use classification</strong> of the subject
            property, subject to compliance with all applicable national laws, local ordinances,
            environmental regulations, zoning requirements, and the issuance of the necessary
            permits, licenses, and clearances by the appropriate government agencies.
          </p>

          <p>
            {data.purposeText ||
              'This Certification is issued upon the request of the owner/applicant for submission to the concerned government agencies in support of applications for permits, clearances, and other lawful purposes.'}
          </p>

          <p>
            Issued this{' '}
            <strong>
              {ordinal.day}
              {ordinal.suffix ? <sup>{ordinal.suffix}</sup> : null} day
            </strong>{' '}
            of {ordinal.monthYear}, at Tudela, Misamis Occidental, Philippines.
          </p>
        </div>
      ) : (
        <div className="space-y-3 text-[13.5px] print:text-[10.8pt] text-justify">
          <p className="indent-8">
            This is to certify that the real property located at{' '}
            <strong>{data.barangay || 'Barangay ____________'}</strong>, Tudela, Misamis
            Occidental with TC/ARP No. <strong>{data.tcArpNo || '____________'}</strong> Lot No.{' '}
            <strong>{data.lotNo || '________'}</strong>
            {data.surveyNo ? (
              <>
                , <strong>{data.surveyNo}</strong>
              </>
            ) : null}{' '}
            declared under the name of{' '}
            <strong>{data.declaredOwner || '____________________'}</strong> with an area of{' '}
            <strong>{data.propertyArea || '____'} square meters</strong> and with lot boundaries on
            the North by <strong>{data.boundaryNorth || '________'}</strong>; on the South by{' '}
            <strong>{data.boundarySouth || '________'}</strong>; on the East by{' '}
            <strong>{data.boundaryEast || '________'}</strong> and on the West by{' '}
            <strong>{data.boundaryWest || '________'}</strong> is within the{' '}
            <strong>{data.zoneClassification || '____________'}</strong> {data.clupCitation}.
          </p>

          <p className="indent-8">
            The above-named property is to be used for the{' '}
            <strong>{data.projectTitle || '____________________'}</strong>
            {data.buildingArea ? (
              <>
                {' '}
                with a floor area of <strong>{data.buildingArea} square meters</strong>
              </>
            ) : null}
            . {data.additionalNote || 'The said area is permitted due to the position of the lot.'}
          </p>

          <p className="indent-8">
            {data.purposeText ||
              'This clearance is issued for the purpose of applying for a building permit for the above-named property.'}
          </p>

          <p className="indent-8">
            Given this{' '}
            <strong>
              {ordinal.day}
              {ordinal.suffix ? <sup>{ordinal.suffix}</sup> : null} day
            </strong>{' '}
            of {ordinal.monthYear} at Tudela, Misamis Occidental, Philippines.
          </p>
        </div>
      )}

      {/* Signatory */}
      <div className="mt-10 flex justify-end font-sans">
        <div className="text-center min-w-[240px]">
          <p className="text-[13.5px] font-bold uppercase tracking-wide">{data.signatoryName}</p>
          <p className="text-[13px] italic">{data.signatoryTitle}</p>
        </div>
      </div>

      {/* Payment Details */}
      <div className="mt-6 text-[10.5px] space-y-0.5 font-sans text-black leading-tight">
        <p>Paid under O.R. # {data.orNumber || '________'}</p>
        <p>Issued at Tudela, Misamis Occidental</p>
        <p>Issued on {formatLongDate(data.orDate)}</p>
        <p>Amount Paid :P {formattedAmount}</p>
      </div>
    </article>
  );
}
