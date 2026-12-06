const express = require('express');
const path = require('path');
const { saveRegistration, saveContactMessage } = require('./database');

const app = express();
const PORT = process.env.PORT || 3000;
const RECIPIENT_EMAIL = process.env.EMAIL_TO || 'tumukunde662@gmail.com';

async function sendFormToEmail(type, data) {
  const emailBody = {
    ...data,
    _subject: type === 'registration'
      ? 'New Student Registration from St Augustine Website'
      : 'New Contact Message from St Augustine Website',
    _captcha: 'false',
    _template: 'table'
  };

  try {
    const response = await fetch('https://formsubmit.co/ajax/' + RECIPIENT_EMAIL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      body: JSON.stringify(emailBody)
    });

    if (!response.ok) {
      console.warn('Email delivery returned a non-OK response:', response.status);
    }
  } catch (error) {
    console.warn('Email delivery failed, but the form was still saved to the database:', error.message);
  }
}

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(__dirname));

app.get('/health', (req, res) => {
  res.json({ ok: true, message: 'Server is running' });
});

app.post('/api/register', async (req, res) => {
  try {
    const payload = req.body;

    if (!payload.username || !payload.dob || !payload.grade || !payload.parent_name || !payload.parent_contact || !payload.parent_email || !payload.password) {
      return res.status(400).json({ error: 'All fields are required.' });
    }

    const saved = saveRegistration(payload);
    await sendFormToEmail('registration', payload);

    return res.status(201).json({
      success: true,
      message: 'Registration saved successfully.',
      data: saved
    });
  } catch (error) {
    console.error('Registration error:', error);
    return res.status(500).json({ error: 'Failed to save registration.' });
  }
});

app.post('/api/contact', async (req, res) => {
  try {
    const payload = req.body;

    if (!payload.name || !payload.email || !payload.subject || !payload.message) {
      return res.status(400).json({ error: 'All fields are required.' });
    }

    const saved = saveContactMessage(payload);
    await sendFormToEmail('contact', payload);

    return res.status(201).json({
      success: true,
      message: 'Message saved successfully.',
      data: saved
    });
  } catch (error) {
    console.error('Contact error:', error);
    return res.status(500).json({ error: 'Failed to save message.' });
  }
});

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'home.html'));
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
  console.log(`Email recipient configured: ${RECIPIENT_EMAIL}`);
});
