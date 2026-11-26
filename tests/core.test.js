import { describe, it } from 'node:test'
import assert from 'node:assert/strict'

import { normalize, matchesAny } from '../src/agent/textUtils.js'
import { getAssistantReply } from '../src/agent/assistantAgent.js'
import { createRoleplayEngine } from '../src/agent/roleplayAgent.js'
import { computeDeadlines } from '../src/utils/deadlines.js'
import {
  deriveVaultKey,
  encryptBytes,
  decryptBytes,
  createVerifier,
  checkVerifier,
} from '../src/utils/vaultCrypto.js'
import { getStepsForPersona, getStepById } from '../src/data/stepsData.js'
import { LETTER_DECODER, SURVIVAL_QA, matchSurvivalQa } from '../src/data/survivalGuide.js'
import { t } from '../src/i18n/translations.js'

describe('textUtils (Unicode normalization)', () => {
  it('preserves Arabic, Hindi, Cyrillic, Turkish, and German characters', () => {
    assert.equal(normalize('ماذا أفعل؟'), 'ماذا أفعل')
    assert.equal(normalize('अपॉइंटमेंट कब?'), 'अपॉइंटमेंट कब')
    assert.equal(normalize('Реєстрація адреси!'), 'реєстрація адреси')
    assert.equal(normalize('Wohnungsgeberbestätigung'), 'wohnungsgeberbestätigung')
  })

  it('matches non-Latin keywords accurately', () => {
    assert.equal(matchesAny('متى موعد التسجيل؟', ['موعد', 'مهلة']), true)
    assert.equal(matchesAny('अपॉइंटमेंट बुक करें', ['अपॉइंटमेंट']), true)
  })
})

describe('assistantAgent (multilingual offline Q&A)', () => {
  const langs = ['en', 'ar', 'tr', 'hi', 'uk', 'es']

  it('answers localized quick-question chips via faqIndex in all 6 languages', () => {
    for (const lang of langs) {
      const reply = getAssistantReply('anmeldung', 'quick chip', {
        language: lang,
        faqIndex: 0,
      })
      assert.ok(reply.includes('§19 Bundesmeldegesetz'), `Expected landlord FAQ in ${lang}, got: ${reply}`)
    }
  })

  it('answers Residence Permit (aufenthaltstitel) queries in all 6 languages', () => {
    for (const lang of langs) {
      const reply = getAssistantReply('aufenthaltstitel', 'Ausländerbehörde appointment', {
        language: lang,
        faqIndex: 0,
      })
      assert.ok(reply.includes('Ausländerbehörde'), `Expected Ausländerbehörde FAQ in ${lang}`)
    }
  })
})

describe('roleplayAgent', () => {
  it('localizes landlord scenario opening for non-English languages', () => {
    const engine = createRoleplayEngine('anmeldung', 'landlord', 'Munich')
    const openingAr = engine.getOpening('ar')
    assert.notEqual(openingAr.local, openingAr.english)
  })

  it('replaces Berlin with the user selected city in replies', () => {
    const engine = createRoleplayEngine('anmeldung', 'landlord', 'Munich')
    const reply = engine.reply('Ja, ich kann es nachreichen', 'en')
    assert.ok(reply.german.includes('Munich'))
    assert.ok(reply.english.includes('Munich'))
    assert.equal(reply.done, true)
  })

  it('supports the new aufenthaltstitel roleplay flow', () => {
    const engine = createRoleplayEngine('aufenthaltstitel', 'standard')
    const opening = engine.getOpening('en')
    assert.ok(opening.german.includes('Ausländerbehörde'))
    const r1 = engine.reply('Ich möchte einen Aufenthaltstitel beantragen', 'en')
    assert.ok(r1.german.includes('Reisepass'))
  })
})

describe('deadlines & stepsData', () => {
  it('includes aufenthaltstitel for student and work personas', () => {
    assert.ok(getStepById('aufenthaltstitel'))
    assert.ok(getStepsForPersona('student').some((s) => s.id === 'aufenthaltstitel'))
    assert.ok(getStepsForPersona('work').some((s) => s.id === 'aufenthaltstitel'))
    assert.ok(!getStepsForPersona('visitor').some((s) => s.id === 'aufenthaltstitel'))
  })

  it('marks completed steps as done and sorts them after active deadlines', () => {
    const profile = { moveInDate: '2026-01-01', timezone: 'Europe/Berlin' }
    const deadlines = computeDeadlines(profile, 'student', new Set(['anmeldung']))
    const anm = deadlines.find((d) => d.id === 'anmeldung')
    assert.equal(anm.status, 'done')
    assert.equal(deadlines[deadlines.length - 1].id, 'anmeldung')
  })
})

describe('vaultCrypto', () => {
  it('encrypts/decrypts round-trip and verifies PIN', async () => {
    const salt = crypto.getRandomValues(new Uint8Array(16))
    const key = await deriveVaultKey('1234', salt)
    const wrongKey = await deriveVaultKey('9999', salt)

    const verifier = await createVerifier(key)
    assert.equal(await checkVerifier(key, verifier.iv, verifier.ciphertext), true)
    assert.equal(await checkVerifier(wrongKey, verifier.iv, verifier.ciphertext), false)

    const payload = new TextEncoder().encode('secret-passport-bytes')
    const enc = await encryptBytes(key, payload)
    const dec = await decryptBytes(key, enc.iv, enc.ciphertext)
    assert.deepEqual(dec, payload)
  })
})

describe('i18n completeness for v2.0.0 keys', () => {
  const newKeys = [
    'upNext',
    'markStepComplete',
    'stepMarkedComplete',
    'listenGerman',
    'vaultDeleteConfirm',
    'vaultReset',
    'vaultResetConfirm',
    'vaultResetConfirmBtn',
    'vaultPinLocked',
    'delete',
    'cancel',
    'svcHintResidencePermit',
    'navHelp',
    'vocabularyShort',
    'roleplayShort',
    'chatShort',
    'nextUpLabel',
    'survivalShortcutTitle',
    'survivalTitle',
    'letterDecoderTitle',
  ]
  const langs = ['en', 'ar', 'tr', 'hi', 'uk', 'es']

  it('has non-empty translations for every new key in all 6 languages', () => {
    for (const lang of langs) {
      for (const key of newKeys) {
        const val = t(lang, key)
        assert.notEqual(val, key, `Missing key "${key}" for language "${lang}"`)
        assert.ok(val.length > 0)
      }
    }
  })
})

describe('Community Survival Guide & Letter Decoder', () => {
  it('answers top Reddit/expat questions in both SurvivalHub and assistantAgent', () => {
    assert.ok(LETTER_DECODER.length >= 6)
    assert.ok(SURVIVAL_QA.length >= 10)
    assert.equal(matchSurvivalQa('Why am I in Steuerklasse 6?')?.id, 'steuerklasse-6-shock')
    assert.equal(matchSurvivalQa('My flatmate already pays Rundfunkbeitrag')?.id, 'rundfunkbeitrag-wg')
    assert.equal(matchSurvivalQa('apartment scam telegram deposit')?.id, 'apartment-scams')

    const reply = getAssistantReply('anmeldung', 'What about Kirchensteuer church tax?', { language: 'en' })
    assert.ok(reply.includes('8–9%'))
  })
})
