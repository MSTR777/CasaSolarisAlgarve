/* Casa Solaris – sends the "Ask us" form to Netlify Forms without leaving the page.
   Called by sendAsk() on the Burgau / Reservations pages (EN, PT, FR, DE, NL).
   The form is registered with Netlify by the static copy in /__forms.html:
   field names in both files must match. */
(function () {
  var T = {
    en: {
      email: 'Please enter a valid email address so we can reply.',
      message: 'Please write a short message.',
      sending: 'Sending…',
      ok: 'Thank you! Your message has been sent. We usually reply within a day.',
      error: 'Sorry, your message could not be sent. Please check your connection and try again. Your text is still here.'
    },
    pt: {
      email: 'Indique um e-mail válido para podermos responder.',
      message: 'Escreva uma breve mensagem.',
      sending: 'A enviar…',
      ok: 'Obrigado! A sua mensagem foi enviada. Respondemos normalmente no prazo de um dia.',
      error: 'Não foi possível enviar a sua mensagem. Verifique a ligação e tente novamente. O seu texto continua aqui.'
    },
    fr: {
      email: 'Indiquez une adresse e-mail valide pour que nous puissions vous répondre.',
      message: 'Écrivez un court message.',
      sending: 'Envoi en cours…',
      ok: 'Merci ! Votre message a bien été envoyé. Nous répondons en général sous 24 heures.',
      error: 'Votre message n\'a pas pu être envoyé. Vérifiez votre connexion et réessayez. Votre texte est toujours là.'
    },
    de: {
      email: 'Bitte geben Sie eine gültige E-Mail-Adresse an, damit wir antworten können.',
      message: 'Bitte schreiben Sie eine kurze Nachricht.',
      sending: 'Wird gesendet…',
      ok: 'Vielen Dank! Ihre Nachricht wurde gesendet. Wir antworten in der Regel innerhalb eines Tages.',
      error: 'Ihre Nachricht konnte nicht gesendet werden. Bitte prüfen Sie Ihre Verbindung und versuchen Sie es erneut. Ihr Text ist noch da.'
    },
    nl: {
      email: 'Vul een geldig e-mailadres in, zodat we kunnen antwoorden.',
      message: 'Schrijf een kort bericht.',
      sending: 'Bezig met versturen…',
      ok: 'Bedankt! Je bericht is verstuurd. We antwoorden meestal binnen een dag.',
      error: 'Je bericht kon niet worden verstuurd. Controleer je verbinding en probeer het opnieuw. Je tekst staat er nog.'
    }
  };
  var EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  var busy = false;

  function value(el) { return (el && el.value || '').trim(); }

  // fields: { name, email, message } input elements; property: 'burgau' | 'luz'
  window.csSendAsk = function (fields, property) {
    if (busy) return;
    var lang = (document.documentElement.lang || 'en').slice(0, 2).toLowerCase();
    var t = T[lang] || T.en;
    var status = document.querySelector('#ask-us .cs-ask-status');

    function show(kind, text) {
      if (!status) return;
      status.setAttribute('data-kind', kind);
      status.textContent = text;
    }
    function invalid(el, text) {
      el.setAttribute('aria-invalid', 'true');
      show('error', text);
      el.focus();
    }

    var name = value(fields.name), email = value(fields.email), message = value(fields.message);
    fields.email.removeAttribute('aria-invalid');
    fields.message.removeAttribute('aria-invalid');
    if (!EMAIL.test(email)) return invalid(fields.email, t.email);
    if (!message) return invalid(fields.message, t.message);

    var apartment = property === 'luz' ? 'Casa Solaris Luz' : 'Casa Solaris Burgau';
    var body = new URLSearchParams({
      'form-name': 'enquiry',
      name: name,
      email: email,
      message: message,
      apartment: apartment,
      language: lang.toUpperCase(),
      page: location.pathname,
      subject: apartment + ' enquiry' + (name ? ' from ' + name : ''),
      'bot-field': ''
    });
    var abort = new AbortController();
    var timer = setTimeout(function () { abort.abort(); }, 20000);

    busy = true;
    show('sending', t.sending);
    fetch('/__forms.html', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: body.toString(),
      signal: abort.signal
    }).then(function (res) {
      if (!res.ok) throw new Error('HTTP ' + res.status);
      fields.name.value = fields.email.value = fields.message.value = '';
      show('ok', t.ok);
      try {
        if (window.gtag) window.gtag('event', 'generate_lead', { method: 'contact_form', form_location: location.pathname, language: lang, property: property });
      } catch (e) {}
    }).catch(function () {
      show('error', t.error);
    }).then(function () {
      clearTimeout(timer);
      busy = false;
    });
  };
})();
