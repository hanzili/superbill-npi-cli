#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import {
  validateNpi,
  validateNpiBatch,
  computeNpiCheckDigit,
  lookupCpt,
  lookupPos,
  MODIFIER_CODES,
  deidentifyCsv,
  formatNpiMarkdown,
  formatCptMarkdown,
  formatPosMarkdown,
} from '../src/index.mjs';

const VERSION = '1.0.0';

function printHelp() {
  console.log(`superbill-npi v${VERSION}
Zero-dependency, 100% local CLI for CMS NPI validation, offline CPT/POS lookup, and HIPAA Safe Harbor CSV de-identification.

USAGE:
  superbill-npi <command> [arguments] [options]

COMMANDS:
  npi <npi...>             Validate one or more 10-digit CMS NPI-1/NPI-2 numbers (80840 Luhn check)
  npi-checkdigit <9digits> Compute the CMS Luhn check digit for a 9-digit NPI base
  cpt [query]              Search offline Behavioral Health / PT / OT / SLP CPT codes
  pos [query]              Search offline CMS Place of Service (POS) codes
  modifiers                List common superbill & telehealth modifiers (95, GT, GP, GO, GN, ...)
  deidentify <input.csv>   HIPAA Safe Harbor CSV de-identifier for local bookkeeping (CLIENT-001...)

OPTIONS:
  --specialty <bh|pt|ot|slp>       Filter CPT lookup by specialty
  --format <markdown|json|csv>     Output format (default: markdown, or csv for deidentify)
  -o, --output <path>              Write output to file
  --mode <drop|mask>               De-identification mode: drop PHI columns (default) or mask in-place
  --date-policy <year|month|keep>  Service date handling (default: year per HIPAA Safe Harbor)
  --id-prefix <str>                Anonymous client ID prefix (default: CLIENT)
  --phi-columns <csv>              Additional comma-separated column names to strip as PHI
  --keep-columns <csv>             Comma-separated column names to explicitly preserve
  --summary-json <path>            Write de-identification audit summary JSON (contains zero PHI)
  --map-out <path>                 Write local-only client crosswalk JSON (NEVER upload or share!)
  -h, --help                       Show help
  -v, --version                    Show version

EXAMPLES:
  superbill-npi npi 1234567893 1245319599 1234567890
  superbill-npi cpt 90837
  superbill-npi cpt --specialty pt
  superbill-npi pos telehealth
  superbill-npi deidentify samples/practice_sessions_phi.csv -o out/bookkeeping_clean.csv`);
}

function parseFlags(argv) {
  const flags = {};
  const positionals = [];
  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i];
    if (token === '-h' || token === '--help') {
      flags.help = true;
    } else if (token === '-v' || token === '--version') {
      flags.version = true;
    } else if (token === '-o' || token === '--output') {
      flags.output = argv[++i];
    } else if (token.startsWith('--no-')) {
      flags[token.slice(5)] = false;
    } else if (token.startsWith('--')) {
      const eqIdx = token.indexOf('=');
      if (eqIdx !== -1) {
        flags[token.slice(2, eqIdx)] = token.slice(eqIdx + 1);
      } else {
        const key = token.slice(2);
        const next = argv[i + 1];
        if (next === undefined || next.startsWith('--')) {
          flags[key] = true;
        } else {
          flags[key] = next;
          i += 1;
        }
      }
    } else {
      positionals.push(token);
    }
  }
  return { flags, positionals };
}

function writeOut(content, outputPath) {
  if (outputPath) {
    const resolved = path.resolve(outputPath);
    fs.mkdirSync(path.dirname(resolved), { recursive: true });
    fs.writeFileSync(resolved, content, 'utf8');
  } else {
    process.stdout.write(content);
  }
}

export function runCli(argv = process.argv.slice(2)) {
  if (argv.length === 0 || argv[0] === '-h' || argv[0] === '--help' || argv[0] === 'help') {
    printHelp();
    return 0;
  }
  if (argv[0] === '-v' || argv[0] === '--version') {
    console.log(VERSION);
    return 0;
  }

  const command = argv[0].toLowerCase();
  const { flags, positionals } = parseFlags(argv.slice(1));
  if (flags.help) {
    printHelp();
    return 0;
  }

  try {
    if (command === 'npi') {
      let inputs = [...positionals];
      if (flags.file) {
        const raw = fs.readFileSync(path.resolve(flags.file), 'utf8');
        inputs = inputs.concat(
          raw
            .split(/[\r\n,;\s]+/)
            .map((s) => s.trim())
            .filter(Boolean),
        );
      }
      if (inputs.length === 0) {
        throw new Error('Provide at least one 10-digit NPI or --file <path>.');
      }
      const result = inputs.length === 1 ? validateNpi(inputs[0]) : validateNpiBatch(inputs);
      const format = (flags.format || 'markdown').toLowerCase();
      const rendered =
        format === 'json' ? `${JSON.stringify(result, null, 2)}\n` : `${formatNpiMarkdown(result)}\n`;
      writeOut(rendered, flags.output);

      const allValid = inputs.length === 1 ? result.valid : result.invalidCount === 0;
      return allValid ? 0 : 2;
    }

    if (command === 'npi-checkdigit') {
      if (!positionals[0]) {
        throw new Error('Provide 9 numeric digits. Example: superbill-npi npi-checkdigit 123456789');
      }
      const checkDigit = computeNpiCheckDigit(positionals[0]);
      const fullNpi = `${positionals[0].replace(/[\s-]/g, '')}${checkDigit}`;
      const payload = { base9: positionals[0].replace(/[\s-]/g, ''), checkDigit, npi: fullNpi };
      const format = (flags.format || 'markdown').toLowerCase();
      const rendered =
        format === 'json'
          ? `${JSON.stringify(payload, null, 2)}\n`
          : `Check Digit: ${checkDigit} | Full NPI: ${fullNpi}\n`;
      writeOut(rendered, flags.output);
      return 0;
    }

    if (command === 'cpt') {
      const query = positionals.join(' ');
      const matches = lookupCpt(query, { specialty: flags.specialty || null });
      const format = (flags.format || 'markdown').toLowerCase();
      const rendered =
        format === 'json' ? `${JSON.stringify(matches, null, 2)}\n` : `${formatCptMarkdown(matches)}\n`;
      writeOut(rendered, flags.output);
      return 0;
    }

    if (command === 'pos') {
      const query = positionals.join(' ');
      const matches = lookupPos(query);
      const format = (flags.format || 'markdown').toLowerCase();
      const rendered =
        format === 'json' ? `${JSON.stringify(matches, null, 2)}\n` : `${formatPosMarkdown(matches)}\n`;
      writeOut(rendered, flags.output);
      return 0;
    }

    if (command === 'modifiers') {
      const format = (flags.format || 'markdown').toLowerCase();
      if (format === 'json') {
        writeOut(`${JSON.stringify(MODIFIER_CODES, null, 2)}\n`, flags.output);
      } else {
        const lines = [
          '# Common Superbill & Telehealth Modifiers',
          '',
          '| Modifier | Description |',
          '| :---: | --- |',
          ...MODIFIER_CODES.map((m) => `| \`${m.code}\` | ${m.description} |`),
        ];
        writeOut(`${lines.join('\n')}\n`, flags.output);
      }
      return 0;
    }

    if (command === 'deidentify') {
      const inputPath = positionals[0] || flags.input;
      if (!inputPath) {
        throw new Error('Provide an input CSV file. Example: superbill-npi deidentify samples/practice_sessions_phi.csv');
      }
      const csvText = fs.readFileSync(path.resolve(inputPath), 'utf8');
      const phiColumns = flags['phi-columns']
        ? String(flags['phi-columns'])
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean)
        : [];
      const keepColumns = flags['keep-columns']
        ? String(flags['keep-columns'])
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean)
        : [];

      const res = deidentifyCsv(csvText, {
        idPrefix: flags['id-prefix'] || 'CLIENT',
        mode: flags.mode || 'drop',
        datePolicy: flags['date-policy'] || 'year',
        phiColumns,
        keepColumns,
        scrubFreeText: flags['scrub-free-text'] !== false,
      });

      const format = (flags.format || 'csv').toLowerCase();
      if (format === 'json') {
        // Never leak crosswalk into stdout JSON
        writeOut(`${JSON.stringify({ headers: res.headers, rows: res.rows, summary: res.summary }, null, 2)}\n`, flags.output);
      } else {
        writeOut(res.csv, flags.output);
      }

      if (flags['summary-json']) {
        const sumPath = path.resolve(flags['summary-json']);
        fs.mkdirSync(path.dirname(sumPath), { recursive: true });
        fs.writeFileSync(sumPath, `${JSON.stringify(res.summary, null, 2)}\n`, 'utf8');
      }

      if (flags['map-out']) {
        const mapPath = path.resolve(flags['map-out']);
        fs.mkdirSync(path.dirname(mapPath), { recursive: true });
        fs.writeFileSync(mapPath, `${JSON.stringify(res.clientCrosswalk, null, 2)}\n`, 'utf8');
      }

      return 0;
    }

    throw new Error(`Unknown command "${command}". Run "superbill-npi --help" for usage.`);
  } catch (err) {
    console.error(`Error: ${err.message}`);
    return 1;
  }
}

const isDirectRun = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname);
if (isDirectRun) {
  process.exitCode = runCli();
}
