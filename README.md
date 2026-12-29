# Zero-Touch QA – AI-Powered Software Testing Agent

## 1. Project Overview

Zero-Touch QA is an AI-powered software testing automation system that integrates Jira, Groq AI, and Playwright.

The system retrieves testing requirements from Jira, generates test cases using AI, executes automated browser tests, analyzes test results, and supports Jira bug reporting with human approval.

## 2. Key Features

- Jira ticket retrieval through REST API.
- AI-powered test case generation using Groq.
- Human approval before accepting generated test cases.
- Automated browser testing using Playwright.
- Cross-browser testing with Chromium, Firefox, and WebKit.
- Page Object Model (POM) architecture.
- Automatic test result collection in JSON format.
- AI-powered test result analysis.
- Classification of application bugs and test/environment issues.
- Human approval before Jira bug creation.
- Automatic Jira bug creation and linking.
- Automated QA report comments on Jira tickets.

## 3. Technologies Used

| Technology | Purpose |
|---|---|
| Node.js | Backend runtime |
| JavaScript | Application logic |
| Playwright | Browser automation |
| Groq AI | AI test generation and analysis |
| Jira REST API | Issue retrieval and bug reporting |
| dotenv | Environment configuration |
| JSON | Test cases and test reports |

## 4. Project Architecture

1. Jira Integration – Retrieves requirements from Jira.
2. AI Test Generation – Groq generates test cases from requirements.
3. Human Approval – User reviews generated test cases.
4. Test Execution – Playwright executes approved, implemented tests.
5. Result Collection – Results are saved in JSON format.
6. AI Analysis – Groq analyzes test results.
7. Bug Detection – Potential application defects are classified.
8. Jira Reporting – With human approval, bugs are created and linked to the original Jira ticket.

## 5. Project Structure

```text
ZeroTouchQA/
│
├── pages/
│   ├── HomePage.js
│   ├── AbTestPage.js
│   ├── AddRemoveElementsPage.js
│   └── ErrorPage.js
│
├── tests/
│   └── kan-4.spec.js
│
├── javascript/
│
├── generated-test-cases.json
├── jira-integration.js
├── read-results.js
├── playwright.config.js
├── package.json
├── package-lock.json
├── results.json
├── .gitignore
└── README.md
## 6. Installation and Setup

### Prerequisites
- Node.js
- npm
- Jira account with API access
- Groq API key

### Step 1: Clone the repository
git clone https://github.com/TEJESHREE2323/ZeroTouchQA.git
cd ZeroTouchQA

### Step 2: Install dependencies
npm install

### Step 3: Install Playwright browsers
npx playwright install

### Step 4: Configure environment variables

Create a .env file and add your own credentials:

JIRA_BASE_URL=your_jira_url
JIRA_EMAIL=your_jira_email
JIRA_API_TOKEN=your_jira_api_token
GROQ_API_KEY=your_groq_api_key

Never upload .env to GitHub.

## 7. Running the Project

Run automated tests:
npm test

Run AI result analysis:
npm run analyze

Run the complete QA workflow:
npm run qa

## 8. Browser Testing

Playwright supports:
- Chromium
- Firefox
- WebKit

The project uses the Page Object Model (POM).

## 9. Test Results

Latest recorded execution:

| Result | Count |
|---|---:|
| Total executions | 30 |
| Passed | 24 |
| Failed | 0 |
| Skipped | 6 |

Six executions were skipped because the practice website does not provide the required About and Contact navigation features.

Practice website: https://the-internet.herokuapp.com/

## 10. Jira Integration

The project supports:
- Retrieving Jira requirements.
- Posting QA report comments.
- Creating Bug issues with human approval.
- Linking bugs to original Jira issues.

Bug creation and linking were successfully tested using KAN-5 and KAN-4.

## 11. AI-Based Analysis

Groq AI is used for:
- Test-case generation.
- Test-result analysis.
- Potential defect classification.
- QA summaries and recommendations.

Human approval is required before important Jira actions.

Generated test cases are saved as JSON and are not automatically converted into Playwright scripts.

## 12. Future Enhancements

- Automatic conversion of approved test cases into executable scripts.
- Enhanced defect classification.
- More comprehensive test coverage.
- Automated test dashboards.

## 13. Conclusion

Zero-Touch QA combines AI and browser automation to support software quality assurance through requirement analysis, automated testing, result evaluation, and defect reporting with human approval.

## 14. GitHub Repository

https://github.com/TEJESHREE2323/ZeroTouchQA
