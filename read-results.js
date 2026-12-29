
require('dotenv').config();

const fs = require('fs');
const Groq = require('groq-sdk');

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY
});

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

async function analyzeResults() {
  try {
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

    console.log('\n===== INDIVIDUAL TEST RESULTS =====');
    console.log(JSON.stringify(individualTests, null, 2));

    console.log('\nSending complete results to Groq AI...\n');

    const response = await groq.chat.completions.create({
      model: 'openai/gpt-oss-120b',
      messages: [
        {
          role: 'system',
          content: `You are a QA testing analyst.
Analyse the supplied Playwright summary and individual test results.
Identify passed, failed and skipped test cases.
Never treat skipped tests as passed.
Do not invent bugs.
Separate confirmed application failures from test or environment issues.
Recommend practical next steps.`
        },
        {
          role: 'user',
          content: `QA Summary:\n${JSON.stringify(summary)}\n\nIndividual Test Results:\n${JSON.stringify(individualTests)}`
        }
      ],
      temperature: 0.3
    });

    console.log('\n===== GROQ AI ANALYSIS =====\n');
    console.log(response.choices[0].message.content);

  } catch (error) {
    console.error('Error:', error.message);
  }
}

analyzeResults();
