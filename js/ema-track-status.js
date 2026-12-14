"use strict";

(function initializeTrackStatus() {
    var UNDER_REVIEW_ID = "30205111201957";

    var pendingCard = document.getElementById("pendingResult");
    var notFoundCard = document.getElementById("notFoundResult");
    var pendingIdSlot = document.getElementById("requestIdNo");
    var notFoundIdSlot = document.getElementById("notFoundIdNo");

    if (!pendingCard || !notFoundCard) {
        return;
    }

    var params = new URLSearchParams(window.location.search);
    var requestedId = (params.get("IdNo") || params.get("id") || "").replace(/\s+/g, "");

    if (pendingIdSlot) {
        pendingIdSlot.textContent = requestedId || UNDER_REVIEW_ID;
    }

    if (notFoundIdSlot) {
        notFoundIdSlot.textContent = requestedId;
    }

    if (requestedId && requestedId !== UNDER_REVIEW_ID) {
        pendingCard.hidden = true;
        notFoundCard.hidden = false;
        document.title = "حالة الطلب - الأكاديمية العسكرية المصرية";
    }
})();
