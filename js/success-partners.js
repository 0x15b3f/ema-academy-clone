"use strict";

(function initializeSuccessPartners() {
    const partnerButtonSelector =
        ".js-load-partner-details";

    const sliderButtonSelector =
        ".js-partners-slide";

    const dynamicContentSelector =
        "[data-dynamic-modal-content='true']";

    document.addEventListener(
        "click",
        handleDocumentClick
    );

    document.addEventListener(
        "keydown",
        handlePartnerKeydown
    );

    document.addEventListener(
        "hidden.bs.modal",
        handleModalHidden
    );

    function handleDocumentClick(event) {
        handlePartnerSliderClick(event);
        handlePartnerDetailsClick(event);
    }

    function handlePartnerSliderClick(event) {
        const target =
            event.target;

        if (!(target instanceof Element)) {
            return;
        }

        const button =
            target.closest(
                sliderButtonSelector
            );

        if (!button) {
            return;
        }

        event.preventDefault();

        const direction =
            button.dataset.slideDirection;

        const trackId =
            button.dataset.trackId;

        if ((direction !== "prev" &&
            direction !== "next") ||
            !trackId) {
            console.error(
                "Invalid partner slider configuration."
            );

            return;
        }

        const track =
            document.getElementById(trackId);

        if (!track) {
            console.error(
                "Partner slider track not found:",
                trackId
            );

            return;
        }

        const item =
            track.querySelector(
                ".ema-link-item"
            );

        const itemWidth =
            item instanceof HTMLElement
                ? item.getBoundingClientRect().width
                : 0;

        const trackStyles =
            window.getComputedStyle(track);

        const gap =
            Number.parseFloat(
                trackStyles.columnGap ||
                trackStyles.gap ||
                "0"
            ) || 0;

        const fallbackAmount =
            Math.max(
                track.clientWidth * 0.8,
                250
            );

        const scrollAmount =
            itemWidth > 0
                ? itemWidth + gap
                : fallbackAmount;

        const isRtl =
            window.getComputedStyle(track)
                .direction === "rtl";

        let left =
            direction === "next"
                ? scrollAmount
                : -scrollAmount;

        if (isRtl) {
            left *= -1;
        }

        track.scrollBy({
            left,
            behavior: "smooth"
        });
    }

    async function handlePartnerDetailsClick(event) {
        const target =
            event.target;

        if (!(target instanceof Element)) {
            return;
        }

        const button =
            target.closest(
                partnerButtonSelector
            );

        if (!button) {
            return;
        }

        event.preventDefault();

        await openPartnerDetails(button);
    }

    async function openPartnerDetails(button) {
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
                "Invalid partner modal configuration."
            );

            return;
        }

        await loadDetailsToModal(
            detailsUrl,
            modalId,
            contentId
        );
    }

    function handlePartnerKeydown(event) {
        if (event.key !== "Enter" &&
            event.key !== " ") {
            return;
        }

        const target =
            event.target;

        if (!(target instanceof Element)) {
            return;
        }

        const partner =
            target.closest(
                partnerButtonSelector
            );

        if (!partner) {
            return;
        }

        event.preventDefault();

        openPartnerDetails(partner);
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
            const response =
                await fetch(
                    url,
                    {
                        method: "GET",
                        headers: {
                            "X-Requested-With":
                                "XMLHttpRequest"
                        },
                        credentials:
                            "same-origin"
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
                "Failed to load partner details.",
                error
            );

            showLoadError(
                modalElement,
                modalContent
            );
        }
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
            disposeCarousels(
                modalContent
            );

            modalContent.replaceChildren();
        }

        removeOrphanedModalState();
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
            .querySelectorAll(
                ".modal-backdrop"
            )
            .forEach(
                function removeBackdrop(
                    backdrop
                ) {
                    backdrop.remove();
                }
            );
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