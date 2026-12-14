"use strict";

(() => {

    const SELECTORS = {
        section: "[data-dm-section]",
        item: "[data-dm-item]",
        previous: "[data-dm-prev]",
        next: "[data-dm-next]",
        dot: "[data-dm-dot]"
    };

    const reducedMotionQuery =
        window.matchMedia("(prefers-reduced-motion: reduce)");

    const initializeSection = (section) => {

        const layout =
            (section.dataset.dmLayout || "").toLowerCase();

        if (layout !== "slider") {
            return;
        }

        const items =
            Array.from(section.querySelectorAll(SELECTORS.item));

        if (items.length <= 1) {
            return;
        }

        const previousButton =
            section.querySelector(SELECTORS.previous);

        const nextButton =
            section.querySelector(SELECTORS.next);

        const dots =
            Array.from(section.querySelectorAll(SELECTORS.dot));

        const autoPlay =
            section.dataset.dmAutoplay === "true";

        const loop =
            section.dataset.dmLoop === "true";

        const parsedInterval =
            Number.parseInt(section.dataset.dmInterval || "5000", 10);

        const interval =
            Number.isFinite(parsedInterval)
                ? Math.min(Math.max(parsedInterval, 2000), 60000)
                : 5000;

        let currentIndex = 0;
        let timerId = null;


        const pauseVideos = (exceptIndex) => {

            items.forEach((item, index) => {

                if (index === exceptIndex) {
                    return;
                }

                const videos =
                    item.querySelectorAll("video");

                videos.forEach((video) => {
                    video.pause();
                });
            });
        };


        const normalizeIndex = (index) => {

            if (loop) {

                if (index < 0) {
                    return items.length - 1;
                }

                if (index >= items.length) {
                    return 0;
                }

                return index;
            }

            return Math.min(
                Math.max(index, 0),
                items.length - 1
            );
        };


        const updateNavigationState = () => {

            if (loop) {
                return;
            }

            if (previousButton) {
                previousButton.disabled =
                    currentIndex === 0;
            }

            if (nextButton) {
                nextButton.disabled =
                    currentIndex === items.length - 1;
            }
        };


        const showSlide = (requestedIndex) => {

            const nextIndex =
                normalizeIndex(requestedIndex);

            if (nextIndex === currentIndex &&
                items[currentIndex].classList.contains("is-active")) {

                updateNavigationState();
                return;
            }

            currentIndex = nextIndex;

            items.forEach((item, index) => {

                const active =
                    index === currentIndex;

                item.classList.toggle(
                    "is-active",
                    active
                );

                item.setAttribute(
                    "aria-hidden",
                    active ? "false" : "true"
                );
            });

            dots.forEach((dot, index) => {

                const active =
                    index === currentIndex;

                dot.classList.toggle(
                    "is-active",
                    active
                );

                dot.setAttribute(
                    "aria-current",
                    active ? "true" : "false"
                );
            });

            pauseVideos(currentIndex);
            updateNavigationState();
        };


        const stopAutoPlay = () => {

            if (timerId !== null) {

                window.clearInterval(timerId);

                timerId = null;
            }
        };


        const startAutoPlay = () => {

            stopAutoPlay();

            if (!autoPlay ||
                reducedMotionQuery.matches ||
                document.hidden) {

                return;
            }

            timerId =
                window.setInterval(() => {

                    if (!loop &&
                        currentIndex === items.length - 1) {

                        stopAutoPlay();
                        return;
                    }

                    showSlide(currentIndex + 1);

                }, interval);
        };


        const restartAutoPlay = () => {

            stopAutoPlay();
            startAutoPlay();
        };


        if (previousButton) {

            previousButton.addEventListener(
                "click",
                () => {

                    showSlide(currentIndex - 1);
                    restartAutoPlay();
                }
            );
        }


        if (nextButton) {

            nextButton.addEventListener(
                "click",
                () => {

                    showSlide(currentIndex + 1);
                    restartAutoPlay();
                }
            );
        }


        dots.forEach((dot) => {

            dot.addEventListener(
                "click",
                () => {

                    const target =
                        Number.parseInt(
                            dot.dataset.dmTarget || "",
                            10
                        );

                    if (!Number.isInteger(target)) {
                        return;
                    }

                    showSlide(target);
                    restartAutoPlay();
                }
            );
        });


        section.addEventListener(
            "mouseenter",
            stopAutoPlay
        );


        section.addEventListener(
            "mouseleave",
            startAutoPlay
        );


        section.addEventListener(
            "focusin",
            stopAutoPlay
        );


        section.addEventListener(
            "focusout",
            (event) => {

                if (section.contains(event.relatedTarget)) {
                    return;
                }

                startAutoPlay();
            }
        );


        section.querySelectorAll("video")
            .forEach((video) => {

                video.addEventListener(
                    "play",
                    stopAutoPlay
                );

                video.addEventListener(
                    "ended",
                    startAutoPlay
                );
            });


        document.addEventListener(
            "visibilitychange",
            () => {

                if (document.hidden) {
                    stopAutoPlay();
                }
                else {
                    startAutoPlay();
                }
            }
        );


        const handleMotionPreferenceChange = () => {

            if (reducedMotionQuery.matches) {
                stopAutoPlay();
            }
            else {
                startAutoPlay();
            }
        };


        if (typeof reducedMotionQuery.addEventListener === "function") {

            reducedMotionQuery.addEventListener(
                "change",
                handleMotionPreferenceChange
            );
        }


        showSlide(0);
        startAutoPlay();
    };


    const initialize = () => {

        document
            .querySelectorAll(SELECTORS.section)
            .forEach(initializeSection);
    };


    if (document.readyState === "loading") {

        document.addEventListener(
            "DOMContentLoaded",
            initialize,
            { once: true }
        );
    }
    else {
        initialize();
    }

})();