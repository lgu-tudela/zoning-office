import React, { useState } from 'react';
import { formatLongDate } from '../../config/certificateTemplates';

function fmtAmount(value) {
  const num = Number(value || 0);
  return num.toLocaleString('en-PH', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

/**
 * Printable 1-page A4 Official Fee Computation Sheet
 * matching LGU Tudela "COMPUTATION OF ZONING/LOCATIONAL CLEARANCE FEES"
 * with computed values filled in.
 */
export default function FeeComputationTemplate({ data, computation }) {
  const [sealSrc, setSealSrc] = useState(`${import.meta.env.BASE_URL}tudela-seal.png`);
  const [zoningLogoSrc, setZoningLogoSrc] = useState(
    `${import.meta.env.BASE_URL}zoning-office-logo.jpg`
  );
  const fallbackSeal = `${import.meta.env.BASE_URL}logo-placeholder.svg`;

  const isCertOnly = data.projectCategory === 'Zoning Certification (Other Certification)';
  const appFee = data.includeGeneralFees && !isCertOnly ? 100 : 0;
  const inspFee = data.includeGeneralFees && !isCertOnly ? 150 : 0;
  const filingFee = data.includeGeneralFees && !isCertOnly ? 100 : 0;
  const areaVal = Number(data.buildingArea || 0);
  const processingAreaFee = data.includeGeneralFees && !isCertOnly ? areaVal * 3 : 0;
  const lcFee = !isCertOnly ? Number(computation?.subtotalLcFee || 0) : 0;
  const certFee = isCertOnly ? 500 : 0;
  const upLegalFee =
    !isCertOnly && data.includeUpLegalResearch ? Number(computation?.upLegalResearchFee || 0) : 0;

  const totalFees = appFee + inspFee + filingFee + processingAreaFee + lcFee + certFee + upLegalFee;
  const matchedRuleId = computation?.matchedRule?.id || '';

  const isSelected = (ruleId) => matchedRuleId === ruleId;
  const mark = (ruleId) => (isSelected(ruleId) ? '✓ ' : '');

  return (
    <article
      className="mx-auto w-full max-w-[794px] bg-white text-black shadow-md border border-slate-300 print:max-w-none print:w-full print:border-0 print:shadow-none print:m-0 px-10 py-7 sm:px-14 sm:py-8 print:px-[16mm] print:py-[10mm] font-sans text-[11px] leading-[1.3] break-inside-avoid"
      aria-label="Computation of Zoning / Locational Clearance Fees"
    >
      {/* Header */}
      <header className="relative flex items-center justify-center min-h-[72px]">
        <img
          src={sealSrc}
          onError={() => {
            if (sealSrc !== fallbackSeal) setSealSrc(fallbackSeal);
          }}
          alt="Official Seal of LGU Tudela"
          className="absolute left-0 top-0 h-[70px] w-[70px] object-contain"
        />
        <div className="text-center leading-tight">
          <p className="text-[11.5px]">Republic of the Philippines</p>
          <p className="text-[11.5px]">Province of Misamis Occidental</p>
          <p className="text-[11.5px]">Municipality of Tudela</p>
          <p className="text-[10.5px]">-o0o-</p>
          <p className="text-[15px] font-semibold mt-0.5">Office of the Zoning Administrator</p>
        </div>
        <img
          src={zoningLogoSrc}
          onError={() => {
            if (zoningLogoSrc !== fallbackSeal) setZoningLogoSrc(fallbackSeal);
          }}
          alt="Office of the Zoning Administrator Logo"
          className="absolute right-0 top-0 h-[70px] w-[70px] object-contain rounded-full"
        />
      </header>

      {/* Applicant Details */}
      <div className="mt-8 space-y-1 text-[11.5px]">
        <div className="flex flex-wrap justify-between gap-2">
          <p className="flex-1 min-w-[260px]">
            Name of Applicant:{' '}
            <span className="inline-block min-w-[180px] border-b border-black font-semibold px-1">
              {data.applicantName || '\u00A0'}
            </span>
          </p>
          <p>
            Date Applied:{' '}
            <span className="inline-block min-w-[120px] border-b border-black font-semibold px-1">
              {data.dateApplied ? formatLongDate(data.dateApplied) : '\u00A0'}
            </span>
          </p>
        </div>
        <p>
          Address:{' '}
          <span className="inline-block min-w-[360px] border-b border-black font-semibold px-1">
            {data.address || '\u00A0'}
          </span>
        </p>
      </div>

      {/* Document Title */}
      <h2 className="mt-3 mb-2.5 text-[12.5px] font-bold tracking-wide uppercase">
        COMPUTATION OF ZONING/LOCATIONAL CLEARANCE FEES
      </h2>

      {/* Fee Table */}
      <div className="pl-4 space-y-0.5 text-[11px]">
        <div className="flex justify-between font-bold border-b border-slate-300 pb-0.5 mb-1">
          <span>NAME OF FEE</span>
          <span className="w-28 text-right">FEE</span>
        </div>

        <div className="flex justify-between">
          <span>A. Application Fee........................................................</span>
          <span className="w-28 text-right font-semibold">P {fmtAmount(appFee)}</span>
        </div>
        <div className="flex justify-between">
          <span>B. Inspection Fee.........................................................</span>
          <span className="w-28 text-right font-semibold">P {fmtAmount(inspFee)}</span>
        </div>
        <div className="flex justify-between">
          <span>C. Filing Fee................................................................</span>
          <span className="w-28 text-right font-semibold">P {fmtAmount(filingFee)}</span>
        </div>
        <div>
          <p>D. Processing Fee</p>
          <div className="flex justify-between pl-6">
            <span>
              Building Area:{' '}
              <strong className="underline">{areaVal > 0 ? areaVal : '0'}</strong> sq.m. x
              P3.00/sq.m
            </span>
            <span className="w-28 text-right font-semibold border-b border-black">
              P {fmtAmount(processingAreaFee)}
            </span>
          </div>
        </div>
        <div className="flex justify-between pt-0.5">
          <span>
            E. Locational Clearance Fee{' '}
            {!isCertOnly && data.projectCost !== '' ? (
              <span className="text-[10px] text-slate-700">
                ({data.projectCategory} — Cost: P {fmtAmount(data.projectCost)})
              </span>
            ) : null}
          </span>
          <span className="w-28 text-right font-semibold border-b border-black">
            P {fmtAmount(lcFee)}
          </span>
        </div>
      </div>

      {/* Categories Reference with Highlighted Active Bracket */}
      <div className="mt-2.5 pl-4 space-y-1.5 text-[10.5px] leading-[1.25]">
        <div>
          <p className="font-semibold">1. Single Residential structure attached or detached</p>
          <div className="pl-5 space-y-0.5">
            <p className={isSelected('res-1') ? 'font-bold underline' : ''}>
              {mark('res-1')}a. P100,000 and below &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; P200
            </p>
            <p className={isSelected('res-2') ? 'font-bold underline' : ''}>
              {mark('res-2')}b. Over 100,000 to 200,000 &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; 400
            </p>
            <p className={isSelected('res-3') ? 'font-bold underline' : ''}>
              {mark('res-3')}c. Over 200,000 &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; 500 + 1/10 of 1%
              in excess of 200,000
            </p>
          </div>
        </div>

        <div>
          <p className="font-semibold">2. Apartments/Townhouse</p>
          <div className="pl-5 space-y-0.5">
            <p className={isSelected('apt-1') ? 'font-bold underline' : ''}>
              {mark('apt-1')}a. P500,000 and below &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; P1,000
            </p>
            <p className={isSelected('apt-2') ? 'font-bold underline' : ''}>
              {mark('apt-2')}b. Over 500,000 to 2 Million &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; 1,500
            </p>
            <p className={isSelected('apt-3') ? 'font-bold underline' : ''}>
              {mark('apt-3')}c. Over 2 Million &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; 2,500 + 1/10 of
              1% in excess of 2M
            </p>
          </div>
        </div>

        <div>
          <p className="font-semibold">3. Dormitories</p>
          <div className="pl-5 space-y-0.5">
            <p className={isSelected('dorm-1') ? 'font-bold underline' : ''}>
              {mark('dorm-1')}a. P2 Million and below &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; P2,500
            </p>
            <p className={isSelected('dorm-2') ? 'font-bold underline' : ''}>
              {mark('dorm-2')}b. Over 2 Million &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; 2,500 + 1/10 of
              1% in excess of 2M
            </p>
          </div>
        </div>

        <div>
          <p className="font-semibold">4. Institutional (Project cost of which is)</p>
          <div className="pl-5 space-y-0.5">
            <p className={isSelected('inst-1') ? 'font-bold underline' : ''}>
              {mark('inst-1')}a. Below 2 Million &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; P2,000
            </p>
            <p className={isSelected('inst-2') ? 'font-bold underline' : ''}>
              {mark('inst-2')}b. Over P2 Million &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; 2,000 + 1/10
              of 1% in excess of 2M
            </p>
          </div>
        </div>

        <div>
          <p className="font-semibold">
            5. Commercial, Industrial and Agr-Industrial (Project Cost of which is):
          </p>
          <div className="pl-5 space-y-0.5">
            <p className={isSelected('comm-1') ? 'font-bold underline' : ''}>
              {mark('comm-1')}a. Below P100,000 &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; P1,000
            </p>
            <p className={isSelected('comm-2') ? 'font-bold underline' : ''}>
              {mark('comm-2')}b. Over 100,000 – 500,000 &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; 1,500
            </p>
            <p className={isSelected('comm-3') ? 'font-bold underline' : ''}>
              {mark('comm-3')}c. Over P500,000 – P1M &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; 2,000
            </p>
            <p className={isSelected('comm-4') ? 'font-bold underline' : ''}>
              {mark('comm-4')}d. Over 1M – 2M &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; 3,000
            </p>
            <p className={isSelected('comm-5') ? 'font-bold underline' : ''}>
              {mark('comm-5')}e. Over P 2M &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; 5,000 + 1/10 of 1%
              of cost in excess of P2M
            </p>
          </div>
        </div>

        <div>
          <p className="font-semibold">
            6. Special Uses/Special Projects{' '}
            <span className="font-normal">
              (Gasoline station, cell sites, slaughter house, treatment, plant etc)
            </span>
          </p>
          <div className="pl-5 space-y-0.5">
            <p className={isSelected('spec-1') ? 'font-bold underline' : ''}>
              {mark('spec-1')}a. Below 2 Million &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; P5,000
            </p>
            <p className={isSelected('spec-2') ? 'font-bold underline' : ''}>
              {mark('spec-2')}b. Over 2 Million &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; 5,000 + 1/10
              of 1% of cost in excess of P2M
            </p>
            <p className={data.projectCategory === 'Alteration/Expansion' ? 'font-bold underline' : ''}>
              {data.projectCategory === 'Alteration/Expansion' ? '✓ ' : ''}c. Alteration/Expansion
              (affected areas/cost only) same as Original application
            </p>
          </div>
        </div>

        <div className="flex justify-between pt-0.5">
          <span className={isCertOnly ? 'font-bold underline' : 'font-semibold'}>
            {isCertOnly ? '✓ ' : ''}7. Other Certification — Zoning Certification (P500)
          </span>
          <span className="w-28 text-right font-semibold">P {fmtAmount(certFee)}</span>
        </div>

        <div className="flex justify-between">
          <span className="font-semibold">
            8. University of the Phils. Legal Research Fee (1% of LC Fee)
          </span>
          <span className="w-28 text-right font-semibold border-b border-black">
            P {fmtAmount(upLegalFee)}
          </span>
        </div>
      </div>

      {/* Total & Signatory */}
      <div className="mt-3 pt-1.5 border-t border-slate-300 flex justify-end items-baseline gap-3 text-[12.5px]">
        <span className="font-bold">TOTAL FEES:</span>
        <span className="min-w-[120px] text-right font-extrabold border-b-2 border-black px-1">
          P {fmtAmount(totalFees)}
        </span>
      </div>

      <div className="mt-12 flex justify-end">
        <div className="min-w-[240px] text-center">
          <p className="text-left text-[11px] mb-7">Prepared by:</p>
          <p className="text-[12px] font-bold uppercase">{data.signatoryName}</p>
          <p className="text-[11px] italic">{data.signatoryTitle}</p>
        </div>
      </div>
    </article>
  );
}
