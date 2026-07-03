import { matchesAny, hasIntent, isAffirmative, isNegative, pickResponse } from '../textUtils'
import { R } from '../roleplayEngine'

export const anmeldungFlow = {
    opening: {
      german: 'Guten Morgen, was kann ich für Sie tun?',
      english: 'Good morning, how can I help you?',
    },
    onAffirmative: {
      start: () =>
        R(
          'Verstanden. Haben Sie alle Unterlagen dabei — Reisepass, Mietvertrag und Wohnungsgeberbestätigung?',
          'Understood. Do you have all your documents — passport, rental contract and landlord confirmation?',
          'check_docs'
        ),
      check_docs: () =>
        R(
          'Sehr gut. Haben Sie das Anmeldeformular schon ausgefüllt?',
          'Very good. Have you filled in the registration form (Anmeldeformular)?',
          'check_form'
        ),
      check_form: () =>
        R(
          'Moment… Ich sehe, dass die Unterschrift Ihres Vermieters auf der Wohnungsgeberbestätigung fehlt.',
          'One moment… I see that your landlord\'s signature is missing on the confirmation form.',
          'signature_issue'
        ),
      signature_issue: () =>
        R(
          'Ja, Sie haben 2 Wochen Zeit zum Nachreichen. Hier ist Ihre Meldebescheinigung. Willkommen in Berlin!',
          'Yes, you have 2 weeks to submit it. Here is your registration certificate. Welcome to Berlin!',
          'done',
          { done: true }
        ),
    },
    onNegative: {
      start: (flags, _text, repeated) => {
        if (repeated || flags.declinedRegistration) {
          return R(
            'Alles klar. Sie müssen sich innerhalb von 14 Tagen nach Einzug anmelden. Kommen Sie wieder, wenn Sie bereit sind.',
            'Alright. You must register within 14 days of moving in. Come back when you are ready.',
            'done',
            { done: true }
          )
        }
        return R(
          'Kein Problem. Brauchen Sie Informationen zur Anmeldung, oder ist etwas anderes?',
          'No problem. Do you need information about registration, or is it something else?',
          'start',
          { setFlags: { declinedRegistration: true } }
        )
      },
      check_docs: (flags, _text, repeated) => {
        if (repeated || flags.noDocsCount >= 1) {
          return R(
            'Kein Problem — holen Sie die fehlenden Unterlagen und kommen Sie wieder. Denken Sie an die 14-Tage-Frist.',
            'No problem — get the missing documents and come back. Remember the 14-day deadline.',
            'done',
            { done: true }
          )
        }
        return R(
          'Welches Dokument fehlt? Sie brauchen: Reisepass, Mietvertrag und Wohnungsgeberbestätigung.',
          'Which document is missing? You need: passport, rental contract and landlord confirmation.',
          'check_docs',
          { setFlags: { noDocsCount: 1 } }
        )
      },
      check_form: () =>
        R(
          'Dort drüben am Tisch liegt das Anmeldeformular. Bitte füllen Sie es aus und kommen Sie wieder.',
          'The registration form is on the table over there. Please fill it in and come back.',
          'waiting_form'
        ),
      waiting_form: () =>
        R(
          'Nehmen Sie sich Zeit. Wenn Sie fertig sind, kommen Sie einfach wieder an den Schalter.',
          'Take your time. When you are done, just come back to the counter.',
          'waiting_form'
        ),
      signature_issue: (flags, _text, repeated) => {
        if (repeated || flags.cannotSign) {
          return R(
            'Ohne Unterschrift können wir leider nicht abschließen. Bitten Sie Ihren Vermieter, das Formular zu unterschreiben, und kommen Sie zurück.',
            'Unfortunately we cannot finish without a signature. Ask your landlord to sign the form and come back.',
            'done',
            { done: true }
          )
        }
        return R(
          'Die Unterschrift Ihres Vermieters ist Pflicht. Können Sie ihn bitten, das Formular zu unterschreiben?',
          'Your landlord\'s signature is required. Can you ask them to sign the form?',
          'signature_issue',
          { setFlags: { cannotSign: true } }
        )
      },
    },
    states: {
      start: (text) =>
        pickResponse(
          text,
          [
            {
              test: (t) =>
                matchesAny(t, ['anmelden', 'anmeldung', 'register', 'registration', 'melden', 'adresse', 'neu in', 'wohnung']),
              result: R(
                'Verstanden. Haben Sie alle Unterlagen dabei?',
                'Understood. Do you have all your documents with you?',
                'check_docs'
              ),
            },
            {
              test: (t) => hasIntent(t, 'greeting'),
              result: R(
                'Guten Morgen. Möchten Sie sich anmelden?',
                'Good morning. Would you like to register your address?',
                'start'
              ),
            },
            {
              test: isNegative,
              result: R(
                'Kein Problem. Brauchen Sie Informationen zur Anmeldung?',
                'No problem. Do you need information about registration?',
                'start'
              ),
            },
            { test: isAffirmative, result: R(
              'Verstanden. Haben Sie alle Unterlagen dabei — Reisepass, Mietvertrag und Wohnungsgeberbestätigung?',
              'Understood. Do you have passport, rental contract and landlord confirmation?',
              'check_docs'
            )},
          ],
          R('Sind Sie wegen der Anmeldung hier?', 'Are you here for address registration (Anmeldung)?', 'start')
        ),
      check_docs: (text) =>
        pickResponse(
          text,
          [
            {
              test: (t) => isNegative(t) || matchesAny(t, ['missing', 'fehlt', 'vergessen', 'without']),
              result: R(
                'Welches Dokument fehlt? Reisepass, Mietvertrag, Wohnungsgeberbestätigung.',
                'Which document is missing?',
                'check_docs'
              ),
            },
            {
              test: (t) =>
                matchesAny(t, ['pass', 'reisepass', 'passport', 'mietvertrag', 'contract', 'wohnungsgeber', 'landlord', 'habe alles']),
              result: R('Gut. Haben Sie das Anmeldeformular ausgefüllt?', 'Good. Have you filled in the registration form?', 'check_form'),
            },
            { test: (t) => hasIntent(t, 'help'), result: R(
              'Sie brauchen: Reisepass, Mietvertrag, Wohnungsgeberbestätigung, Anmeldeformular.',
              'You need: passport, rental contract, landlord confirmation, registration form.',
              'check_docs'
            )},
            { test: isAffirmative, result: R(
              'Sehr gut. Haben Sie das Anmeldeformular ausgefüllt?',
              'Very good. Have you filled in the registration form?',
              'check_form'
            )},
          ],
          R('Bitte zeigen Sie mir Ihre Unterlagen.', 'Please show me your documents.', 'check_docs')
        ),
      check_form: (text) =>
        pickResponse(
          text,
          [
            {
              test: (t) => isNegative(t) || hasIntent(t, 'where') || matchesAny(t, ['formular', 'form', 'wo bekomme', 'not yet']),
              result: R(
                'Dort drüben am Tisch. Bitte ausfüllen und wiederkommen.',
                'Over there at the table. Fill it in and come back.',
                'waiting_form'
              ),
            },
            {
              test: (t) => isAffirmative(t) || matchesAny(t, ['ausgefüllt', 'filled', 'fertig']),
              result: R(
                'Moment… Die Unterschrift Ihres Vermieters fehlt auf der Wohnungsgeberbestätigung.',
                'One moment… Your landlord\'s signature is missing on the confirmation form.',
                'signature_issue'
              ),
            },
          ],
          R('Haben Sie das Anmeldeformular ausgefüllt?', 'Have you filled in the registration form?', 'check_form')
        ),
      waiting_form: (text) =>
        pickResponse(
          text,
          [
            {
              test: (t) => matchesAny(t, ['zurück', 'back', 'fertig', 'filled', 'ausgefüllt']) || isAffirmative(t),
              result: R(
                'Danke. Die Unterschrift des Vermieters fehlt leider.',
                'Thank you. The landlord\'s signature is missing unfortunately.',
                'signature_issue'
              ),
            },
          ],
          R('Bitte füllen Sie das Formular aus.', 'Please fill in the form.', 'waiting_form')
        ),
      signature_issue: (text) =>
        pickResponse(
          text,
          [
            {
              test: (t) => hasIntent(t, 'sorry') || isAffirmative(t) || matchesAny(t, ['nachreichen', 'später', 'later']),
              result: R(
                'Ja, 2 Wochen Zeit. Hier ist Ihre Meldebescheinigung. Willkommen in Berlin!',
                'Yes, 2 weeks. Here is your registration certificate. Welcome to Berlin!',
                'done',
                { done: true }
              ),
            },
            {
              test: isNegative,
              result: R(
                'Ohne Unterschrift geht es leider nicht. Bitten Sie Ihren Vermieter, das Formular zu unterschreiben.',
                'Unfortunately it won\'t work without a signature. Ask your landlord to sign the form.',
                'signature_issue'
              ),
            },
            { test: (t) => hasIntent(t, 'thanks'), result: R(
              'Gerne! Unterschrift in 2 Wochen nachreichen.',
              'You\'re welcome! Submit signature within 2 weeks.',
              'done',
              { done: true }
            )},
          ],
          R('Können Sie die Unterschrift nachreichen?', 'Can you submit the signature afterwards?', 'signature_issue')
        ),
      done: () => R('Alles erledigt!', 'All done!', 'done', { done: true }),
    },
    fallback: {
      german: 'Das habe ich nicht verstanden. Bitte antworten Sie mit ja oder nein, oder sagen Sie, was Sie brauchen.',
      english: 'I didn\'t understand. Please answer yes or no, or say what you need.',
    },
}
