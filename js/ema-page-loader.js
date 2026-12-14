"use strict";

(function () {
    const loader = document.getElementById("emaPageLoader");

    if (!loader) {
        return;
    }

    const startedAt = Date.now();

    /* أقل مدة ظهور حتى لا تظهر كوميض */
    const minimumVisibleTime = 700;

    /* أقصى مدة، حتى لا تحجب الموقع إذا تأخر ملف */
    const maximumVisibleTime = 2000;

    let loaderClosed = false;

    function closeLoader() {
        if (loaderClosed) {
            return;
        }

        loaderClosed = true;

        loader.classList.add("is-hidden");

        window.setTimeout(function () {
            loader.remove();
        }, 400);
    }

    function closeAfterMinimumTime() {
        const elapsedTime = Date.now() - startedAt;

        const remainingTime = Math.max(
            0,
            minimumVisibleTime - elapsedTime
        );

        window.setTimeout(
            closeLoader,
            remainingTime
        );
    }

    /*
       إخفاء الشاشة بعد اكتمال تحميل:
       CSS + JavaScript + الصور الأساسية.
    */

    if (document.readyState === "complete") {
        closeAfterMinimumTime();
    } else {
        window.addEventListener(
            "load",
            closeAfterMinimumTime,
            { once: true }
        );
    }

    /*
       حماية احتياطية:
       لا تظل شاشة التحميل أكثر من ثانيتين.
    */

    window.setTimeout(
        closeLoader,
        maximumVisibleTime
    );
})();