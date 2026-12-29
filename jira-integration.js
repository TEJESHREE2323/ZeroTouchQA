
require('dotenv').config();

const auth = Buffer.from(
  `${process.env.JIRA_EMAIL}:${process.env.JIRA_API_TOKEN}`
).toString('base64');

const headers = {
  Authorization: `Basic ${auth}`,
  Accept: 'application/json',
  'Content-Type': 'application/json'
};

// Convert Jira description (ADF) into readable text
function extractText(content) {
  if (!Array.isArray(content)) return '';

  return content.map(item => {
    let text = item.text || '';

    if (item.content) {
      text += extractText(item.content);
    }

    return text;
  }).join(' ');
}

// Retrieve a Jira ticket
async function getIssue(issueKey) {
  const response = await fetch(
    `${process.env.JIRA_BASE_URL}/rest/api/3/issue/${issueKey}`,
    { headers }
  );

  if (!response.ok) {
    throw new Error(`Jira error: ${response.status}`);
  }

  return response.json();
}

// Get Jira requirements as readable text
async function getIssueRequirements(issueKey) {
  const issue = await getIssue(issueKey);

  return {
    key: issue.key,
    summary: issue.fields.summary,
    priority: issue.fields.priority?.name || 'Not specified',
    description: extractText(issue.fields.description?.content)
  };
}

// Post an approved comment
async function addComment(issueKey, commentText) {
  const response = await fetch(
    `${process.env.JIRA_BASE_URL}/rest/api/3/issue/${issueKey}/comment`,
    {
      method: 'POST',
      headers,
      body: JSON.stringify({
        body: {
          type: 'doc',
          version: 1,
          content: [{
            type: 'paragraph',
            content: [{ type: 'text', text: commentText }]
          }]
        }
      })
    }
  );

  if (!response.ok) {
    throw new Error(`Comment failed: ${response.status} ${await response.text()}`);
  }

  return response.json();
}

// Create a Jira Bug
async function createBug(summary, description) {
  const response = await fetch(
    `${process.env.JIRA_BASE_URL}/rest/api/3/issue`,
    {
      method: 'POST',
      headers,
      body: JSON.stringify({
        fields: {
          project: { key: 'KAN' },
          issuetype: { name: 'Bug' },
          summary,
          description: {
            type: 'doc',
            version: 1,
            content: [{
              type: 'paragraph',
              content: [{ type: 'text', text: description }]
            }]
          }
        }
      })
    }
  );

  if (!response.ok) {
    throw new Error(`Bug creation failed: ${response.status} ${await response.text()}`);
  }

  return response.json();
}

// Link a newly created Bug to its original ticket
async function linkBug(bugKey, originalKey) {
  const response = await fetch(
    `${process.env.JIRA_BASE_URL}/rest/api/3/issueLink`,
    {
      method: 'POST',
      headers,
      body: JSON.stringify({
        type: { name: 'Relates' },
        inwardIssue: { key: bugKey },
        outwardIssue: { key: originalKey }
      })
    }
  );

  if (!response.ok) {
    throw new Error(`Issue linking failed: ${response.status} ${await response.text()}`);
  }

  return true;
}

module.exports = {
  getIssue,
  getIssueRequirements,
  addComment,
  createBug,
  linkBug
};

// Test connection when run directly
if (require.main === module) {
  getIssueRequirements('KAN-4')
    .then(issue => {
      console.log('\n===== JIRA REQUIREMENTS =====');
      console.log('Ticket:', issue.key);
      console.log('Summary:', issue.summary);
      console.log('Priority:', issue.priority);
      console.log('Description:', issue.description);
      console.log('\nJira requirements retrieved successfully!');
    })
    .catch(error => console.error(error.message));
}
