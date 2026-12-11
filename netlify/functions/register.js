const {
  saveRegistration,
  sendEmail,
  parseRequestBody,
  escapeHtml,
  createRegistrationCsv
} = require('./shared');

exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') {
    return {
      statusCode: 405,
      body: JSON.stringify({ error: 'Method not allowed' })
    };
  }

  try {
    const data = parseRequestBody(event.body, event.headers && event.headers['content-type']);

    if (!data.username || !data.dob || !data.grade || !data.parent_name || !data.parent_contact || !data.parent_email || !data.password) {
      return {
        statusCode: 400,
        body: JSON.stringify({ error: 'All fields are required.' })
      };
    }

    const saved = await saveRegistration(data);

    await sendEmail(
      'New Student Registration from St Augustine Website',
      `
        <h2>New Student Registration</h2>
        <p><strong>Full Name:</strong> ${escapeHtml(data.username)}</p>
        <p><strong>Date of Birth:</strong> ${escapeHtml(data.dob)}</p>
        <p><strong>Grade:</strong> ${escapeHtml(data.grade)}</p>
        <p><strong>Parent Name:</strong> ${escapeHtml(data.parent_name)}</p>
        <p><strong>Parent Contact:</strong> ${escapeHtml(data.parent_contact)}</p>
        <p><strong>Parent Email:</strong> ${escapeHtml(data.parent_email)}</p>
      `,
      [
        {
          filename: `student-registration-${saved.id || 'new'}.csv`,
          content: createRegistrationCsv(saved),
          contentType: 'text/csv'
        }
      ]
    );

    return {
      statusCode: 200,
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ success: true, data: saved })
    };
  } catch (error) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: error.message || 'Unable to save registration.' })
    };
  }
};
