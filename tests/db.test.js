const test = require('node:test');
const assert = require('node:assert/strict');

const { initDatabase, saveRegistration, saveContactMessage } = require('../database');

test('database initializes tables and stores registration data', () => {
  const dbPath = ':memory:';
  initDatabase(dbPath);

  const registration = {
    username: 'Jane Doe',
    dob: '2009-05-10',
    grade: 'Grade 5',
    parent_name: 'Mary Doe',
    parent_contact: '0761234567',
    parent_email: 'mary@example.com',
    password: 'secret123'
  };

  const result = saveRegistration(registration, dbPath);
  assert.ok(result.id > 0);
  assert.equal(result.username, 'Jane Doe');

  const contact = {
    name: 'John Doe',
    email: 'john@example.com',
    subject: 'Admissions',
    message: 'Looking for information'
  };

  const contactResult = saveContactMessage(contact, dbPath);
  assert.ok(contactResult.id > 0);
  assert.equal(contactResult.name, 'John Doe');
});

test('netlify shared helper uses email-only records when Supabase is not configured', async () => {
  delete require.cache[require.resolve('../netlify/functions/shared')];
  delete process.env.SUPABASE_URL;
  delete process.env.SUPABASE_SERVICE_ROLE_KEY;

  const { saveRegistration: saveNetlifyRegistration } = require('../netlify/functions/shared');

  const registration = {
    username: 'Fallback User',
    dob: '2010-02-15',
    grade: 'Grade 1',
    parent_name: 'Parent Fallback',
    parent_contact: '0777777777',
    parent_email: 'fallback@example.com',
    password: 'fallbackpass'
  };

  const result = await saveNetlifyRegistration(registration);
  assert.equal(result.id, null);
  assert.equal(result.username, 'Fallback User');
  assert.equal(result.storage, 'email-only');
  assert.equal(Object.hasOwn(result, 'password'), false);
});

test('registration CSV includes student fields without the password', () => {
  delete require.cache[require.resolve('../netlify/functions/shared')];
  const { createRegistrationCsv } = require('../netlify/functions/shared');

  const csv = createRegistrationCsv({
    username: '=SUM(1,2)',
    dob: '2010-02-15',
    grade: 'Grade 1',
    parent_name: 'Mary Doe',
    parent_contact: '0777777777',
    parent_email: 'mary@example.com',
    password: 'should-not-be-in-csv',
    created_at: '2026-12-11 10:00:00'
  });

  assert.match(csv, /Full Name/);
  assert.match(csv, /Parent\/Guardian Email/);
  assert.match(csv, /'=SUM\(1,2\)/);
  assert.doesNotMatch(csv, /should-not-be-in-csv/);
});

test('netlify email sender rejects when SMTP credentials are missing', async () => {
  delete require.cache[require.resolve('../netlify/functions/shared')];
  delete process.env.GMAIL_USER;
  delete process.env.GMAIL_APP_PASSWORD;
  delete process.env.EMAIL_TO;
  delete process.env.SMTP_HOST;
  delete process.env.SMTP_PORT;
  delete process.env.SMTP_USER;
  delete process.env.SMTP_PASS;
  process.env.FORM_SUBMIT_FALLBACK = 'false';

  const { sendEmail } = require('../netlify/functions/shared');

  await assert.rejects(
    () => sendEmail('Test subject', '<p>Test body</p>'),
    /SMTP|GMAIL|EMAIL_TO|configured/i
  );
});
