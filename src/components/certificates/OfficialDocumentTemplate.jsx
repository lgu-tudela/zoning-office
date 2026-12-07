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
      className={`official-document relative mx-auto bg-white text-black shadow-md border border-slate-300 ${
        isCertification ? 'font-serif' : 'font-sans'
      }`}
      style={{
        fontFamily: isCertification
          ? '"Times New Roman", Times, serif'
          : 'Arial, Helvetica, sans-serif',
      }}
      aria-label={isCertification ? 'Zoning Certification Preview' : 'Locational Clearance Preview'}
    >
      <header
        className="document-header relative text-center"
        style={{ fontFamily: 'Arial, Helvetica, sans-serif' }}
      >
        <img
          src={sealSrc}
          onError={() => {
            if (sealSrc !== fallbackSeal) setSealSrc(fallbackSeal);
          }}
          alt="Official Seal of the Municipality of Tudela, Misamis Occidental"
          className="document-seal absolute left-0 top-0 object-contain"
        />
        <div className="document-header-text">
          <p>Republic of the Philippines</p>
          <p>Province of Misamis Occidental</p>
          <p>Municipality of Tudela</p>
          <p>o0o</p>
        </div>
        <p
          className="document-office-name"
          style={{ fontFamily: '"Times New Roman", Times, serif' }}
        >
          Office of the Zoning administrator
        </p>
      </header>

      <div className="document-title text-center">
        <h2
          className="font-bold uppercase"
          style={{ fontFamily: '"Times New Roman", Times, serif' }}
        >
          {isCertification ? 'ZONING CERTIFICATION' : 'LOCATIONAL CLEARANCE'}
        </h2>
        {!isCertification && data.clearanceSubtype && (
          <p className="document-subtitle font-bold">
            {data.clearanceSubtype}
          </p>
        )}
      </div>

      {isCertification ? (
        <div className="document-body certification-body text-justify">
          <p>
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

          <ul className="document-boundaries">
            <li>
              <Filled>North:</Filled> {data.boundaryNorth || '____________'}
            </li>
            <li>
              <Filled>South:</Filled> {data.boundarySouth || '____________'}
            </li>
            <li>
              <Filled>East:</Filled> {data.boundaryEast || '____________'}
            </li>
            <li>
              <Filled>West:</Filled> {data.boundaryWest || '____________'}
            </li>
          </ul>

          <p>
            is situated within an <Filled>{zone}</Filled>, as designated under the Comprehensive Land
            Use Plan (CLUP) of the Municipality of Tudela, {data.clupCitation}.
          </p>

          <p className="document-indent">
            This Office further certifies that the proposed{' '}
            <Filled>{data.projectTitle || '____________________'}</Filled> on the above-described
            property is located within the <Filled>{zone}</Filled> identified in the
            Municipality&apos;s Comprehensive Land Use Plan (CLUP). Accordingly, the proposed use is
            consistent with the approved land use classification of the subject property, subject to
            compliance with all applicable national laws, local ordinances, environmental
            regulations, zoning requirements, and the issuance of the necessary permits, licenses,
            and clearances by the appropriate government agencies.
          </p>

          <p className="document-indent">
            {data.purposeText ||
              'This Certification is issued upon the request of the owner/applicant for submission to the concerned government agencies in support of applications for permits, clearances, and other lawful purposes.'}
          </p>

          <p className="document-indent">
            Issued this {formatOrdinalDate(data.issueDate)}, at Tudela, Misamis Occidental,
            Philippines.
          </p>
        </div>
      ) : (
        <div className="document-body clearance-body text-justify">
          <p className="document-indent">
            This is to certify that the real property located at {barangay}, Tudela, Misamis
            Occidental with TC/ARP No. {data.tcArpNo || '____________'} Lot No. {lotLine} declared
            under the name of <Filled>{owner}</Filled> with an area of{' '}
            {data.propertyArea || '____'} square meters and with lot boundaries on the North by{' '}
            {data.boundaryNorth || '________'}; on the South by {data.boundarySouth || '________'};
            on the East by {data.boundaryEast || '________'} and on the West by{' '}
            {data.boundaryWest || '________'} is within the{' '}
            <span className="font-bold italic underline">{zone}</span> {data.clupCitation}.
          </p>

          <p className="document-indent">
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

          <p className="document-indent">
            {data.purposeText ||
              'This clearance is issued for the purpose of applying for a building permit for the above-named property.'}
          </p>

          <p className="document-indent">
            Given this {formatOrdinalDate(data.issueDate)} at Tudela, Misamis Occidental,
            Philippines.
          </p>
        </div>
      )}

      <div className="document-signature absolute text-center">
        <div>
          <p className="font-bold uppercase">{data.signatoryName}</p>
          <p className="italic">{data.signatoryTitle}</p>
        </div>
      </div>

      <div
        className="document-payment absolute"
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
