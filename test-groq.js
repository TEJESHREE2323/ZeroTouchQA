require('dotenv').config();

const Groq = require('groq-sdk');

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY
});

async function testGroq() {
  try {
    console.log('Connecting to Groq AI...');

    const response = await groq.chat.completions.create({
      messages: [
        {
          role: 'user',
          content: 'Reply with: Groq AI connected successfully!'
        }
      ],
      model: 'openai/gpt-oss-120b'
    });

    console.log('\nGroq Response:');
    console.log(response.choices[0].message.content);

  } catch (error) {
    console.log('Groq connection failed:', error.message);
  }
}

testGroq();