/**
 * JEE PRO - Auto Data Generator (ES Module version)
 * ================================================
 * Vite/React projects ke liye - ES module syntax use kiya hai.
 *
 * USAGE:
 *   node generate_data.js
 *
 * PDF NAMING FORMAT:
 *   ch 1 phy pyq.pdf      -> Physics Ch 1 PYQ
 *   ch 1 phy dpp.pdf      -> Physics Ch 1 DPP
 *   ch 1 phy ncert.pdf    -> Physics Ch 1 NCERT
 *   ch 1 phy notes.pdf    -> Physics Ch 1 Notes
 *   ch 1 phy sheet.pdf    -> Physics Ch 1 Sheet
 *   ch 1 phy exemplar.pdf -> Physics Ch 1 Exemplar
 *   ch 2 chem pyq.pdf     -> Chemistry Ch 2 PYQ
 *   phy pyq book.pdf      -> Physics Full PYQ Book
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PDF_FOLDER = path.join(__dirname, 'public', 'pdfs');
const OUTPUT_FILE = path.join(__dirname, 'src', 'data.js');

// Chapter names (NCERT based)
const CHAPTER_NAMES = {
  '11': {
    Physics: [
      '1. Physical World', '2. Units and Measurements', '3. Motion in a Straight Line',
      '4. Motion in a Plane', '5. Laws of Motion', '6. Work, Energy and Power',
      '7. System of Particles & Rotational Motion', '8. Gravitation',
      '9. Mechanical Properties of Solids', '10. Mechanical Properties of Fluids',
      '11. Thermal Properties of Matter', '12. Thermodynamics', '13. Kinetic Theory',
      '14. Oscillations', '15. Waves'
    ],
    Chemistry: [
      '1. Some Basic Concepts of Chemistry', '2. Structure of Atom',
      '3. Classification of Elements', '4. Chemical Bonding', '5. States of Matter',
      '6. Thermodynamics', '7. Equilibrium', '8. Redox Reactions', '9. Hydrogen',
      '10. s-Block Elements', '11. p-Block Elements',
      '12. Organic Chemistry Basic Principles', '13. Hydrocarbons',
      '14. Environmental Chemistry'
    ],
    Mathematics: [
      '1. Sets', '2. Relations and Functions', '3. Trigonometric Functions',
      '4. Mathematical Induction', '5. Complex Numbers', '6. Linear Inequalities',
      '7. Permutations and Combinations', '8. Binomial Theorem',
      '9. Sequences and Series', '10. Straight Lines', '11. Conic Sections',
      '12. Introduction to 3D Geometry', '13. Limits and Derivatives',
      '14. Mathematical Reasoning', '15. Statistics', '16. Probability'
    ]
  },
  '12': {
    Physics: [
      '1. Electric Charges and Fields', '2. Electrostatic Potential',
      '3. Current Electricity', '4. Moving Charges and Magnetism',
      '5. Magnetism and Matter', '6. Electromagnetic Induction',
      '7. Alternating Current', '8. Electromagnetic Waves', '9. Ray Optics',
      '10. Wave Optics', '11. Dual Nature of Radiation', '12. Atoms',
      '13. Nuclei', '14. Semiconductor Electronics'
    ],
    Chemistry: [
      '1. The Solid State', '2. Solutions', '3. Electrochemistry',
      '4. Chemical Kinetics', '5. Surface Chemistry',
      '6. General Principles of Isolation', '7. p-Block Elements',
      '8. d and f Block Elements', '9. Coordination Compounds',
      '10. Haloalkanes', '11. Alcohols, Phenols', '12. Aldehydes, Ketones',
      '13. Amines', '14. Biomolecules'
    ],
    Mathematics: [
      '1. Relations and Functions', '2. Inverse Trigonometric Functions',
      '3. Matrices', '4. Determinants', '5. Continuity and Differentiability',
      '6. Application of Derivatives', '7. Integrals', '8. Application of Integrals',
      '9. Differential Equations', '10. Vector Algebra',
      '11. Three Dimensional Geometry', '12. Linear Programming', '13. Probability'
    ]
  }
};

function detectSubject(filename) {
  const f = filename.toLowerCase();
  // Standard subjects (explicit)
  if (f.includes('phy') || f.includes('physics')) return 'Physics';
  if (f.includes('chem') || f.includes('chemistry')) return 'Chemistry';
  if (f.includes('math') || f.includes('maths') || f.includes('mathematics')) return 'Mathematics';
  
  // Chemistry organic/inorganic topics
  if (f.includes('ioc') || f.includes('goc') || f.includes(' oc') || f.includes('isomerism') || f.includes('hydrocarbon')) return 'Chemistry';
  if (f.includes('p-block') || f.includes('s-block') || f.includes('d-block') || f.includes('coordination')) return 'Chemistry';
  if (f.includes('solid state') || f.includes('solution') || f.includes('electrochem') || f.includes('kinetics')) return 'Chemistry';
  if (f.includes('biomolecule') || f.includes('amine') || f.includes('alcohol') || f.includes('aldehyde')) return 'Chemistry';
  if (f.includes('haloalkane') || f.includes('phenol') || f.includes('ketone')) return 'Chemistry';
  
  // Physics topics
  if (f.includes('kinematics') || f.includes('dynamics') || f.includes('optics') || f.includes('mechanics')) return 'Physics';
  if (f.includes('motion') || f.includes('force') || f.includes('energy') || f.includes('gravitation')) return 'Physics';
  if (f.includes('electric') || f.includes('magnet') || f.includes('wave') || f.includes('thermodynam')) return 'Physics';
  if (f.includes('rotation') || f.includes('oscillation') || f.includes('fluid') || f.includes('elastic')) return 'Physics';
  if (f.includes('atom') || f.includes('nuclei') || f.includes('semiconductor') || f.includes('em wave')) return 'Physics';
  if (f.includes('ray') || f.includes('dual nature') || f.includes('alternating') || f.includes('induction')) return 'Physics';
  
  // Maths topics
  if (f.includes('calculus') || f.includes('trigonometry') || f.includes('algebra') || f.includes('geometry')) return 'Mathematics';
  if (f.includes('permutation') || f.includes('combination') || f.includes('binomial')) return 'Mathematics';
  if (f.includes('matrix') || f.includes('determinant') || f.includes('vector')) return 'Mathematics';
  if (f.includes('probability') || f.includes('statistics') || f.includes('sequence')) return 'Mathematics';
  if (f.includes('limit') || f.includes('derivative') || f.includes('integral')) return 'Mathematics';
  if (f.includes('set') || f.includes('relation') || f.includes('function')) return 'Mathematics';
  if (f.includes('straight line') || f.includes('conic') || f.includes('3d')) return 'Mathematics';
  if (f.includes('linear programming') || f.includes('differential equation')) return 'Mathematics';
  
  return null;
}

function detectType(filename) {
  const f = filename.toLowerCase();
  // EAJEE Notes detection (must check before pyq_book because "eajee notes" contains "notes")
  if (f.includes('eajee') && (f.includes('note') || f.includes('notes'))) return 'eajee_notes';
  // Full book detection - ONLY if explicit "book"/"full"/"complete" keyword is present
  if ((f.includes('book') || f.includes('full') || f.includes('complete'))) {
    if (f.includes('pyq')) return 'pyq_book';
    if (f.includes('formula')) return 'pyq_book';
    if (f.includes('dpp')) return 'pyq_book';
    if (f.includes('notes') || f.includes('note')) return 'pyq_book';
  }
  // Regular PYQ (chapter-wise or topic-wise)
  if (f.includes('pyq')) return 'pyq';
  // Regular DPP (chapter-wise or topic-wise)
  if (f.includes('dpp')) return 'dpp';
  if (f.includes('notes') || f.includes('note')) return 'notes';
  if (f.includes('exemplar')) return 'exemplar';
  if (f.includes('sheet')) return 'sheet';
  if (f.includes('ncert')) return 'ncert';
  // Default: if has chapter pattern "ch <number>", treat as NCERT
  if (/ch\s*\d+/.test(f)) return 'ncert';
  // Default: if has "class Xth <subject> <number>" pattern, treat as NCERT
  if (/class\s*\d+\s*(?:th)?\s*(?:phy|chem|math|physics|chemistry|maths|mathematics)\s*\d+/.test(f)) return 'ncert';
  // Default: if has a chapter number at the end (e.g., "motion in a plane 1.pdf")
  if (/\s\d+\.pdf$/.test(f)) return 'ncert';
  return null;
}

// Detect teacher name from EAJEE notes filename
// Format: eajee notes <teacher> <subject>.pdf  OR  eajee <teacher> notes.pdf
function detectTeacher(filename) {
  // Remove known chemistry/physics/maths topic words that are NOT teacher names
  const topicWords = ['ioc', 'oc', 'goc', 'isomerism', 'hydrocarbon', 'p-block', 's-block', 'd-block',
    'coordination', 'kinematics', 'dynamics', 'optics', 'mechanics', 'calculus', 'trigonometry',
    'algebra', 'geometry', 'phy', 'physics', 'chem', 'chemistry', 'math', 'maths', 'mathematics',
    'block', 'organic', 'inorganic', 'physical'];
  
  let f = filename.toLowerCase().replace('.pdf', '').replace('eajee', '').replace('notes', '').replace('note', '').trim();
  // Remove topic words from the filename
  topicWords.forEach(word => {
    f = f.replace(new RegExp('\\b' + word + '\\b', 'g'), ' ');
  });
  f = f.replace(/\s+/g, ' ').trim();
  
  // Try to find teacher names (with variations)
  const teachers = [
    'tarun', 'faisal', 'saleem', 'rajesh', 'arvind', 'vineet', 'alakh', 'pw', 'mohit', 'aman',
    'om pandey', 'ompandey', 'pandey',     // IOC teacher
    'rohit aggarwal', 'rohitaggarwal', 'rohit agrawal', 'rohit', 'aggarwal', 'agrawal',  // OC teacher
    'r sir', 's sir', 'o sir', 'ra sir', 'sa sir'  // short forms
  ];
  for (const teacher of teachers) {
    if (f.includes(teacher)) {
      // Map short names to full names
      const teacherMap = {
        'pandey': 'Om Pandey Sir',
        'ompandey': 'Om Pandey Sir',
        'om pandey': 'Om Pandey Sir',
        'rohit aggarwal': 'Rohit Aggarwal Sir',
        'rohitaggarwal': 'Rohit Aggarwal Sir',
        'rohit agrawal': 'Rohit Aggarwal Sir',
        'aggarwal': 'Rohit Aggarwal Sir',
        'agrawal': 'Rohit Aggarwal Sir',
        'rohit': 'Rohit Aggarwal Sir',
        'o sir': 'Om Pandey Sir',
        'r sir': 'Rohit Aggarwal Sir'
      };
      const displayName = teacherMap[teacher] || (teacher.charAt(0).toUpperCase() + teacher.slice(1) + ' Sir');
      return displayName;
    }
  }
  // If no known teacher found, return cleaned filename as teacher name
  return f.split(' ').filter(w => w.length > 0).map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ').trim() || 'Teacher';
}

function detectClass(filename) {
  const f = filename.toLowerCase().replace(/\s/g, '');
  if (f.includes('class11') || f.includes('class11th') || f.includes('11th')) return '11';
  if (f.includes('class12') || f.includes('class12th') || f.includes('12th')) return '12';
  if (f.includes('11') || f.includes('class11')) return '11';
  if (f.includes('12') || f.includes('class12')) return '12';
  return '11';
}

function detectChapter(filename) {
  // Try pattern: "ch <number>" or "chapter <number>" or "ch<number>"
  let match = filename.toLowerCase().match(/ch(?:apter)?\s*(\d+)/);
  if (match) return parseInt(match[1]);
  
  // Try pattern: "class Xth <subject> <number>" (e.g., "class 12th chem 1.pdf")
  match = filename.toLowerCase().match(/class\s*\d+\s*(?:th)?\s*(?:phy|chem|math|physics|chemistry|maths|mathematics)\s*(\d+)/);
  if (match) return parseInt(match[1]);
  
  // Try pattern: just a number at the end of filename before .pdf
  match = filename.toLowerCase().match(/\s(\d+)\.pdf$/);
  if (match) return parseInt(match[1]);
  
  return null;
}

function initData() {
  const data = { '11': {}, '12': {} };
  for (const cls of Object.keys(data)) {
    for (const subject of ['Physics', 'Chemistry', 'Mathematics']) {
      data[cls][subject] = CHAPTER_NAMES[cls][subject].map(name => ({
        name,
        notes: '#', ncert: '#', exemplar: '#',
        dpp: '#', pyq: '#', sheet: '#'
      }));
    }
  }
  return data;
}

// EAJEE Notes structure - class wise + subject wise + teacher wise
function initEajeeData() {
  return {
    '11': { Physics: [], Chemistry: [], Mathematics: [] },
    '12': { Physics: [], Chemistry: [], Mathematics: [] }
  };
}

// PYQ & Sheets structure - topic-based (multiple per subject)
function initPyqSheetsData() {
  return {
    '11': { Physics: [], Chemistry: [], Mathematics: [] },
    '12': { Physics: [], Chemistry: [], Mathematics: [] }
  };
}

// Clean topic name from filename (remove type, subject, class, etc.)
function cleanTopicName(filename, cls, subject) {
  let f = filename.toLowerCase().replace('.pdf', '');
  
  // FIRST: Check if there's a chapter number - if yes, use actual chapter name!
  const chapterNum = detectChapter(filename);
  if (chapterNum && chapterNum >= 1 && chapterNum <= CHAPTER_NAMES[cls][subject].length) {
    const chapterName = CHAPTER_NAMES[cls][subject][chapterNum - 1];
    // Remove the "1. " prefix from chapter name
    return chapterName.replace(/^\d+\.\s*/, '');
  }
  
  // Remove type words
  f = f.replace(/\b(pyq|sheet|sheets|practice|dpp|notes|note|ncert|exemplar|book)\b/g, ' ');
  // Remove subject words
  f = f.replace(/\b(phy|physics|chem|chemistry|math|maths|mathematics)\b/g, ' ');
  // Remove class indicators
  f = f.replace(/\b(class|11th|12th|11|12)\b/g, ' ');
  // Remove "ch <number>" patterns
  f = f.replace(/ch\s*\d+/g, ' ');
  // Remove standalone numbers
  f = f.replace(/\b\d+\b/g, ' ');
  // Clean up
  f = f.replace(/[_-]/g, ' ').replace(/\s+/g, ' ').trim();
  // Capitalize each word
  const result = f.split(' ').filter(w => w.length > 0).map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ').trim();
  return result || 'General';
}

function main() {
  if (!fs.existsSync(PDF_FOLDER)) {
    console.log(`❌ Error: '${PDF_FOLDER}' folder nahi mila!`);
    console.log(`Pehle public/pdfs/ folder banao aur PDFs daalo.`);
    return;
  }

  const data = initData();
  const books = { '11': { Physics: [], Chemistry: [], Mathematics: [] },
                  '12': { Physics: [], Chemistry: [], Mathematics: [] } };
  const eajeeNotes = initEajeeData();
  const pyqSheets = initPyqSheetsData();

  let scanned = 0, matched = 0;
  const unmatched = [];

  console.log(`\n🔍 Scanning ${PDF_FOLDER}...`);
  console.log('='.repeat(60));

  const files = fs.readdirSync(PDF_FOLDER);
  for (const filename of files) {
    if (!filename.toLowerCase().endsWith('.pdf')) continue;

    scanned++;
    const subject = detectSubject(filename);
    const fileType = detectType(filename);
    const cls = detectClass(filename);
    const chapterNum = detectChapter(filename);

    if (!subject || !fileType) {
      unmatched.push(filename);
      continue;
    }

    // EAJEE Notes - separate collection
    if (fileType === 'eajee_notes') {
      const teacher = detectTeacher(filename);
      eajeeNotes[cls][subject].push({
        name: `EAJEE Notes - ${subject} (${teacher})`,
        file: filename, teacher, time: Date.now()
      });
      matched++;
      console.log(`  ✅ ${filename} -> Class ${cls} ${subject} EAJEE Notes (${teacher})`);
      continue;
    }

    // Full book
    if (fileType === 'pyq_book') {
      books[cls][subject].push({
        name: `Full Book - ${subject}`,
        file: filename
      });
      matched++;
      console.log(`  ✅ ${filename} -> Full Book - ${subject}`);
      continue;
    }

    // PYQ & Sheets - topic-based (NO chapter number needed!)
    if (fileType === 'pyq' || fileType === 'sheet') {
      const topic = cleanTopicName(filename, cls, subject);
      pyqSheets[cls][subject].push({
        name: `${topic} ${fileType.toUpperCase()}`,
        topic,
        type: fileType,
        file: filename,
        time: Date.now()
      });
      matched++;
      console.log(`  ✅ ${filename} -> Class ${cls} ${subject} | ${topic} ${fileType.toUpperCase()}`);
      continue;
    }

    // Chapter-wise (notes, ncert, exemplar, dpp)
    if (chapterNum && chapterNum >= 1 && chapterNum <= CHAPTER_NAMES[cls][subject].length) {
      const chIdx = chapterNum - 1;
      if (['notes', 'ncert', 'exemplar', 'dpp'].includes(fileType)) {
        data[cls][subject][chIdx][fileType] = filename;
        matched++;
        console.log(`  ✅ ${filename} -> Class ${cls} ${subject} Ch${chapterNum} ${fileType}`);
      } else {
        unmatched.push(filename);
      }
    } else {
      unmatched.push(filename);
    }
  }

  console.log('\n' + '='.repeat(60));
  console.log(`📊 Summary:`);
  console.log(`   Total PDFs scanned: ${scanned}`);
  console.log(`   Successfully matched: ${matched}`);
  console.log(`   Unmatched: ${unmatched.length}`);

  if (unmatched.length > 0) {
    console.log(`\n⚠️  Unmatched files (check naming format):`);
    unmatched.forEach(f => console.log(`   - ${f}`));
  }

  console.log(`\n📝 Generating ${OUTPUT_FILE}...`);

  // Make sure src folder exists
  const srcFolder = path.dirname(OUTPUT_FILE);
  if (!fs.existsSync(srcFolder)) fs.mkdirSync(srcFolder, { recursive: true });

  let jsContent = '// Auto-generated data.js - JEE PRO App\n';
  jsContent += '// Generated by generate_data.js script\n\n';
  jsContent += 'export const COURSE_DATA = ' + JSON.stringify(data, null, 2) + ';\n\n';
  jsContent += '// Full books (PYQ books, etc.)\n';
  jsContent += 'export const BOOKS_DATA = ' + JSON.stringify(books, null, 2) + ';\n\n';
  jsContent += '// EAJEE Notes (teacher-wise)\n';
  jsContent += 'export const EAJEE_NOTES = ' + JSON.stringify(eajeeNotes, null, 2) + ';\n\n';
  jsContent += '// PYQ & Sheets (topic-based, multiple per subject)\n';
  jsContent += 'export const PYQ_SHEETS_DATA = ' + JSON.stringify(pyqSheets, null, 2) + ';\n';

  fs.writeFileSync(OUTPUT_FILE, jsContent, 'utf-8');

  console.log(`\n✅ Success! ${OUTPUT_FILE} generated.`);

  console.log(`\n🎯 Total chapters with materials:`);
  for (const cls of Object.keys(data)) {
    for (const subject of Object.keys(data[cls])) {
      const withMaterials = data[cls][subject].filter(ch =>
        Object.entries(ch).some(([k, v]) => k !== 'name' && v !== '#')
      ).length;
      console.log(`   Class ${cls} ${subject}: ${withMaterials} chapters have materials`);
    }
  }

  console.log(`\n📒 PYQ & Sheets count:`);
  for (const cls of Object.keys(pyqSheets)) {
    for (const subject of Object.keys(pyqSheets[cls])) {
      console.log(`   Class ${cls} ${subject}: ${pyqSheets[cls][subject].length} PDFs`);
    }
  }

  console.log('\n📋 Next steps:');
  console.log('1. Check src/data.js (auto-generated)');
  console.log('2. Run: npm run dev  (to test)');
  console.log('3. Run: npm run build  (to deploy)');
}

main();
