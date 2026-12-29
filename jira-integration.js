
require('dotenv').config();

const auth = Buffer.from(
  `${process.env.JIRA_EMAIL}:${process.env.JIRA_API_TOKEN}`
).toString('base64');

const headers = {
  Authorization: `Basic ${auth}`,
  Accept: 'application/json',
  'Content-Type': 'application/json'
};

async function getIssue(issueKey) {
  const response = await fetch(
    `${process.env.JIRA_BASE_URL}/rest/api/3/issue/${issueKey}`,
    { headers }
  );

  if (!response.ok) {
    throw new Error(`Jira error: ${response.status}`);
  }

  return await response.json();
}

async function testConnection() {
  try {
    const issue = await getIssue('KAN-4');

    console.log('\n===== JIRA TICKET DETAILS =====');
    console.log('Ticket:', issue.key);
    console.log('Summary:', issue.fields.summary);
    console.log('Priority:', issue.fields.priority?.name);
    console.log('Status:', issue.fields.status?.name);
    console.log('\nJira integration is working!');
  } catch (error) {
    console.error('Jira connection failed:', error.message);
  }
}

testConnection();
