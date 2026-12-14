(() => {
  'use strict';

  const scope = '.student-app, .student-login';
  const isInStudentPortal = target => target instanceof Element && target.closest(scope);
  const scriptElement = document.currentScript;
  const inspectionNoticeUrl = scriptElement?.dataset.inspectionNotice || '/student-security-check.html';
  const warningEndpoint = scriptElement?.dataset.warningEndpoint;
  const requestVerificationToken =
    document.querySelector('[data-student-antiforgery-token]')?.value ||
    document.querySelector('input[name="__RequestVerificationToken"]')?.value;

  const redirectToNotice = (recorded = false, locked = false, warningNumber = 0) => {
    const notice = new URL(inspectionNoticeUrl, window.location.href);
    if (recorded) notice.searchParams.set('recorded', '1');
    if (locked) notice.searchParams.set('locked', '1');
    if (recorded && Number.isInteger(warningNumber) && warningNumber > 0) {
      notice.searchParams.set('warning', String(Math.min(warningNumber, 3)));
    }
    window.location.replace(notice.href);
  };

  const recordInspectionWarning = async () => {
    if (!warningEndpoint || !requestVerificationToken) {
      redirectToNotice();
      return;
    }

    try {
      const response = await fetch(warningEndpoint, {
        method: 'POST',
        credentials: 'same-origin',
        cache: 'no-store',
        headers: {
          'Accept': 'application/json',
          'RequestVerificationToken': requestVerificationToken
        }
      });

      if (!response.ok) {
        redirectToNotice();
        return;
      }

      const result = await response.json();
      redirectToNotice(
        result.recorded === true,
        result.locked === true,
        Number(result.warningNumber) || 0);
    } catch {
      redirectToNotice();
    }
  };

  const blankStudentPage = () => {
    // Remove visible content immediately while the server records the signal.
    // This is a deterrent only; it cannot erase an already delivered response.
    document.body.replaceChildren();
  };

  // Screen dimensions and viewport gaps are deliberately not used: zoom,
  // accessibility magnification, phones, and device emulation change them.
  // A debugger pause is a narrower signal, but remains best-effort only.
  const startDebuggerPauseWatch = () => {
    if (!document.querySelector('.student-app') ||
        window.location.pathname.toLowerCase() === new URL(inspectionNoticeUrl, window.location.origin).pathname.toLowerCase()) return;

    let redirected = false;

    window.setInterval(() => {
      if (redirected || document.visibilityState !== 'visible') return;

      const debuggerStartedAt = performance.now();
      debugger;
      if (performance.now() - debuggerStartedAt < 1200) return;

      redirected = true;
      blankStudentPage();
      void recordInspectionWarning();
    }, 500);
  };

  startDebuggerPauseWatch();

  // These handlers deter casual actions only. A browser user can disable or
  // bypass page JavaScript, so authorization stays entirely server-side.
  document.addEventListener('contextmenu', event => {
    if (!isInStudentPortal(event.target)) return;
    event.preventDefault();
    event.stopImmediatePropagation();
  }, true);

  document.addEventListener('dragstart', event => {
    if (!(event.target instanceof HTMLImageElement) || !isInStudentPortal(event.target)) return;
    event.preventDefault();
  }, true);

  // Stop ordinary browser copy/cut commands from portal content. This is a
  // usability deterrent, not a security boundary: users can still read the
  // server response or bypass page scripts.
  for (const type of ['copy', 'cut']) {
    document.addEventListener(type, event => {
      if (!isInStudentPortal(event.target)) return;
      event.preventDefault();
      event.stopImmediatePropagation();
    }, true);
  }

  document.addEventListener('keydown', event => {
    if (!isInStudentPortal(event.target) && !document.querySelector(scope)) return;

    const key = event.key.toLowerCase();
    const control = event.ctrlKey || event.metaKey;
    const devToolsShortcut = event.key === 'F12' ||
      (control && event.shiftKey && ['i', 'j', 'c'].includes(key)) ||
      (event.metaKey && event.altKey && ['i', 'j', 'c'].includes(key));
    const sourceOrSaveShortcut = control && ['u', 's'].includes(key);
    const printShortcut = control && key === 'p';
    const copyOrCutShortcut = (control && ['c', 'x'].includes(key)) ||
      (event.ctrlKey && event.key === 'Insert') ||
      (event.shiftKey && event.key === 'Delete');
    // PrintScreen and OS snipping overlays are handled by the operating
    // system; preventDefault is only a best-effort browser-side deterrent.
    const captureShortcut = event.key === 'PrintScreen' ||
      (event.metaKey && event.shiftKey && key === 's');

    if (devToolsShortcut || sourceOrSaveShortcut || printShortcut || copyOrCutShortcut || captureShortcut) {
      event.preventDefault();
      event.stopImmediatePropagation();
    }
  }, true);
})();
