import React, { useState } from 'react';
import { formatLongDate, formatOrdinalDate } from '../../config/certificateTemplates';

/**
 * Printable LGU Tudela documents based on the official Word templates:
 *  - Locational Clearance (Permitted Use) — Office of the Zoning Administrator
 *  - Zoning Certification — Office of the Zoning Administrator
 */
function Filled({ children, className = '' }) {
  return <strong className={`font-bold ${className}`}>{children}</strong>;
}

export default function OfficialDocumentTemplate({ data }) {
  const [sealSrc, setSealSrc] = useState(`${import.meta.env.BASE_URL}tudela-seal.png`);
  const fallbackSeal = `${import.meta.env.BASE_URL}logo-placeholder.svg`;

  const isCertification = data.templateType === 'zoning_certification';
  const formattedAmount =
    data.amountPaid !== '' && data.amountPaid !== null && data.amountPaid !== undefined
      ? Number(data.amountPaid).toLocaleString('en-PH', {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        })
      : '0.00';

  const barangay = data.barangay || 'Barangay ____________';
  const owner = data.declaredOwner || '____________________';
  const zone = data.zoneClassification || '____________';
  const lotLine = [data.lotNo || '________', data.surveyNo].filter(Boolean).join(', ');

  return (
    <article
      className={`mx-auto w-full max-w-[794px] bg-white text-black shadow-md border border-slate-300 print:border-0 print:shadow-none px-12 py-10 sm:px-14 sm:py-12 leading-[1.45] ${
        isCertification ? 'font-serif' : 'font-sans'
      }`}
      style={{ fontFamily: isCertification ? '"Times New Roman", Times, serif' : 'Arial, Helvetica, sans-serif' }}
      aria-label={isCertification ? 'Zoning Certification Preview' : 'Locational Clearance Preview'}
    >
      <header className="text-center space-y-0" style={{ fontFamily: 'Arial, Helvetica, sans-serif' }}>
        <img
          src={sealSrc}
          onError={() => {
            if (sealSrc !== fallbackSeal) setSealSrc(fallbackSeal);
          }}
          alt="Official Seal of the Municipality of Tudela, Misamis Occidental"
          className="mx-auto mb-2 h-24 w-24 object-contain"
        />
        <p className="text-[12pt]">Republic of the Philippines</p>
        <p className="text-[12pt]">Province of Misamis Occidental</p>
        <p className="text-[12pt]">Municipality of Tudela</p>
        <p className="text-[12pt] py-0.5">o0o</p>
        <p
          className="text-[20pt] leading-tight tracking-wide"
          style={{ fontFamily: 'Algerian, "Copperplate Gothic Bold", "Cinzel", serif' }}
        >
          Office of the Zoning administrator
        </p>
      </header>

      <div className="my-6 text-center">
        <h2
          className="text-[18pt] font-bold uppercase leading-tight"
          style={{ fontFamily: '"Cooper Black", "Cooper Std", Georgia, serif' }}
        >
          {isCertification ? 'ZONING CERTIFICATION' : 'LOCATIONAL CLEARANCE'}
        </h2>
        {!isCertification && data.clearanceSubtype && (
          <p
            className="mt-1 text-[10pt] font-bold"
            style={{ fontFamily: '"Bernard MT Condensed", "Arial Narrow", Arial, sans-serif' }}
          >
            {data.clearanceSubtype}
          </p>
        )}
      </div>

      {isCertification ? (
        <div className="space-y-3.5 text-[12pt] text-justify">
          <p className="indent-10">
            This is to certify that the parcel of land located at <Filled>{barangay}</Filled>,{' '}
            <Filled>Municipality of Tudela, Province of Misamis Occidental</Filled>, identified under{' '}
            <Filled>TC/ARP No. {data.tcArpNo || '____________'}</Filled>,{' '}
            <Filled>Lot No. {data.lotNo || '________'}</Filled>
            {data.blockNo ? (
              <>
                , <Filled>Block No. {data.blockNo}</Filled>
              </>
            ) : null}
            , and declared in the name of <Filled>{owner}</Filled>, with boundaries described as
            follows:
          </p>

          <div className="pl-10 space-y-0.5">
            <p>
              <Filled>North:</Filled> {data.boundaryNorth || '____________'}
            </p>
            <p>
              <Filled>South:</Filled> {data.boundarySouth || '____________'}
            </p>
            <p>
              <Filled>East:</Filled> {data.boundaryEast || '____________'}
            </p>
            <p>
              <Filled>West:</Filled> {data.boundaryWest || '____________'}
            </p>
          </div>

          <p>
            is situated within an <Filled>{zone}</Filled>, as designated under the Comprehensive Land
            Use Plan (CLUP) of the Municipality of Tudela, {data.clupCitation}.
          </p>

          <p className="indent-10">
            This Office further certifies that the proposed{' '}
            <Filled>{data.projectTitle || '____________________'}</Filled> on the above-described
            property is located within the <Filled>{zone}</Filled> identified in the
            Municipality&apos;s Comprehensive Land Use Plan (CLUP). Accordingly, the proposed use is
            consistent with the approved land use classification of the subject property, subject to
            compliance with all applicable national laws, local ordinances, environmental
            regulations, zoning requirements, and the issuance of the necessary permits, licenses,
            and clearances by the appropriate government agencies.
          </p>

          <p className="indent-10">
            {data.purposeText ||
              'This Certification is issued upon the request of the owner/applicant for submission to the concerned government agencies in support of applications for permits, clearances, and other lawful purposes.'}
          </p>

          <p className="indent-10">
            Issued this {formatOrdinalDate(data.issueDate)}, at Tudela, Misamis Occidental,
            Philippines.
          </p>
        </div>
      ) : (
        <div className="space-y-3.5 text-[12pt] text-justify">
          <p className="indent-10">
            This is to certify that the real property located at {barangay}, Tudela, Misamis
            Occidental with TC/ARP No. {data.tcArpNo || '____________'} Lot No. {lotLine} declared
            under the name of <Filled>{owner}</Filled> with an area of{' '}
            {data.propertyArea || '____'} square meters and with lot boundaries on the North by{' '}
            {data.boundaryNorth || '________'}; on the South by {data.boundarySouth || '________'};
            on the East by {data.boundaryEast || '________'} and on the West by{' '}
            {data.boundaryWest || '________'} is within the{' '}
            <span className="font-bold italic underline">{zone}</span> {data.clupCitation}.
          </p>

          <p className="indent-10">
            The above named property is to be used for the{' '}
            {data.projectTitle || '____________________'}
            {data.buildingArea ? (
              <>
                {' '}
                with a floor area of {data.buildingArea} square meters
              </>
            ) : null}
            . {data.additionalNote || 'The said area is permitted due to the position of the lot.'}
          </p>

          <p className="indent-10">
            {data.purposeText ||
              'This clearance is issued for the purpose of applying for a building permit for the above-named property.'}
          </p>

          <p className="indent-10">
            Given this {formatOrdinalDate(data.issueDate)} at Tudela, Misamis Occidental,
            Philippines.
          </p>
        </div>
      )}

      <div className="mt-14 flex justify-end">
        <div className="text-center min-w-[260px]">
          <p className="font-bold uppercase tracking-wide text-[12pt]">{data.signatoryName}</p>
          <p className="text-[12pt]">{data.signatoryTitle}</p>
        </div>
      </div>

      <div
        className="mt-10 text-[11pt] space-y-0 leading-snug"
        style={{ fontFamily: 'Arial, Helvetica, sans-serif' }}
      >
        <p>
          Paid under O.R. # {data.orNumber || '________'}
        </p>
        <p>Issued at Tudela, Misamis Occidental</p>
        <p>Issued on {formatLongDate(data.orDate)}</p>
        <p>Amount Paid :P {formattedAmount}</p>
      </div>
    </article>
  );
}
