const { createClient } = require('@supabase/supabase-js');
const nodemailer = require('nodemailer');

const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
const EMAIL_TO = process.env.EMAIL_TO || 'tumukunde662@gmail.com';
const EMAIL_FROM = process.env.EMAIL_FROM || process.env.GMAIL_USER || process.env.SMTP_USER || 'noreply@staugustine.school';
const GMAIL_USER = process.env.GMAIL_USER;
const GMAIL_APP_PASSWORD = process.env.GMAIL_APP_PASSWORD;
const SMTP_HOST = process.env.SMTP_HOST;
const SMTP_PORT = Number(process.env.SMTP_PORT || 587);
const SMTP_USER = process.env.SMTP_USER || GMAIL_USER;
const SMTP_PASS = process.env.SMTP_PASS || GMAIL_APP_PASSWORD;
const SMTP_SECURE = process.env.SMTP_SECURE === 'true' || SMTP_PORT === 465;

const supabase = SUPABASE_URL && SUPABASE_SERVICE_ROLE_KEY
  ? createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY)
  : null;

function createTransporter() {
  if (GMAIL_USER && GMAIL_APP_PASSWORD) {
    return nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: GMAIL_USER,
        pass: GMAIL_APP_PASSWORD
      }
    });
  }

  if (SMTP_HOST && SMTP_USER && SMTP_PASS) {
    return nodemailer.createTransport({
      host: SMTP_HOST,
      port: SMTP_PORT,
      secure: SMTP_SECURE,
      auth: {
        user: SMTP_USER,
        pass: SMTP_PASS
      }
    });
  }

  return null;
}

const transporter = createTransporter();

function parseRequestBody(body, contentType = '') {
  if (!body) {
    return {};
  }

  const rawBody = typeof body === 'string' ? body : JSON.stringify(body);

  if (typeof body === 'object' && !Array.isArray(body)) {
    return body;
  }

  const normalizedContentType = (contentType || '').toLowerCase();

  if (normalizedContentType.includes('application/json')) {
    return JSON.parse(rawBody || '{}');
  }

  if (normalizedContentType.includes('application/x-www-form-urlencoded') || normalizedContentType.includes('multipart/form-data')) {
    const params = new URLSearchParams(rawBody);
    return Object.fromEntries(params.entries());
  }

  try {
    return JSON.parse(rawBody || '{}');
  } catch (error) {
    const params = new URLSearchParams(rawBody);
    return Object.fromEntries(params.entries());
  }
}

async function saveRegistration(data) {
  if (!supabase) {
    return {
      id: null,
      username: data.username,
      dob: data.dob,
      grade: data.grade,
      parent_name: data.parent_name,
      parent_contact: data.parent_contact,
      parent_email: data.parent_email,
      created_at: new Date().toISOString(),
      storage: 'email-only'
    };
  }

  const { data: row, error } = await supabase
    .from('registrations')
    .insert([
      {
        username: data.username,
        dob: data.dob,
        grade: data.grade,
        parent_name: data.parent_name,
        parent_contact: data.parent_contact,
        parent_email: data.parent_email,
        password: data.password
      }
    ])
    .select()
    .single();

  if (error) throw error;
  return row;
}

async function saveContactMessage(data) {
  if (!supabase) {
    return {
      id: null,
      name: data.name,
      email: data.email,
      subject: data.subject,
      message: data.message,
      created_at: new Date().toISOString(),
      storage: 'email-only'
    };
  }

  const { data: row, error } = await supabase
    .from('contact_messages')
    .insert([
      {
        name: data.name,
        email: data.email,
        subject: data.subject,
        message: data.message
      }
    ])
    .select()
    .single();

  if (error) throw error;
  return row;
}

function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

function escapeCsv(value) {
  let text = String(value ?? '');

  // Prevent spreadsheet formulas when opening the downloaded CSV.
  if (/^[=+\-@\t\r]/.test(text)) {
    text = `'${text}`;
  }

  if ([',', '"', '\n', '\r'].some((character) => text.includes(character))) {
    return `"${text.replaceAll('"', '""')}"`;
  }

  return text;
}

function createRegistrationCsv(data) {
  const headers = [
    'Full Name',
    'Date of Birth',
    'Grade',
    'Parent/Guardian Name',
    'Parent/Guardian Contact',
    'Parent/Guardian Email',
    'Submitted At'
  ];

  const values = [
    data.username,
    data.dob,
    data.grade,
    data.parent_name,
    data.parent_contact,
    data.parent_email,
    data.created_at || new Date().toISOString()
  ];

  return `\ufeff${headers.map(escapeCsv).join(',')}\r\n${values.map(escapeCsv).join(',')}\r\n`;
}

async function sendEmail(subject, html, attachments = []) {
  if (transporter) {
    try {
      await transporter.sendMail({
        from: `"St Augustine Website" <${EMAIL_FROM}>`,
        to: EMAIL_TO,
        subject,
        html,
        attachments
      });
      return;
    } catch (error) {
      throw new Error(`Failed to send email: ${error.message}`);
    }
  }

  if (process.env.FORM_SUBMIT_FALLBACK === 'false') {
    throw new Error('Email is not configured. Add GMAIL_USER and GMAIL_APP_PASSWORD or SMTP_HOST/SMTP_USER/SMTP_PASS in Netlify environment variables.');
  }

  const plainText = html
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  const response = await fetch(`https://formsubmit.co/ajax/${encodeURIComponent(EMAIL_TO)}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Accept': 'application/json'
    },
    body: JSON.stringify({
      _subject: subject,
      _template: 'table',
      _captcha: 'false',
      message: plainText
    })
  });

  if (!response.ok) {
    throw new Error(`Email fallback failed with status ${response.status}. Configure GMAIL_USER and GMAIL_APP_PASSWORD in Netlify.`);
  }
}

module.exports = {
  saveRegistration,
  saveContactMessage,
  sendEmail,
  parseRequestBody,
  escapeHtml,
  escapeCsv,
  createRegistrationCsv
};
