"use strict";

(() => {
    const ROOT_SELECTOR = "[data-dm-popup-root]";
    const STACK_SELECTOR = "[data-dm-popup-stack]";
    const POPUP_SELECTOR = "[data-dm-popup]";
    const CLOSE_SELECTOR = "[data-dm-popup-close]";
    const STORAGE_PREFIX = "ema:dynamic-media-popup:";
    const DESKTOP_BREAKPOINT = 768;
    const MAX_PER_DESKTOP_STACK = 3;
    const MAX_ON_MOBILE = 3;
    const CLOSE_ANIMATION_MS = 280;

    const parseSeconds = (value, maximum) => {
        const parsed = Number.parseInt(value || "0", 10);

        if (!Number.isFinite(parsed)) {
            return 0;
        }

        return Math.min(Math.max(parsed, 0), maximum) * 1000;
    };

    const canUseSessionStorage = () => {
        try {
            const key = `${STORAGE_PREFIX}test`;
            window.sessionStorage.setItem(key, "1");
            window.sessionStorage.removeItem(key);
            return true;
        }
        catch {
            return false;
        }
    };

    const storageAvailable = canUseSessionStorage();

    const storageKey = (popup) => {
        const groupKey = popup.dataset.dmPopupGroup || "";
        return `${STORAGE_PREFIX}${groupKey}`;
    };

    const wasHandledThisSession = (popup) => {
        if (!storageAvailable ||
            (popup.dataset.dmPopupDisplay || "").toLowerCase() !== "oncepersession") {
            return false;
        }

        try {
            return window.sessionStorage.getItem(storageKey(popup)) === "1";
        }
        catch {
            return false;
        }
    };

    const rememberForSession = (popup) => {
        if (!storageAvailable ||
            (popup.dataset.dmPopupDisplay || "").toLowerCase() !== "oncepersession") {
            return;
        }

        try {
            window.sessionStorage.setItem(storageKey(popup), "1");
        }
        catch {
            // Storage may be blocked by browser privacy settings.
        }
    };

    const matchesDevice = (popup) => {
        const target = (popup.dataset.dmPopupDevice || "All").toLowerCase();
        const isMobile = window.innerWidth < DESKTOP_BREAKPOINT;

        if (target === "mobile") {
            return isMobile;
        }

        if (target === "desktop") {
            return !isMobile;
        }

        return true;
    };

    const initializeRoot = (root) => {
        const stacks = Array.from(root.querySelectorAll(STACK_SELECTOR));
        const popups = Array.from(root.querySelectorAll(POPUP_SELECTOR));

        if (popups.length === 0) {
            return;
        }

        const states = new Map();

        popups.forEach((popup, domIndex) => {
            states.set(popup, {
                domIndex,
                ready: false,
                closed: wasHandledThisSession(popup),
                visible: false,
                autoCloseId: null,
                revealId: null
            });
        });

        const clearAutoClose = (popup) => {
            const state = states.get(popup);

            if (!state || state.autoCloseId === null) {
                return;
            }

            window.clearTimeout(state.autoCloseId);
            state.autoCloseId = null;
        };

        const pauseMedia = (popup) => {
            popup.querySelectorAll("video").forEach((video) => {
                video.pause();
            });
        };

        const hideImmediately = (popup) => {
            const state = states.get(popup);

            if (!state) {
                return;
            }

            clearAutoClose(popup);
            pauseMedia(popup);
            popup.classList.remove("is-visible", "is-closing");
            popup.hidden = true;
            state.visible = false;
        };

        const sortValue = (popup) => {
            const parsed = Number.parseInt(popup.dataset.dmPopupSort || "0", 10);
            return Number.isFinite(parsed) ? parsed : 0;
        };

        const orderedEligible = (collection) => collection
            .filter((popup) => {
                const state = states.get(popup);
                return state && state.ready && !state.closed && matchesDevice(popup);
            })
            .sort((first, second) => {
                const bySort = sortValue(first) - sortValue(second);

                if (bySort !== 0) {
                    return bySort;
                }

                return states.get(first).domIndex - states.get(second).domIndex;
            });

        const startAutoClose = (popup) => {
            const state = states.get(popup);

            if (!state || state.autoCloseId !== null) {
                return;
            }

            const duration = parseSeconds(
                popup.dataset.dmPopupAutoClose,
                3600
            );

            if (duration === 0) {
                return;
            }

            state.autoCloseId = window.setTimeout(() => {
                closePopup(popup);
            }, duration);
        };

        const showPopup = (popup) => {
            const state = states.get(popup);

            if (!state || state.visible || state.closed) {
                return;
            }

            popup.hidden = false;
            state.visible = true;
            rememberForSession(popup);

            window.requestAnimationFrame(() => {
                window.requestAnimationFrame(() => {
                    if (!state.closed && state.visible) {
                        popup.classList.add("is-visible");
                    }
                });
            });

            startAutoClose(popup);
        };

        const rebalance = () => {
            const allowed = new Set();
            const isMobile = window.innerWidth < DESKTOP_BREAKPOINT;

            if (isMobile) {
                orderedEligible(popups)
                    .slice(0, MAX_ON_MOBILE)
                    .forEach((popup) => allowed.add(popup));
            }
            else {
                stacks.forEach((stack) => {
                    orderedEligible(Array.from(stack.querySelectorAll(POPUP_SELECTOR)))
                        .slice(0, MAX_PER_DESKTOP_STACK)
                        .forEach((popup) => allowed.add(popup));
                });
            }

            popups.forEach((popup) => {
                const state = states.get(popup);

                if (!state || state.closed) {
                    hideImmediately(popup);
                    return;
                }

                if (allowed.has(popup)) {
                    showPopup(popup);
                }
                else {
                    hideImmediately(popup);
                }
            });
        };

        const closePopup = (popup) => {
            const state = states.get(popup);

            if (!state || state.closed) {
                return;
            }

            state.closed = true;
            rememberForSession(popup);
            clearAutoClose(popup);
            pauseMedia(popup);
            popup.classList.remove("is-visible");
            popup.classList.add("is-closing");

            window.setTimeout(() => {
                hideImmediately(popup);
                rebalance();
            }, CLOSE_ANIMATION_MS);
        };

        popups.forEach((popup) => {
            const state = states.get(popup);

            if (!state || state.closed) {
                hideImmediately(popup);
                return;
            }

            const closeButton = popup.querySelector(CLOSE_SELECTOR);

            if (closeButton) {
                closeButton.addEventListener("click", () => {
                    closePopup(popup);
                });
            }

            const delay = parseSeconds(popup.dataset.dmPopupDelay, 300);

            state.revealId = window.setTimeout(() => {
                state.revealId = null;
                state.ready = true;
                rebalance();
            }, delay);
        });

        let resizeId = null;

        window.addEventListener("resize", () => {
            if (resizeId !== null) {
                window.clearTimeout(resizeId);
            }

            resizeId = window.setTimeout(() => {
                resizeId = null;
                rebalance();
            }, 120);
        }, { passive: true });

        document.addEventListener("keydown", (event) => {
            if (event.key !== "Escape") {
                return;
            }

            const visible = popups.filter((popup) => {
                const state = states.get(popup);
                return state && state.visible && !state.closed;
            });

            const lastVisible = visible.at(-1);

            if (lastVisible) {
                closePopup(lastVisible);
            }
        });

        rebalance();
    };

    const initialize = () => {
        document.querySelectorAll(ROOT_SELECTOR).forEach(initializeRoot);
    };

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", initialize, { once: true });
    }
    else {
        initialize();
    }
})();
