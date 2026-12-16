/* Reader letters. The form has no server: on submit it opens the reader's mail
   client addressed to the author, pre-filled with their note, and shows a short
   thank-you. No list, no tracking. */
(function () {
  var TO = 'mkb.info@proton.me';
  document.querySelectorAll('form.bd').forEach(function (f) {
    var msg = f.querySelector('.msg');
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var noteEl = f.querySelector('[name=note]');
      var emailEl = f.querySelector('[name=email]');
      var note = noteEl ? noteEl.value.trim() : '';
      var email = emailEl ? emailEl.value.trim() : '';
      if (!note) {
        if (msg) msg.textContent = 'Add a line or two first, then send it over.';
        if (noteEl) noteEl.focus();
        return;
      }
      var body = note + (email ? '\n\nReply to: ' + email : '');
      var href = 'mailto:' + TO + '?subject=' +
        encodeURIComponent('A note from a reader') +
        '&body=' + encodeURIComponent(body);
      try { window.location.href = href; } catch (err) {}
      if (msg) {
        msg.textContent = 'Thank you. Your note is on its way to me at ' + TO +
          '. I read every one, and I post the messages others will find helpful.';
      }
      if (noteEl) noteEl.value = '';
      if (emailEl) emailEl.value = '';
    });
  });
})();
