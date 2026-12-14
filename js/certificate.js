"use strict";

(function initializeCertificates() {
    const certificateButtonSelector =
        ".js-load-certificate-details";

    const dynamicContentSelector =
        "[data-dynamic-modal-content='true']";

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

    function createErrorContent(
        message,
        titleText,
        closeLabel
    ) {
        const fragment =
            document.createDocumentFragment();

        const header =
            document.createElement("div");

        header.className =
            "ema-modal-header";

        const title =
            document.createElement("h3");

        title.className =
            "ema-modal-title";

        title.textContent =
            titleText || "خطأ";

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
            closeLabel || "Close"
        );

        closeButton.textContent =
            "✕";

        const body =
            document.createElement("div");

        body.className =
            "ema-modal-body text-danger text-center";

        body.textContent =
            message || "فشل تحميل التفاصيل.";

        header.appendChild(title);
        header.appendChild(closeButton);

        fragment.appendChild(header);
        fragment.appendChild(body);

        return fragment;
    }

    function initializeCarousels(container) {
        if (typeof bootstrap === "undefined" ||
            !bootstrap.Carousel) {
            return;
        }

        const carouselElements =
            container.querySelectorAll(
                ".carousel"
            );

        carouselElements.forEach(
            function initializeCarousel(
                carouselElement
            ) {
                const existingInstance =
                    bootstrap.Carousel.getInstance(
                        carouselElement
                    );

                if (existingInstance) {
                    existingInstance.dispose();
                }

                new bootstrap.Carousel(
                    carouselElement,
                    {
                        interval: 4500,
                        ride: "carousel",
                        touch: true,
                        pause: false,
                        wrap: true
                    }
                );
            }
        );
    }

    function disposeCarousels(container) {
        if (typeof bootstrap === "undefined" ||
            !bootstrap.Carousel) {
            return;
        }

        container
            .querySelectorAll(".carousel")
            .forEach(
                function disposeCarousel(
                    carouselElement
                ) {
                    const instance =
                        bootstrap.Carousel.getInstance(
                            carouselElement
                        );

                    if (instance) {
                        instance.dispose();
                    }
                }
            );
    }

    async function loadDetailsToModal(
        url,
        modalId,
        contentId
    ) {
        const safeUrl =
            getSafeSameOriginUrl(url);

        if (!safeUrl) {
            console.error(
                "Invalid certificate details URL."
            );

            return;
        }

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
            const response =
                await fetch(
                    safeUrl,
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

            initializeCarousels(
                modalContent
            );
        } catch (error) {
            console.error(
                "Failed to load certificate details.",
                error
            );

            const errorMessage =
                modalElement.dataset.loadErrorMessage ||
                "فشل تحميل التفاصيل.";

            const errorTitle =
                modalElement.dataset.errorTitle ||
                "خطأ";

            const closeLabel =
                modalElement.dataset.closeLabel ||
                "Close";

            modalContent.replaceChildren(
                createErrorContent(
                    errorMessage,
                    errorTitle,
                    closeLabel
                )
            );
        }
    }

    function handleCertificateClick(event) {
        const target =
            event.target;

        if (!(target instanceof Element)) {
            return;
        }

        const button =
            target.closest(
                certificateButtonSelector
            );

        if (!button) {
            return;
        }

        event.preventDefault();

        const detailsUrl =
            button.dataset.detailsUrl;

        const modalId =
            button.dataset.modalId;

        const contentId =
            button.dataset.contentId;

        if (!detailsUrl ||
            !modalId ||
            !contentId) {
            console.error(
                "Invalid certificate modal configuration."
            );

            return;
        }

        loadDetailsToModal(
            detailsUrl,
            modalId,
            contentId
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

        if (!modalContent) {
            return;
        }

        disposeCarousels(modalContent);
        modalContent.replaceChildren();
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

    document.addEventListener(
        "click",
        handleCertificateClick
    );

    document.addEventListener(
        "hidden.bs.modal",
        handleModalHidden
    );
})();