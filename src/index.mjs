/**
 * superbill-npi-cli
 * Zero-dependency CMS NPI-1/NPI-2 Luhn validator, offline Behavioral Health / PT / OT / SLP
 * CPT & POS code lookup, and HIPAA Safe Harbor CSV de-identifier for local-only bookkeeping.
 */

export const CMS_NPI_PREFIX = '80840';

export const CPT_CODES = Object.freeze([
  // Behavioral Health / Psychotherapy / Psychiatry
  { code: '90791', specialty: 'bh', category: 'Evaluation', timed: false, typicalMinutes: '45-60', description: 'Psychiatric diagnostic evaluation (without medical services)' },
  { code: '90792', specialty: 'bh', category: 'Evaluation', timed: false, typicalMinutes: '45-60', description: 'Psychiatric diagnostic evaluation with medical services' },
  { code: '90832', specialty: 'bh', category: 'Psychotherapy', timed: true, typicalMinutes: '30 (16-37)', description: 'Psychotherapy, 30 minutes with patient' },
  { code: '90834', specialty: 'bh', category: 'Psychotherapy', timed: true, typicalMinutes: '45 (38-52)', description: 'Psychotherapy, 45 minutes with patient' },
  { code: '90837', specialty: 'bh', category: 'Psychotherapy', timed: true, typicalMinutes: '60 (53+)', description: 'Psychotherapy, 60 minutes with patient' },
  { code: '90833', specialty: 'bh', category: 'Psychotherapy Add-on', timed: true, typicalMinutes: '30 (16-37)', description: 'Psychotherapy, 30 minutes when performed with an E/M service (add-on)' },
  { code: '90836', specialty: 'bh', category: 'Psychotherapy Add-on', timed: true, typicalMinutes: '45 (38-52)', description: 'Psychotherapy, 45 minutes when performed with an E/M service (add-on)' },
  { code: '90838', specialty: 'bh', category: 'Psychotherapy Add-on', timed: true, typicalMinutes: '60 (53+)', description: 'Psychotherapy, 60 minutes when performed with an E/M service (add-on)' },
  { code: '90839', specialty: 'bh', category: 'Crisis', timed: true, typicalMinutes: '60 (30-74)', description: 'Psychotherapy for crisis; first 60 minutes' },
  { code: '90840', specialty: 'bh', category: 'Crisis Add-on', timed: true, typicalMinutes: '+30', description: 'Psychotherapy for crisis; each additional 30 minutes (add-on)' },
  { code: '90846', specialty: 'bh', category: 'Family', timed: true, typicalMinutes: '50 (26+)', description: 'Family psychotherapy (without the patient present), 50 minutes' },
  { code: '90847', specialty: 'bh', category: 'Family', timed: true, typicalMinutes: '50 (26+)', description: 'Family psychotherapy (conjoint psychotherapy with patient present), 50 minutes' },
  { code: '90853', specialty: 'bh', category: 'Group', timed: false, typicalMinutes: '45-90', description: 'Group psychotherapy (other than of a multiple-family group)' },
  { code: '96130', specialty: 'bh', category: 'Testing', timed: true, typicalMinutes: '60', description: 'Psychological testing evaluation services by physician/QHP, first hour' },
  { code: '96131', specialty: 'bh', category: 'Testing Add-on', timed: true, typicalMinutes: '+60', description: 'Psychological testing evaluation services, each additional hour (add-on)' },
  { code: '96136', specialty: 'bh', category: 'Testing', timed: true, typicalMinutes: '30', description: 'Psychological or neuropsychological test administration and scoring by physician/QHP, first 30 min' },
  { code: '96137', specialty: 'bh', category: 'Testing Add-on', timed: true, typicalMinutes: '+30', description: 'Psychological or neuropsychological test administration and scoring, each additional 30 min (add-on)' },
  { code: '99203', specialty: 'bh', category: 'Outpatient E/M', timed: true, typicalMinutes: '30-44', description: 'Office or other outpatient visit, new patient, low MDM' },
  { code: '99204', specialty: 'bh', category: 'Outpatient E/M', timed: true, typicalMinutes: '45-59', description: 'Office or other outpatient visit, new patient, moderate MDM' },
  { code: '99213', specialty: 'bh', category: 'Outpatient E/M', timed: true, typicalMinutes: '20-29', description: 'Office or other outpatient visit, established patient, low MDM' },
  { code: '99214', specialty: 'bh', category: 'Outpatient E/M', timed: true, typicalMinutes: '30-39', description: 'Office or other outpatient visit, established patient, moderate MDM' },

  // Physical Therapy (PT)
  { code: '97161', specialty: 'pt', category: 'Evaluation', timed: false, typicalMinutes: '20', description: 'Physical therapy evaluation: low complexity' },
  { code: '97162', specialty: 'pt', category: 'Evaluation', timed: false, typicalMinutes: '30', description: 'Physical therapy evaluation: moderate complexity' },
  { code: '97163', specialty: 'pt', category: 'Evaluation', timed: false, typicalMinutes: '45', description: 'Physical therapy evaluation: high complexity' },
  { code: '97164', specialty: 'pt', category: 'Re-evaluation', timed: false, typicalMinutes: '20', description: 'Re-evaluation of physical therapy established plan of care' },
  { code: '97110', specialty: 'pt', category: 'Therapeutic Procedure', timed: true, typicalMinutes: '15/unit', description: 'Therapeutic exercises to develop strength, endurance, ROM, and flexibility, each 15 min' },
  { code: '97112', specialty: 'pt', category: 'Therapeutic Procedure', timed: true, typicalMinutes: '15/unit', description: 'Neuromuscular reeducation of movement, balance, coordination, posture, each 15 min' },
  { code: '97116', specialty: 'pt', category: 'Therapeutic Procedure', timed: true, typicalMinutes: '15/unit', description: 'Gait training (includes stair climbing), each 15 min' },
  { code: '97140', specialty: 'pt', category: 'Manual Therapy', timed: true, typicalMinutes: '15/unit', description: 'Manual therapy techniques (mobilization/manipulation, manual traction), each 15 min' },
  { code: '97530', specialty: 'pt', category: 'Therapeutic Activity', timed: true, typicalMinutes: '15/unit', description: 'Therapeutic activities, direct one-on-one patient contact to improve functional performance, each 15 min' },
  { code: '97010', specialty: 'pt', category: 'Modality', timed: false, typicalMinutes: 'untimed', description: 'Application of a modality to 1 or more areas; hot or cold packs' },
  { code: '97014', specialty: 'pt', category: 'Modality', timed: false, typicalMinutes: 'untimed', description: 'Application of a modality; electrical stimulation (unattended)' },
  { code: '97035', specialty: 'pt', category: 'Modality', timed: true, typicalMinutes: '15/unit', description: 'Application of a modality; ultrasound, each 15 min' },

  // Occupational Therapy (OT)
  { code: '97165', specialty: 'ot', category: 'Evaluation', timed: false, typicalMinutes: '30', description: 'Occupational therapy evaluation: low complexity' },
  { code: '97166', specialty: 'ot', category: 'Evaluation', timed: false, typicalMinutes: '45', description: 'Occupational therapy evaluation: moderate complexity' },
  { code: '97167', specialty: 'ot', category: 'Evaluation', timed: false, typicalMinutes: '60', description: 'Occupational therapy evaluation: high complexity' },
  { code: '97168', specialty: 'ot', category: 'Re-evaluation', timed: false, typicalMinutes: '30', description: 'Re-evaluation of occupational therapy established plan of care' },
  { code: '97535', specialty: 'ot', category: 'ADL Training', timed: true, typicalMinutes: '15/unit', description: 'Self-care/home management training (ADL, compensatory training, safety), each 15 min' },
  { code: '97533', specialty: 'ot', category: 'Sensory Integration', timed: true, typicalMinutes: '15/unit', description: 'Sensory integrative techniques to enhance sensory processing, each 15 min' },
  { code: '97129', specialty: 'ot', category: 'Cognitive', timed: true, typicalMinutes: '15 (initial)', description: 'Therapeutic interventions focusing on cognitive function, initial 15 min' },
  { code: '97130', specialty: 'ot', category: 'Cognitive Add-on', timed: true, typicalMinutes: '+15/unit', description: 'Therapeutic interventions focusing on cognitive function, each additional 15 min (add-on)' },

  // Speech-Language Pathology (SLP)
  { code: '92521', specialty: 'slp', category: 'Evaluation', timed: false, typicalMinutes: 'untimed', description: 'Evaluation of speech fluency (e.g., stuttering, cluttering)' },
  { code: '92522', specialty: 'slp', category: 'Evaluation', timed: false, typicalMinutes: 'untimed', description: 'Evaluation of speech sound production (articulation, phonological process, apraxia)' },
  { code: '92523', specialty: 'slp', category: 'Evaluation', timed: false, typicalMinutes: 'untimed', description: 'Evaluation of speech sound production with evaluation of language comprehension and expression' },
  { code: '92524', specialty: 'slp', category: 'Evaluation', timed: false, typicalMinutes: 'untimed', description: 'Behavioral and qualitative analysis of voice and resonance' },
  { code: '92507', specialty: 'slp', category: 'Treatment', timed: false, typicalMinutes: 'untimed', description: 'Treatment of speech, language, voice, communication, and/or auditory processing disorder; individual' },
  { code: '92508', specialty: 'slp', category: 'Group Treatment', timed: false, typicalMinutes: 'untimed', description: 'Treatment of speech, language, voice, communication, and/or auditory processing disorder; group' },
  { code: '92526', specialty: 'slp', category: 'Swallowing', timed: false, typicalMinutes: 'untimed', description: 'Treatment of swallowing dysfunction and/or oral function for feeding' },
  { code: '92610', specialty: 'slp', category: 'Swallowing Eval', timed: false, typicalMinutes: 'untimed', description: 'Evaluation of oral and pharyngeal swallowing function' },
]);

export const POS_CODES = Object.freeze([
  { code: '02', name: 'Telehealth Provided Other than in Patient\'s Home', notes: 'Patient located at an originating site other than home (e.g., clinic, school, workplace).' },
  { code: '10', name: 'Telehealth Provided in Patient\'s Home', notes: 'Patient located in their own home during real-time telehealth visit (CMS standard since 2022).' },
  { code: '11', name: 'Office', notes: 'Standard outpatient private practice office.' },
  { code: '12', name: 'Home', notes: 'In-person care delivered at patient\'s private residence.' },
  { code: '19', name: 'Off Campus-Outpatient Hospital', notes: 'Off-campus hospital-owned outpatient department.' },
  { code: '20', name: 'Urgent Care Facility', notes: 'Walk-in urgent care clinic.' },
  { code: '22', name: 'On Campus-Outpatient Hospital', notes: 'On-campus hospital outpatient department.' },
  { code: '49', name: 'Independent Clinic', notes: 'Clinic not part of a hospital or organized as an individual practitioner\'s office.' },
  { code: '53', name: 'Community Mental Health Center', notes: 'Outpatient community mental health facility.' },
  { code: '99', name: 'Other Place of Service', notes: 'Other unlisted service location.' },
]);

export const MODIFIER_CODES = Object.freeze([
  { code: '95', description: 'Synchronous telemedicine service rendered via real-time interactive audio and video' },
  { code: 'GT', description: 'Via interactive audio and video telecommunication systems (legacy/commercial payer telehealth)' },
  { code: 'GP', description: 'Services delivered under an outpatient physical therapy plan of care' },
  { code: 'GO', description: 'Services delivered under an outpatient occupational therapy plan of care' },
  { code: 'GN', description: 'Services delivered under an outpatient speech-language pathology plan of care' },
  { code: '59', description: 'Distinct procedural service' },
  { code: '25', description: 'Significant, separately identifiable E/M service by the same physician on the same day' },
]);

/**
 * Compute the CMS ISO 7812-1 Luhn check digit for the first 9 digits of an NPI
 * by prepending the health industry & US country prefix "80840".
 */
export function computeNpiCheckDigit(nineDigits) {
  const clean = String(nineDigits).replace(/[\s-]/g, '');
  if (!/^\d{9}$/.test(clean)) {
    throw new RangeError('Expected exactly 9 numeric digits to compute an NPI check digit');
  }
  const prefixed = `${CMS_NPI_PREFIX}${clean}`; // 14 digits
  let sum = 0;
  // Moving right-to-left from the rightmost digit of the 14-digit payload,
  // positions 1, 3, 5, ... (1-indexed from right) are doubled.
  for (let i = prefixed.length - 1, posFromRight = 1; i >= 0; i -= 1, posFromRight += 1) {
    let digit = prefixed.charCodeAt(i) - 48;
    if (posFromRight % 2 === 1) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
  }
  return (10 - (sum % 10)) % 10;
}

/**
 * Validate a 10-digit CMS NPI (NPI-1 individual or NPI-2 organization)
 * per the official CMS ISO 7812-1 Luhn algorithm with "80840" prefix.
 */
export function validateNpi(input) {
  const raw = String(input ?? '').trim();
  const normalized = raw.replace(/[\s-]/g, '');
  const reasons = [];

  if (!/^\d{10}$/.test(normalized)) {
    reasons.push('NPI must contain exactly 10 numeric digits');
    return {
      input: raw,
      normalized,
      valid: false,
      prefixValid: false,
      luhnValid: false,
      checkDigitActual: null,
      checkDigitExpected: null,
      prefixedPayload: null,
      reasons,
    };
  }

  const firstDigit = normalized[0];
  const prefixValid = firstDigit === '1' || firstDigit === '2';
  if (!prefixValid) {
    reasons.push(`Leading digit "${firstDigit}" is invalid; CMS allocates NPIs starting with 1 or 2`);
  }

  const base9 = normalized.slice(0, 9);
  const checkDigitActual = Number(normalized[9]);
  const checkDigitExpected = computeNpiCheckDigit(base9);
  const luhnValid = checkDigitActual === checkDigitExpected;
  if (!luhnValid) {
    reasons.push(
      `Luhn checksum mismatch with 80840 prefix: expected check digit ${checkDigitExpected}, got ${checkDigitActual}`,
    );
  }

  return {
    input: raw,
    normalized,
    valid: prefixValid && luhnValid,
    prefixValid,
    luhnValid,
    checkDigitActual,
    checkDigitExpected,
    prefixedPayload: `${CMS_NPI_PREFIX}${normalized}`,
    note: 'CMS NPIs are intelligence-free identifiers; leading digit 1 or 2 does not indicate NPI-1 vs NPI-2 entity type.',
    reasons,
  };
}

/**
 * Validate an array of NPI strings and return aggregate counts.
 */
export function validateNpiBatch(npis) {
  const results = npis.map((n) => validateNpi(n));
  const validCount = results.filter((r) => r.valid).length;
  return {
    total: results.length,
    validCount,
    invalidCount: results.length - validCount,
    results,
  };
}

/**
 * Look up a single CPT code (exact match) or search by keyword / specialty (bh, pt, ot, slp).
 */
export function lookupCpt(query, options = {}) {
  const { specialty = null } = options;
  const q = String(query ?? '').trim().toLowerCase();
  const specFilter = specialty ? String(specialty).trim().toLowerCase() : null;

  return CPT_CODES.filter((item) => {
    if (specFilter && item.specialty !== specFilter) return false;
    if (!q) return true;
    return (
      item.code.toLowerCase() === q ||
      item.code.toLowerCase().includes(q) ||
      item.description.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q) ||
      item.specialty.toLowerCase() === q
    );
  });
}

/**
 * Look up CMS Place of Service (POS) codes by 2-digit code or keyword.
 */
export function lookupPos(query = '') {
  const q = String(query ?? '').trim().toLowerCase();
  if (!q) return [...POS_CODES];
  if (/^\d{1,2}$/.test(q)) {
    const padded = q.padStart(2, '0');
    return POS_CODES.filter((item) => item.code === padded);
  }
  return POS_CODES.filter(
    (item) =>
      item.name.toLowerCase().includes(q) ||
      item.notes.toLowerCase().includes(q),
  );
}

/**
 * RFC-4180 compliant CSV parser (zero external dependencies).
 */
export function parseCsv(text) {
  const clean = String(text ?? '').replace(/^\uFEFF/, '');
  const rows = [];
  let row = [];
  let field = '';
  let inQuotes = false;

  for (let i = 0; i < clean.length; i += 1) {
    const ch = clean[i];
    if (inQuotes) {
      if (ch === '"') {
        if (clean[i + 1] === '"') {
          field += '"';
          i += 1;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(field);
      field = '';
    } else if (ch === '\r') {
      if (clean[i + 1] === '\n') i += 1;
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
    } else if (ch === '\n') {
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
    } else {
      field += ch;
    }
  }

  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }

  // Drop trailing completely empty line
  if (rows.length > 0 && rows[rows.length - 1].length === 1 && rows[rows.length - 1][0] === '') {
    rows.pop();
  }
  return rows;
}

/**
 * RFC-4180 CSV serializer.
 */
export function serializeCsv(rows) {
  return rows
    .map((r) =>
      r
        .map((cell) => {
          const str = String(cell ?? '');
          if (/[",\r\n]/.test(str)) {
            return `"${str.replace(/"/g, '""')}"`;
          }
          return str;
        })
        .join(','),
    )
    .join('\n')
    .concat('\n');
}

const PHI_COLUMN_PATTERNS = [
  { type: 'name', regex: /^(patient|client|member|subscriber|guarantor)?_?(full_?)?name$|^first_?name$|^last_?name$|^middle_?name$|^patient$|^client$/i },
  { type: 'dob', regex: /^(patient_?)?(dob|date_?of_?birth|birth_?date|birthdate)$/i },
  { type: 'member_id', regex: /^(member|subscriber|policy|insurance|health_?plan|group|beneficiary|medicaid|medicare)_?(id|num|number|no)$|^mrn$|^medical_?record/i },
  { type: 'ssn', regex: /^(ssn|social_?security)/i },
  { type: 'address', regex: /^(street|addr|address|patient_?address|mailing_?address|home_?address|city|zip|zip_?code|postal|apt|suite)/i },
  { type: 'phone', regex: /^(phone|tel|telephone|mobile|cell|fax|contact_?number)/i },
  { type: 'email', regex: /^(email|e_?mail|patient_?email|client_?email)/i },
  { type: 'account', regex: /^(account_?num|account_?id|chart_?id|chart_?num)/i },
];

const SERVICE_DATE_COLUMN_REGEX = /^(dos|service_?date|date_?of_?service|visit_?date|session_?date|claim_?date|date)$/i;

function normalizeHeader(header) {
  return String(header ?? '')
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, '_');
}

function classifyColumn(header, extraPhiSet, keepSet) {
  const norm = normalizeHeader(header);
  if (keepSet.has(norm)) return null;
  if (extraPhiSet.has(norm)) return 'custom_phi';
  for (const rule of PHI_COLUMN_PATTERNS) {
    if (rule.regex.test(norm)) return rule.type;
  }
  return null;
}

function generalizeDate(value, policy) {
  const trimmed = String(value ?? '').trim();
  if (!trimmed || policy === 'keep') return trimmed;

  // Match YYYY-MM-DD or YYYY/MM/DD
  let m = trimmed.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})$/);
  if (m) {
    const [, y, mo] = m;
    return policy === 'month' ? `${y}-${mo.padStart(2, '0')}` : y;
  }
  // Match MM/DD/YYYY or MM-DD-YYYY
  m = trimmed.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{4})$/);
  if (m) {
    const [, mo, , y] = m;
    return policy === 'month' ? `${y}-${mo.padStart(2, '0')}` : y;
  }
  return trimmed;
}

function scrubInlinePhi(text) {
  let out = String(text ?? '');
  let hits = 0;

  const patterns = [
    { re: /\b\d{3}-\d{2}-\d{4}\b/g, rep: '[REDACTED_SSN]' },
    { re: /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g, rep: '[REDACTED_EMAIL]' },
    { re: /(?<!\d)(?:\+?1[-.\s]?)?(?:\(\d{3}\)|\d{3})[-.\s]\d{3}[-.\s]\d{4}(?!\d)/g, rep: '[REDACTED_PHONE]' },
    { re: /\b(?:DOB|Birth\s*Date)\s*[:#-]?\s*(?:\d{1,2}[-/]\d{1,2}[-/]\d{2,4}|\d{4}[-/]\d{1,2}[-/]\d{1,2})\b/gi, rep: '[REDACTED_DOB]' },
  ];

  for (const { re, rep } of patterns) {
    out = out.replace(re, () => {
      hits += 1;
      return rep;
    });
  }
  return { text: out, hits };
}

/**
 * De-identify a practice billing/superbill CSV under HIPAA Safe Harbor (45 CFR §164.514(b)(2)).
 * Strips patient names, DOBs, member IDs, SSNs, addresses, phones, and emails, replacing patient
 * identity with deterministic anonymous IDs (CLIENT-001, CLIENT-002, ...) for bookkeeping.
 */
export function deidentifyCsv(csvText, options = {}) {
  const {
    idPrefix = 'CLIENT',
    idDigits = 3,
    mode = 'drop', // 'drop' removes PHI columns & prepends client_id; 'mask' keeps columns masked
    datePolicy = 'year', // 'year' (strict Safe Harbor) | 'month' | 'keep'
    phiColumns = [],
    keepColumns = [],
    scrubFreeText = true,
  } = options;

  if (!['drop', 'mask'].includes(mode)) {
    throw new RangeError(`Invalid mode "${mode}". Expected "drop" or "mask".`);
  }
  if (!['year', 'month', 'keep'].includes(datePolicy)) {
    throw new RangeError(`Invalid datePolicy "${datePolicy}". Expected "year", "month", or "keep".`);
  }

  const parsed = parseCsv(csvText);
  if (parsed.length === 0) {
    throw new RangeError('Input CSV is empty');
  }

  const headers = parsed[0];
  const dataRows = parsed.slice(1);
  const extraPhiSet = new Set(phiColumns.map(normalizeHeader));
  const keepSet = new Set(keepColumns.map(normalizeHeader));

  const columnPlan = headers.map((header, idx) => {
    const phiType = classifyColumn(header, extraPhiSet, keepSet);
    const isServiceDate = !phiType && SERVICE_DATE_COLUMN_REGEX.test(normalizeHeader(header));
    return { index: idx, header, norm: normalizeHeader(header), phiType, isServiceDate };
  });

  // Columns used to deterministically link multiple sessions of the same client
  const identityCols = columnPlan.filter((c) => ['name', 'dob', 'member_id', 'email', 'account'].includes(c.phiType));
  const strippedColumns = columnPlan.filter((c) => c.phiType !== null);
  const serviceDateColumns = columnPlan.filter((c) => c.isServiceDate);

  const clientMap = new Map();
  let clientCounter = 0;
  let inlineScrubCount = 0;
  let datesGeneralized = 0;

  function resolveClientId(row) {
    const keyParts = identityCols
      .map((c) => `${c.phiType}:${String(row[c.index] ?? '').trim().toLowerCase()}`)
      .filter((part) => !part.endsWith(':'));

    const identityKey = keyParts.length > 0 ? keyParts.join('|') : `__anon_row_${clientCounter + 1}`;
    if (!clientMap.has(identityKey)) {
      clientCounter += 1;
      const padded = String(clientCounter).padStart(idDigits, '0');
      clientMap.set(identityKey, `${idPrefix}-${padded}`);
    }
    return clientMap.get(identityKey);
  }

  const outputHeaders =
    mode === 'drop'
      ? ['client_id', ...columnPlan.filter((c) => c.phiType === null).map((c) => c.header)]
      : ['client_id', ...headers];

  const outputRows = [outputHeaders];

  for (const row of dataRows) {
    const clientId = resolveClientId(row);
    const outRow = [clientId];

    for (const col of columnPlan) {
      const val = row[col.index] ?? '';
      if (col.phiType !== null) {
        if (mode === 'mask') {
          outRow.push(col.phiType === 'name' ? clientId : `[REDACTED_${col.phiType.toUpperCase()}]`);
        }
        continue;
      }

      if (col.isServiceDate && datePolicy !== 'keep') {
        const generalized = generalizeDate(val, datePolicy);
        if (generalized !== val) datesGeneralized += 1;
        outRow.push(generalized);
      } else if (scrubFreeText && val) {
        const scrubbed = scrubInlinePhi(val);
        inlineScrubCount += scrubbed.hits;
        outRow.push(scrubbed.text);
      } else {
        outRow.push(val);
      }
    }
    outputRows.push(outRow);
  }

  const clientCrosswalk = Object.fromEntries(
    Array.from(clientMap.entries()).map(([k, id]) => [id, k]),
  );

  return {
    csv: serializeCsv(outputRows),
    headers: outputHeaders,
    rows: outputRows.slice(1),
    clientCrosswalk,
    summary: {
      rowsProcessed: dataRows.length,
      uniqueClients: clientMap.size,
      mode,
      datePolicy,
      strippedColumns: strippedColumns.map((c) => ({ column: c.header, phiType: c.phiType })),
      serviceDateColumns: serviceDateColumns.map((c) => c.header),
      datesGeneralized,
      inlinePhiScrubbed: inlineScrubCount,
    },
  };
}

export function formatNpiMarkdown(batchOrSingle) {
  const results = Array.isArray(batchOrSingle.results) ? batchOrSingle.results : [batchOrSingle];
  const lines = [
    '# CMS NPI Checksum Validation (ISO 7812-1 / `80840` Prefix)',
    '',
    '| NPI | Status | Leading Digit | Check Digit (Actual / Expected) | Notes |',
    '| --- | :---: | :---: | :---: | --- |',
  ];
  for (const r of results) {
    const status = r.valid ? 'VALID' : 'INVALID';
    const digits = r.checkDigitActual !== null ? `${r.checkDigitActual} / ${r.checkDigitExpected}` : 'N/A';
    const note = r.valid ? 'Passes CMS 80840 Luhn check' : r.reasons.join('; ');
    lines.push(`| \`${r.normalized || r.input}\` | **${status}** | ${r.prefixValid ? 'OK' : 'ERR'} | ${digits} | ${note} |`);
  }
  return lines.join('\n');
}

export function formatCptMarkdown(matches) {
  if (matches.length === 0) return 'No matching CPT codes found.';
  const lines = [
    '# Offline CPT Reference Lookup',
    '',
    '| CPT | Specialty | Category | Timed | Typical Min | Description |',
    '| :---: | :---: | --- | :---: | --- | --- |',
  ];
  for (const m of matches) {
    lines.push(
      `| \`${m.code}\` | ${m.specialty.toUpperCase()} | ${m.category} | ${m.timed ? 'Yes' : 'No'} | ${m.typicalMinutes} | ${m.description} |`,
    );
  }
  return lines.join('\n');
}

export function formatPosMarkdown(matches) {
  if (matches.length === 0) return 'No matching Place of Service (POS) codes found.';
  const lines = [
    '# CMS Place of Service (POS) Lookup',
    '',
    '| POS | Name | Notes |',
    '| :---: | --- | --- |',
  ];
  for (const m of matches) {
    lines.push(`| \`${m.code}\` | ${m.name} | ${m.notes} |`);
  }
  return lines.join('\n');
}
