"use strict";

(function initializeAcademyLeadership() {
    const leadershipButtonSelector =
        ".js-load-leadership-details";

    const dynamicContentSelector =
        "[data-dynamic-modal-content='true']";

    document.addEventListener(
        "click",
        handleLeadershipDetailsClick
    );

    document.addEventListener(
        "hidden.bs.modal",
        handleModalHidden
    );

    async function handleLeadershipDetailsClick(event) {
        const target = event.target;

        if (!(target instanceof Element)) {
            return;
        }

        const button =
            target.closest(leadershipButtonSelector);

        if (!button) {
            return;
        }

        event.preventDefault();

        const detailsUrl =
            getSafeSameOriginUrl(
                button.dataset.detailsUrl
            );

        const modalId =
            button.dataset.modalId;

        const contentId =
            button.dataset.contentId;

        if (!detailsUrl ||
            !modalId ||
            !contentId) {
            console.error(
                "Invalid leadership modal configuration."
            );

            return;
        }

        await loadDetailsToModal(
            detailsUrl,
            modalId,
            contentId
        );
    }

    async function loadDetailsToModal(
        url,
        modalId,
        contentId
    ) {
        const modalElement =
            document.getElementById(modalId);

        const modalContent =
            document.getElementById(contentId);

        if (!modalElement ||
            !modalContent) {
            console.error(
                "Modal not found:",
                modalId,
                contentId
            );

            return;
        }

        if (typeof bootstrap === "undefined" ||
            !bootstrap.Modal) {
            console.error(
                "Bootstrap Modal is not available."
            );

            return;
        }

        modalContent.replaceChildren(
            createLoadingContent()
        );

        const modal =
            bootstrap.Modal.getOrCreateInstance(
                modalElement,
                {
                    backdrop: true,
                    keyboard: true,
                    focus: true
                }
            );

        modal.show();

        try {
            const response = await fetch(
                url,
                {
                    method: "GET",
                    headers: {
                        "X-Requested-With":
                            "XMLHttpRequest"
                    },
                    credentials: "same-origin"
                }
            );

            if (!response.ok) {
                throw new Error(
                    `Request failed with status ${response.status}`
                );
            }

            const html =
                await response.text();

            modalContent.innerHTML =
                html;
        } catch (error) {
            console.error(
                "Failed to load leadership details.",
                error
            );

            showLoadError(
                modalElement,
                modalContent
            );
        }
    }

    function createLoadingContent() {
        const loading =
            document.createElement("div");

        loading.className =
            "ema-modal-loading";

        const spinner =
            document.createElement("div");

        spinner.className =
            "spinner-border";

        spinner.setAttribute(
            "role",
            "status"
        );

        spinner.setAttribute(
            "aria-hidden",
            "true"
        );

        loading.appendChild(spinner);

        return loading;
    }

    function showLoadError(
        modalElement,
        modalContent
    ) {
        const errorTitle =
            modalElement.dataset.errorTitle ||
            "Error";

        const errorMessage =
            modalElement.dataset.loadErrorMessage ||
            "Failed to load details.";

        const closeLabel =
            modalElement.dataset.closeLabel ||
            "Close";

        const header =
            document.createElement("div");

        header.className =
            "ema-modal-header";

        const title =
            document.createElement("h3");

        title.className =
            "ema-modal-title";

        title.textContent =
            errorTitle;

        const closeButton =
            document.createElement("button");

        closeButton.type =
            "button";

        closeButton.className =
            "ema-modal-close";

        closeButton.setAttribute(
            "data-bs-dismiss",
            "modal"
        );

        closeButton.setAttribute(
            "aria-label",
            closeLabel
        );

        closeButton.textContent =
            "✕";

        const body =
            document.createElement("div");

        body.className =
            "ema-modal-body text-danger text-center";

        body.textContent =
            errorMessage;

        header.appendChild(title);
        header.appendChild(closeButton);

        modalContent.replaceChildren(
            header,
            body
        );
    }

    function handleModalHidden(event) {
        const modalElement =
            event.target;

        if (!(modalElement instanceof Element)) {
            return;
        }

        const modalContent =
            modalElement.querySelector(
                dynamicContentSelector
            );

        if (modalContent) {
            modalContent.replaceChildren();
        }

        removeOrphanedModalState();
    }

    function removeOrphanedModalState() {
        const visibleModal =
            document.querySelector(
                ".modal.show"
            );

        if (visibleModal) {
            return;
        }

        document.body.classList.remove(
            "modal-open"
        );

        document.body.style.removeProperty(
            "overflow"
        );

        document.body.style.removeProperty(
            "padding-right"
        );

        document
            .querySelectorAll(".modal-backdrop")
            .forEach(function removeBackdrop(
                backdrop
            ) {
                backdrop.remove();
            });
    }

    function getSafeSameOriginUrl(value) {
        if (typeof value !== "string") {
            return null;
        }

        const trimmedValue =
            value.trim();

        if (!trimmedValue ||
            !trimmedValue.startsWith("/") ||
            trimmedValue.startsWith("//") ||
            trimmedValue.includes("\\") ||
            trimmedValue.includes("..")) {
            return null;
        }

        try {
            const url =
                new URL(
                    trimmedValue,
                    window.location.origin
                );

            if (url.origin !==
                window.location.origin) {
                return null;
            }

            if (url.protocol !== "http:" &&
                url.protocol !== "https:") {
                return null;
            }

            return url.href;
        } catch {
            return null;
        }
    }
})();