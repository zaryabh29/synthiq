/* ==========================================================================
   SynthIQ — brand kit page behaviour
   --------------------------------------------------------------------------
   One job: click a swatch, get its hex on the clipboard. The whole point of
   the palette page is feeding hex values into Canva, Figma or a social post,
   and retyping #8B5CF6 by hand is how a brand ends up with four violets.

   Progressive: with JS off the swatches are still readable, they just stop
   being buttons that do something.
   ========================================================================== */

(function () {
  'use strict';

  var swatches = Array.prototype.slice.call(document.querySelectorAll('.bk-swatch'));
  if (!swatches.length) return;

  /* A single live region for the whole page. Screen readers get told the copy
     happened; sighted users get the inline "copied" on the swatch itself. */
  var status = document.createElement('p');
  status.className = 'visually-hidden';
  status.setAttribute('role', 'status');
  status.setAttribute('aria-live', 'polite');
  document.body.appendChild(status);

  var resetTimer = null;

  function flash(swatch, hex, ok) {
    swatches.forEach(function (s) { s.classList.remove('is-copied'); });

    if (ok) {
      swatch.classList.add('is-copied');
      status.textContent = hex + ' copied to clipboard';
      clearTimeout(resetTimer);
      resetTimer = setTimeout(function () { swatch.classList.remove('is-copied'); }, 1600);
    } else {
      status.textContent = 'Could not copy. The hex is ' + hex + '.';
    }
  }

  /* Clipboard access needs a secure context, so this fails on plain http://
     over a network. Fall back to selecting the text so the value is still one
     keystroke away instead of unreachable. */
  function selectHex(swatch) {
    var node = swatch.querySelector('.bk-hex');
    if (!node || !window.getSelection || !document.createRange) return;
    var range = document.createRange();
    range.selectNodeContents(node);
    var sel = window.getSelection();
    sel.removeAllRanges();
    sel.addRange(range);
  }

  swatches.forEach(function (swatch) {
    swatch.addEventListener('click', function () {
      var hex = swatch.getAttribute('data-hex');
      if (!hex) return;

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(hex)
          .then(function () { flash(swatch, hex, true); })
          .catch(function () { selectHex(swatch); flash(swatch, hex, false); });
      } else {
        selectHex(swatch);
        flash(swatch, hex, false);
      }
    });
  });

})();
