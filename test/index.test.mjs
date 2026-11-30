import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  computeNpiCheckDigit,
  validateNpi,
  validateNpiBatch,
  lookupCpt,
  lookupPos,
  parseCsv,
  serializeCsv,
  deidentifyCsv,
} from '../src/index.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const CLI = path.join(ROOT, 'bin', 'cli.mjs');

describe('CMS NPI Luhn validation (80840 prefix)', () => {
  it('validates official CMS test NPI 1234567893 and valid NPI 1245319599', () => {
    const r1 = validateNpi('1234567893');
    assert.equal(r1.valid, true);
    assert.equal(r1.checkDigitExpected, 3);
    assert.equal(r1.checkDigitActual, 3);
    assert.equal(r1.prefixedPayload, '808401234567893');

    const r2 = validateNpi('1245319599');
    assert.equal(r2.valid, true);
    assert.equal(r2.checkDigitExpected, 9);

    // Leading digit 2 is also valid under CMS standard
    const check2 = computeNpiCheckDigit('200000001');
    const r3 = validateNpi(`200000001${check2}`);
    assert.equal(r3.valid, true);
  });

  it('rejects bad check digits, non-1/2 leading digits, and malformed inputs', () => {
    const badCheck = validateNpi('1234567890');
    assert.equal(badCheck.valid, false);
    assert.equal(badCheck.luhnValid, false);
    assert.equal(badCheck.checkDigitExpected, 3);

    const badPrefix = validateNpi(`323456789${computeNpiCheckDigit('323456789')}`);
    assert.equal(badPrefix.valid, false);
    assert.equal(badPrefix.prefixValid, false);
    assert.equal(badPrefix.luhnValid, true);

    assert.equal(validateNpi('12345').valid, false);
    assert.equal(validateNpi('123456789X').valid, false);
  });

  it('normalizes whitespace/hyphens and validates batches', () => {
    const batch = validateNpiBatch(['123-456-7893', '1245319599', '1234567899']);
    assert.equal(batch.total, 3);
    assert.equal(batch.validCount, 2);
    assert.equal(batch.invalidCount, 1);
  });
});

describe('Offline CPT & POS lookups', () => {
  it('finds exact CPT codes across BH, PT, OT, and SLP specialties', () => {
    const bh = lookupCpt('90837');
    assert.equal(bh.length, 1);
    assert.equal(bh[0].specialty, 'bh');
    assert.match(bh[0].description, /60 minutes/i);

    const pt = lookupCpt('97110');
    assert.equal(pt.length, 1);
    assert.equal(pt[0].specialty, 'pt');

    const ot = lookupCpt('97165');
    assert.equal(ot.length, 1);
    assert.equal(ot[0].specialty, 'ot');

    const slp = lookupCpt('92507');
    assert.equal(slp.length, 1);
    assert.equal(slp[0].specialty, 'slp');
  });

  it('filters CPT codes by specialty and keyword', () => {
    const ptEvals = lookupCpt('evaluation', { specialty: 'pt' });
    assert.ok(ptEvals.length >= 3);
    assert.ok(ptEvals.every((c) => c.specialty === 'pt'));

    const allSlp = lookupCpt('', { specialty: 'slp' });
    assert.ok(allSlp.length >= 6);
  });

  it('looks up CMS Place of Service (POS) codes including telehealth 02 and 10', () => {
    const pos10 = lookupPos('10');
    assert.equal(pos10.length, 1);
    assert.match(pos10[0].name, /Telehealth.*Home/i);

    const pos2 = lookupPos('2'); // auto-pads single digit
    assert.equal(pos2.length, 1);
    assert.equal(pos2[0].code, '02');

    const telehealth = lookupPos('telehealth');
    assert.equal(telehealth.length, 2);
  });
});

describe('HIPAA Safe Harbor CSV de-identifier', () => {
  it('strips PHI columns, assigns consistent CLIENT-001 IDs, generalizes dates, and scrubs inline PHI', () => {
    const sampleCsv = fs.readFileSync(path.join(ROOT, 'samples', 'practice_sessions_phi.csv'), 'utf8');
    const res = deidentifyCsv(sampleCsv);

    assert.equal(res.summary.rowsProcessed, 4);
    // Rows 1 and 2 are the same patient (Jane Synthetic Doe) -> 3 unique clients
    assert.equal(res.summary.uniqueClients, 3);
    assert.equal(res.rows[0][0], 'CLIENT-001');
    assert.equal(res.rows[1][0], 'CLIENT-001');
    assert.equal(res.rows[2][0], 'CLIENT-002');
    assert.equal(res.rows[3][0], 'CLIENT-003');

    // PHI columns must not appear in output headers
    for (const forbidden of ['patient_name', 'dob', 'member_id', 'street_address', 'phone', 'email']) {
      assert.ok(!res.headers.includes(forbidden), `Expected ${forbidden} to be stripped`);
    }

    // Output CSV must not contain any direct patient identifiers
    for (const leaked of [
      'Jane Synthetic Doe',
      'Marcus Fictional Lee',
      'Elena Sample Patel',
      '1988-04-12',
      '11/29/1975',
      'BCBS-9928174',
      '142 Maple Ave',
      '555-234-8910',
      'elena.patel@example.net',
    ]) {
      assert.ok(!res.csv.includes(leaked), `Found leaked PHI "${leaked}" in de-identified CSV`);
    }

    // Non-PHI billing data must be preserved
    assert.ok(res.csv.includes('90837'));
    assert.ok(res.csv.includes('185.00'));
    assert.ok(res.csv.includes('1234567893'));

    // Service dates generalized to year under default strict Safe Harbor policy
    assert.equal(res.summary.datesGeneralized, 4);
    assert.equal(res.rows[0][1], '2026');

    // Inline phone, DOB, email scrubbed from notes
    assert.equal(res.summary.inlinePhiScrubbed, 3);
    assert.match(res.csv, /\[REDACTED_PHONE\]/);
    assert.match(res.csv, /\[REDACTED_DOB\]/);
    assert.match(res.csv, /\[REDACTED_EMAIL\]/);
  });

  it('supports mask mode, month datePolicy, and custom phiColumns', () => {
    const csv = 'service_date,patient_name,custom_tag,cpt_code,fee\n2026-08-15,Alex Test,SECRET-99,90834,150\n';
    const res = deidentifyCsv(csv, {
      mode: 'mask',
      datePolicy: 'month',
      idPrefix: 'PT',
      phiColumns: ['custom_tag'],
    });
    assert.equal(res.rows[0][0], 'PT-001');
    assert.equal(res.rows[0][1], '2026-08');
    assert.equal(res.rows[0][2], 'PT-001');
    assert.equal(res.rows[0][3], '[REDACTED_CUSTOM_PHI]');
    assert.equal(res.rows[0][4], '90834');
  });

  it('round-trips quoted CSV fields with embedded commas and quotes', () => {
    const rows = [
      ['a', 'b'],
      ['hello, "world"', 'plain'],
    ];
    const encoded = serializeCsv(rows);
    const decoded = parseCsv(encoded);
    assert.deepEqual(decoded, rows);
  });
});

describe('CLI integration', () => {
  it('runs npi, cpt, pos, and deidentify subcommands end-to-end', () => {
    const npiOut = execFileSync(process.execPath, [CLI, 'npi', '1234567893', '--format', 'json'], {
      encoding: 'utf8',
    });
    assert.equal(JSON.parse(npiOut).valid, true);

    const cptOut = execFileSync(process.execPath, [CLI, 'cpt', '90837', '--format', 'json'], {
      encoding: 'utf8',
    });
    assert.equal(JSON.parse(cptOut)[0].code, '90837');

    const deidOut = execFileSync(
      process.execPath,
      [CLI, 'deidentify', path.join(ROOT, 'samples', 'practice_sessions_phi.csv')],
      { encoding: 'utf8' },
    );
    assert.match(deidOut, /^client_id,service_date,provider_npi/);
    assert.ok(!deidOut.includes('Jane Synthetic Doe'));
  });
});
