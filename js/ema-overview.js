"use strict";

(function () {
    function initializeOverview() {
        const button = document.querySelector(".ema-overview-more");
        const textWrapper = document.getElementById("emaOverviewText");

        if (!button || !textWrapper) {
            return;
        }

        const textElement = button.querySelector(
            ".ema-overview-more-text"
        );

        const moreText =
            button.getAttribute("data-more-text") || "المزيد";

        const lessText =
            button.getAttribute("data-less-text") || "عرض أقل";

        button.addEventListener("click", function () {
            const isExpanded =
                button.getAttribute("aria-expanded") === "true";

            button.setAttribute(
                "aria-expanded",
                String(!isExpanded)
            );

            textWrapper.classList.toggle(
                "is-expanded",
                !isExpanded
            );

            if (textElement) {
                textElement.textContent =
                    isExpanded ? moreText : lessText;
            }
        });
    }

    if (document.readyState === "loading") {
        document.addEventListener(
            "DOMContentLoaded",
            initializeOverview,
            { once: true }
        );
    } else {
        initializeOverview();
    }
})();