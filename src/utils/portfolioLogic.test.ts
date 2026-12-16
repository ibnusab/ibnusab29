import test from 'node:test';
import assert from 'node:assert/strict';
import { PROFILE } from '../data/profile';
import { PROJECTS } from '../data/projects';
import {
  computeCardTilt,
  computeScrollProgress,
  validateContactForm,
} from './portfolioLogic';

test('profile branding and contact links match user settings', () => {
  assert.equal(PROFILE.brand, 'Ibnu Sabrian');
  assert.equal(PROFILE.kicker, 'myportfolio');
  assert.equal(PROFILE.footerTagline, 'design with patience');
  assert.equal(PROFILE.copyright, '@IbnuSigma');
  assert.deepEqual(
    PROFILE.socials.map((s) => s.href),
    [
      'mailto:ibnusab452@gmail.com',
      'https://github.com/ibnusab',
      'https://www.instagram.com/isabriian/',
      'https://www.linkedin.com/in/ibnu-sabrian/',
    ],
  );
});

test('projects dataset contains all 7 requested projects in exact order with valid links and previews', () => {
  assert.equal(PROJECTS.length, 7);
  assert.deepEqual(
    PROJECTS.map((p) => p.id),
    [
      'martabak-sigma',
      'coffe-sigma',
      'geprek-sigma',
      'my-restaurant',
      'sim-mahasiswa-desktop',
      'sistem-informasi-karyawan',
      'toko-buku-5-cabang',
    ],
  );
  for (const project of PROJECTS) {
    assert.ok(
      project.previewImage?.startsWith('/assets/aistudio/'),
      `${project.id} should have a local previewImage`,
    );
  }
  assert.equal(PROJECTS[0].liveUrl, 'https://martabaksigma.xo.je/');
  assert.equal(PROJECTS[1].liveUrl, 'https://coffe-sigma.gt.tc/');
  assert.equal(PROJECTS[2].liveUrl, 'https://geprek-sigma.gt.tc/');
  assert.equal(
    PROJECTS[3].liveUrl,
    'https://drive.google.com/file/d/10N7cU4QMs0FwKAwiEt3hJrbFZUfcqkna/view?usp=drive_link',
  );
  assert.equal(PROJECTS[4].liveUrl, null);
  assert.equal(PROJECTS[5].liveUrl, 'https://simkaryawan.rf.gd/');
  assert.equal(PROJECTS[6].liveUrl, null);
});

test('computeCardTilt maps pointer coordinates smoothly within maxTiltDeg', () => {
  const rect = { left: 100, top: 200, width: 200, height: 100 };
  const center = computeCardTilt(200, 250, rect, 10);
  assert.deepEqual(center, { rotateX: 0, rotateY: 0 });

  const topRight = computeCardTilt(300, 200, rect, 8);
  assert.equal(topRight.rotateX, 8);
  assert.equal(topRight.rotateY, 8);

  const invalid = computeCardTilt(0, 0, { left: 0, top: 0, width: 0, height: 0 }, 8);
  assert.deepEqual(invalid, { rotateX: 0, rotateY: 0 });
});

test('validateContactForm enforces all required fields and valid email', () => {
  const invalid = validateContactForm({
    name: 'A',
    email: 'invalid-email',
    subject: 'Hi',
    message: 'Short',
  });
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.name);
  assert.ok(invalid.errors.email);
  assert.ok(invalid.errors.subject);
  assert.ok(invalid.errors.message);

  const valid = validateContactForm({
    name: 'Ibnu Sabrian',
    email: 'ibnusab452@gmail.com',
    subject: 'Project Collaboration',
    message: 'Let us build an interactive web platform together.',
  });
  assert.equal(valid.valid, true);
  assert.deepEqual(valid.errors, {});
});

test('computeScrollProgress clamps between 0 and 1', () => {
  assert.equal(computeScrollProgress(0, 2000, 1000), 0);
  assert.equal(computeScrollProgress(500, 2000, 1000), 0.5);
  assert.equal(computeScrollProgress(1500, 2000, 1000), 1);
  assert.equal(computeScrollProgress(100, 800, 1000), 0);
});
