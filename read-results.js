
require('dotenv').config();

const fs = require('fs');
const readline = require('readline');
const Groq = require('groq-sdk');

const {
  getIssue,
  getIssueRequirements,
  addComment,
  createBug,
  linkBug
} = require('./jira-integration');

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY
});

const ISSUE_KEY = 'KAN-4';
const SAVED_CASES_FILE = './generated-test-cases.json';

// Extract individual Playwright test results
function extractTests(suites) {
  let tests = [];

  for (const suite of suites || []) {
    for (const spec of suite.specs || []) {
      for (const test of spec.tests || []) {
        tests.push({
          testCase: spec.title,
          browser: test.projectName || 'Unknown',
          status: test.status,
          results: (test.results || []).map(r => ({
            status: r.status,
            error: r.error?.message || null
          }))
        });
      }
    }

    tests = tests.concat(extractTests(suite.suites));
  }

  return tests;
}

// Ask user for approval
function askApproval(question) {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
  });

  return new Promise(resolve => {
    rl.question(question, answer => {
      rl.close();
      resolve(answer.trim().toLowerCase() === 'yes');
    });
  });
}

// Read previously approved AI-generated test cases
function getSavedTestCases() {
  if (!fs.existsSync(SAVED_CASES_FILE)) {
    return [];
  }

  try {
    const saved = JSON.parse(
      fs.readFileSync(SAVED_CASES_FILE, 'utf8')
    );

    return Array.isArray(saved.testCases) ? saved.testCases : [];
  } catch {
    return [];
  }
}

// Create a simple comparable version of a test title
function normalizeTitle(title) {
  return String(title || '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');
}

// Check whether a proposed case is already covered
function isDuplicate(candidate, existingCases, existingTestCode) {
  const candidateTitle = normalizeTitle(candidate.title);

  if (!candidateTitle) return true;

  // Compare with previously saved AI cases
  const savedDuplicate = existingCases.some(existing => {
    const existingTitle = normalizeTitle(existing.title);

    return existingTitle === candidateTitle ||
      (existingTitle.length > 8 &&
       candidateTitle.includes(existingTitle)) ||
      (candidateTitle.length > 8 &&
       existingTitle.includes(candidateTitle));
  });

  if (savedDuplicate) return true;

  // Avoid proposing features that this practice website does not have
  const candidateText = [
    candidate.title,
    candidate.description,
    ...(candidate.steps || []),
    candidate.expectedResult
  ].join(' ').toLowerCase();

  const unsupportedFeatures = [
    'about page',
    'contact page',
    'about link',
    'contact link',
    'home navigation link',
    'login button',
    'sign up button',
    'registration form'
  ];

  if (unsupportedFeatures.some(feature =>
    candidateText.includes(feature)
  )) {
    return true;
  }

  // Avoid repeating test cases already implemented in Playwright
  const implementedTitles = [
    'homepage loads',
    'ab testing',
    'add element',
    'delete button',
    'invalid url',
    '404',
    'back and forward',
    'browser back',
    'browser forward'
  ];

  if (implementedTitles.some(feature =>
    candidateText.includes(feature)
  )) {
    return true;
  }

  // Also compare with the existing test source code
  const code = existingTestCode.toLowerCase();

  const codeKeywords = [
    'goback',
    'goforward',
    'addbutton',
    'deletebutton',
    '404'
  ];

  if (codeKeywords.some(keyword =>
    candidateText.includes(keyword) && code.includes(keyword)
  )) {
    return true;
  }

  return false;
}

// Generate additional test cases from Jira requirements
async function generateTestCases() {
  console.log('\n===== AI TEST CASE GENERATION =====');

  const issue = await getIssueRequirements(ISSUE_KEY);

  console.log('\nJira Ticket:', issue.key);
  console.log('Requirements:', issue.description);

  const savedCases = getSavedTestCases();

  const testFiles = [
    './tests/kan-4.spec.js',
    './tests/generated.spec.js'
  ];

  const existingTestCode = testFiles
    .filter(file => fs.existsSync(file))
    .map(file => fs.readFileSync(file, 'utf8'))
    .join('\n');

  console.log('\nPreviously approved AI cases:', savedCases.length);
  console.log('Checking existing Playwright tests...');
  console.log('\nSending requirements to Groq AI...\n');

  const response = await groq.chat.completions.create({
    model: 'openai/gpt-oss-120b',
    messages: [
      {
        role: 'system',
        content: `You are an experienced software QA test designer.

Generate ONLY additional test cases that are useful, new and executable.

Return ONLY valid JSON in this format:
{
  "testCases": [
    {
      "id": "TC-NEW-01",
      "title": "Short test case title",
      "description": "What is being tested",
      "preconditions": "Required setup",
      "steps": ["Step 1", "Step 2"],
      "expectedResult": "Expected behaviour",
      "priority": "High"
    }
  ]
}

IMPORTANT WEBSITE INFORMATION:
The actual practice website is https://the-internet.herokuapp.com/

Available features include:
- Homepage
- A/B Testing page
- Add/Remove Elements page
- Add Element button
- Delete button
- Invalid URL error page
- Browser navigation between available pages

The website does NOT have:
- About page or About navigation link
- Contact page or Contact navigation link
- Login or registration functionality

RULES:
1. Read all existing test cases before generating new ones.
2. Do not repeat existing test coverage.
3. Do not invent website pages, buttons or features.
4. Do not generate About or Contact page tests.
5. Do not repeat homepage, A/B Testing, Add/Remove, invalid URL or browser back/forward tests if already covered.
6. Generate a maximum of 5 genuinely new test cases.
7. If no useful new test cases remain, return:
   {"testCases":[]}
8. Use simple steps and clear expected results.
9. Generate unique IDs.
10. Do not return explanations outside the JSON.`
      },
      {
        role: 'user',
        content: `JIRA TICKET:
${JSON.stringify(issue, null, 2)}

PREVIOUSLY APPROVED AI TEST CASES:
${JSON.stringify(savedCases, null, 2)}

CURRENT PLAYWRIGHT TEST CODE:
${existingTestCode}

Generate only additional test cases that are not already covered.`
      }
    ],
    temperature: 0.1,
    response_format: { type: 'json_object' }
  });

  const result = JSON.parse(
    response.choices[0].message.content
  );

  const generatedCases = Array.isArray(result.testCases)
    ? result.testCases
    : [];

  const newCases = generatedCases.filter(candidate =>
    !isDuplicate(candidate, savedCases, existingTestCode)
  );

  if (newCases.length === 0) {
    console.log('\nNo new applicable test cases found.');
    console.log('Existing test cases already cover the available features.');
    return;
  }

  // Assign unique IDs
  const startNumber = savedCases.length + 1;

  newCases.forEach((testCase, index) => {
    testCase.id = `TC-NEW-${String(startNumber + index).padStart(2, '0')}`;
  });

  console.log('\n===== NEW AI-GENERATED TEST CASES =====\n');
  console.log(JSON.stringify(newCases, null, 2));

  const approved = await askApproval(
    '\nDo you approve saving these new test cases? (yes/no): '
  );

  if (approved) {
    const allCases = [...savedCases, ...newCases];

    fs.writeFileSync(
      SAVED_CASES_FILE,
      JSON.stringify({
        jiraTicket: issue.key,
        generatedAt: new Date().toISOString(),
        testCases: allCases
      }, null, 2)
    );

    console.log('\nSUCCESS! New approved test cases saved.');
    console.log('File:', SAVED_CASES_FILE);
    console.log('Total saved cases:', allCases.length);
  } else {
    console.log('\nTest cases rejected. Existing saved cases were preserved.');
  }
}

// Identify application failures using Groq
async function detectBugs(failedTests) {
  if (failedTests.length === 0) {
    console.log('\nNo failed tests found. No bugs to investigate.');
    return [];
  }

  console.log('\nSending failed tests to Groq for bug investigation...\n');

  const response = await groq.chat.completions.create({
    model: 'openai/gpt-oss-120b',
    messages: [
      {
        role: 'system',
        content: `You are an experienced QA analyst.

Investigate the failed Playwright tests.

Return ONLY valid JSON:
{
  "bugs": [
    {
      "testCase": "test name",
      "classification": "APPLICATION_BUG or TEST_OR_ENVIRONMENT_ISSUE or INCONCLUSIVE",
      "reason": "evidence-based explanation",
      "summary": "short Jira bug title",
      "description": "detailed bug description"
    }
  ]
}

Only classify clear application defects as APPLICATION_BUG.
Do not invent errors.
Use INCONCLUSIVE when evidence is insufficient.
Never classify skipped tests as bugs.`
      },
      {
        role: 'user',
        content: JSON.stringify(failedTests)
      }
    ],
    temperature: 0.1,
    response_format: { type: 'json_object' }
  });

  const result = JSON.parse(
    response.choices[0].message.content
  );

  return Array.isArray(result.bugs) ? result.bugs : [];
}

// Create approved Jira bugs
async function processBugs(bugs) {
  const confirmedBugs = bugs.filter(
    bug => bug.classification === 'APPLICATION_BUG'
  );

  if (confirmedBugs.length === 0) {
    console.log('\nNo confirmed application bugs identified.');
    console.log('No Jira bugs will be created.');
    return;
  }

  for (const bug of confirmedBugs) {
    console.log('\n===== PROPOSED JIRA BUG =====');
    console.log('Test:', bug.testCase);
    console.log('Reason:', bug.reason);
    console.log('Summary:', bug.summary);
    console.log('Description:', bug.description);

    const approved = await askApproval(
      '\nCreate this Bug in Jira and link it to KAN-4? (yes/no): '
    );

    if (!approved) {
      console.log('Bug rejected. Nothing created.');
      continue;
    }

    const createdBug = await createBug(
      bug.summary,
      `Related test: ${bug.testCase}\n\nReason: ${bug.reason}\n\n${bug.description}`
    );

    console.log('\nJira Bug created:', createdBug.key);

    await linkBug(createdBug.key, ISSUE_KEY);

    console.log(`Bug ${createdBug.key} linked to ${ISSUE_KEY} successfully.`);
  }
}

// Analyse Playwright results and report to Jira
async function analyzeResults() {
  try {
    // Generate additional test cases
    await generateTestCases();

    // Read Playwright report
    const report = JSON.parse(
      fs.readFileSync('./results.json', 'utf8')
    );

    const stats = report.stats;

    const summary = {
      total: stats.expected + stats.unexpected + stats.skipped,
      passed: stats.expected,
      failed: stats.unexpected,
      skipped: stats.skipped
    };

    const individualTests = extractTests(report.suites);

    console.log('\n===== QA TEST SUMMARY =====');
    console.log(summary);

    console.log('\nSending results to Groq AI...\n');

    const response = await groq.chat.completions.create({
      model: 'openai/gpt-oss-120b',
      messages: [
        {
          role: 'system',
          content: `You are a QA testing analyst.
Analyse the supplied Playwright results.
Identify passed, failed and skipped tests.
Never treat skipped tests as passed.
Do not invent bugs.
Separate confirmed application failures from test or environment issues.
Give a concise professional QA report.`
        },
        {
          role: 'user',
          content: `QA Summary:
${JSON.stringify(summary)}

Individual Test Results:
${JSON.stringify(individualTests)}`
        }
      ],
      temperature: 0.3
    });

    const aiAnalysis = response.choices[0].message.content;

    console.log('\n===== GROQ AI ANALYSIS =====\n');
    console.log(aiAnalysis);

    const failedTests = individualTests.filter(test =>
      test.status === 'unexpected' ||
      test.results.some(result =>
        ['failed', 'timedOut', 'interrupted'].includes(result.status)
      )
    );

    const bugs = await detectBugs(failedTests);

    await processBugs(bugs);

    const issue = await getIssue(ISSUE_KEY);

    const commentText =
`QA TEST REPORT

Ticket: ${issue.key}
Summary: ${issue.fields.summary}

TEST RESULTS
Total: ${summary.total}
Passed: ${summary.passed}
Failed: ${summary.failed}
Skipped: ${summary.skipped}

GROQ AI ANALYSIS
${aiAnalysis}

Bug investigation:
${bugs.length} bug candidate(s) identified.

This report was generated by the Zero-Touch QA Agent.`;

    console.log('\n===== PROPOSED JIRA COMMENT =====\n');
    console.log(commentText);

    const approved = await askApproval(
      `\nDo you want to post this comment to ${ISSUE_KEY}? (yes/no): `
    );

    if (approved) {
      const result = await addComment(ISSUE_KEY, commentText);

      console.log('\nSUCCESS! Jira comment posted.');
      console.log('Comment ID:', result.id);
    } else {
      console.log('\nComment not posted. Your approval was not given.');
    }

  } catch (error) {
    console.error('\nQA workflow error:', error.message);
  }
}

analyzeResults();
