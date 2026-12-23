"use strict";

(function initializeTrackStatus() {
    var cards = {
        pending: document.getElementById("pendingResult"),
        invalid: document.getElementById("invalidResult"),
        missing: document.getElementById("missingResult")
    };

    if (!cards.pending || !cards.invalid || !cards.missing) {
        return;
    }

    var params = new URLSearchParams(window.location.search);
    var requestedId = (params.get("IdNo") || params.get("id") || "").replace(/\s+/g, "");

    function showCard(name) {
        Object.keys(cards).forEach(function toggleCard(key) {
            cards[key].hidden = key !== name;
        });
    }

    function formatQueryDate() {
        var now = new Date();

        try {
            return new Intl.DateTimeFormat("ar-EG", {
                day: "numeric",
                month: "long",
                year: "numeric"
            }).format(now);
        } catch (error) {
            return now.toLocaleDateString("ar-EG");
        }
    }

    if (!requestedId) {
        showCard("missing");
        return;
    }

    if (!/^[0-9]{14}$/.test(requestedId)) {
        var invalidSlot = document.getElementById("invalidIdNo");

        if (invalidSlot) {
            invalidSlot.textContent = requestedId;
        }

        document.title = "الرقم القومي غير صحيح - الأكاديمية العسكرية المصرية";
        showCard("invalid");
        return;
    }

    var idSlot = document.getElementById("requestIdNo");
    var dateSlot = document.getElementById("requestDate");

    if (idSlot) {
        idSlot.textContent = requestedId;
    }

    if (dateSlot) {
        dateSlot.textContent = formatQueryDate();
    }

    showCard("pending");
})();
