"use strict";

// =====================================================
// Language switch
// =====================================================

(() => {
    const languageToggle =
        document.getElementById("language-toggle");

    const selectedCulture =
        document.getElementById("selected-culture");

    if (!languageToggle || !selectedCulture) {
        return;
    }

    languageToggle.addEventListener("click", () => {
        selectedCulture.value =
            languageToggle.dataset.nextCulture || "ar";
    });
})();


// =====================================================
// Mobile navigation
// =====================================================

(() => {
    const navToggle =
        document.getElementById("emaNavToggle");

    const navMenu =
        document.getElementById("emaNavMenu");

    if (!navToggle || !navMenu) {
        return;
    }

    function setNavigationState(isOpen) {
        navMenu.classList.toggle("show", isOpen);

        navToggle.textContent =
            isOpen ? "✕" : "☰";

        navToggle.setAttribute(
            "aria-expanded",
            isOpen ? "true" : "false"
        );
    }

    navToggle.setAttribute(
        "aria-expanded",
        navMenu.classList.contains("show")
            ? "true"
            : "false"
    );

    navToggle.addEventListener("click", () => {
        const isOpen =
            !navMenu.classList.contains("show");

        setNavigationState(isOpen);
    });
})();


// =====================================================
// Theme
// =====================================================

(() => {
    const body = document.body;

    const themeButtons = [
        document.getElementById("theme-toggle"),
        document.getElementById("theme-toggle1")
    ];

    const themeIcons = [
        document.getElementById("theme-icon"),
        document.getElementById("theme-icon1")
    ];

    function updateThemeIcons(isDark) {
        themeIcons.forEach(icon => {
            if (icon) {
                icon.textContent =
                    isDark ? "☀️" : "🌙";
            }
        });
    }

    let savedTheme = null;

    try {
        savedTheme =
            localStorage.getItem("theme");
    } catch {
        savedTheme = null;
    }

    const isDark =
        savedTheme === "dark";

    if (isDark) {
        body.classList.add("dark-theme");
    }

    updateThemeIcons(isDark);

    themeButtons.forEach(button => {
        if (!button) {
            return;
        }

        button.addEventListener("click", () => {
            const dark =
                body.classList.toggle(
                    "dark-theme"
                );

            try {
                localStorage.setItem(
                    "theme",
                    dark ? "dark" : "light"
                );
            } catch {
                // Theme still works even if
                // localStorage is unavailable.
            }

            updateThemeIcons(dark);
        });
    });
})();


// =====================================================
// Bootstrap modals
// =====================================================

document.addEventListener(
    "show.bs.modal",
    event => {
        const modal = event.target;

        if (
            modal instanceof HTMLElement &&
            modal.parentElement !== document.body
        ) {
            document.body.appendChild(modal);
        }
    }
);


document.addEventListener(
    "hide.bs.modal",
    () => {
        if (
            document.activeElement
            instanceof HTMLElement
        ) {
            document.activeElement.blur();
        }
    }
);


document.addEventListener(
    "hidden.bs.modal",
    event => {
        const modal = event.target;

        if (!(modal instanceof HTMLElement)) {
            return;
        }

        modal
            .querySelectorAll(".carousel")
            .forEach(carouselElement => {
                if (
                    typeof window.bootstrap ===
                    "undefined"
                ) {
                    return;
                }

                const instance =
                    window.bootstrap.Carousel
                        .getInstance(
                            carouselElement
                        );

                if (instance) {
                    instance.dispose();
                }
            });

        modal
            .querySelectorAll(
                "[data-dynamic-modal-content='true']"
            )
            .forEach(element => {
                element.replaceChildren();
            });

        document
            .querySelectorAll(".modal-backdrop")
            .forEach(element => {
                element.remove();
            });

        document.body.classList.remove(
            "modal-open"
        );

        document.body.removeAttribute(
            "style"
        );
    }
);


// =====================================================
// Partners slider
// =====================================================

function emaPartnersSlide(direction) {
    const track =
        document.getElementById(
            "emaPartnersTrack"
        );

    if (!track) {
        return;
    }

    const isRtl =
        document.documentElement.dir ===
        "rtl";

    const amount =
        Math.min(
            track.clientWidth * 0.75,
            520
        );

    let value =
        direction === "next"
            ? amount
            : -amount;

    if (isRtl) {
        value *= -1;
    }

    track.scrollBy({
        left: value,
        behavior: "smooth"
    });
}


document.addEventListener(
    "DOMContentLoaded",
    () => {
        const track =
            document.getElementById(
                "emaPartnersTrack"
            );

        if (!track) {
            return;
        }

        let isDown = false;
        let startX = 0;
        let scrollLeft = 0;
        let moved = false;

        track.addEventListener(
            "mousedown",
            event => {
                isDown = true;
                moved = false;

                track.classList.add(
                    "is-dragging"
                );

                startX = event.pageX;
                scrollLeft =
                    track.scrollLeft;
            }
        );

        track.addEventListener(
            "mouseleave",
            () => {
                isDown = false;

                track.classList.remove(
                    "is-dragging"
                );
            }
        );

        track.addEventListener(
            "mouseup",
            () => {
                isDown = false;

                track.classList.remove(
                    "is-dragging"
                );
            }
        );

        track.addEventListener(
            "mousemove",
            event => {
                if (!isDown) {
                    return;
                }

                event.preventDefault();

                const walk =
                    event.pageX - startX;

                if (Math.abs(walk) > 6) {
                    moved = true;
                }

                track.scrollLeft =
                    scrollLeft - walk;
            }
        );

        track
            .querySelectorAll(
                ".ema-link-item"
            )
            .forEach(item => {
                item.addEventListener(
                    "click",
                    () => {
                        if (moved) {
                            return;
                        }

                        const url =
                            item.getAttribute(
                                "data-details-url"
                            );

                        if (
                            !url ||
                            typeof window
                                .loadDetailsToModal !==
                            "function"
                        ) {
                            return;
                        }

                        window
                            .loadDetailsToModal(
                                url,
                                "partnerDetailModal",
                                "partnerDetailModalContent"
                            );
                    }
                );
            });
    }
);


// Backward compatibility for existing markup.
window.emaPartnersSlide =
    emaPartnersSlide;


// =====================================================
// Scroll animation
// Progressive enhancement / SEO-safe / fail-safe
// =====================================================

(() => {
    const root =
        document.documentElement;

    const reducedMotionQuery =
        window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        );

    function showAllSections(sections) {
        sections.forEach(section => {
            section.classList.add(
                "is-visible"
            );
        });

        root.classList.remove(
            "ema-motion-ready"
        );
    }

    function initializeScrollAnimations() {
        const sections =
            document.querySelectorAll(
                ".ema-scroll-section"
            );

        if (!sections.length) {
            return;
        }

        if (reducedMotionQuery.matches) {
            showAllSections(sections);
            return;
        }

        if (
            !("IntersectionObserver" in window)
        ) {
            showAllSections(sections);
            return;
        }

        root.classList.add(
            "ema-motion-ready"
        );

        const viewportHeight =
            window.innerHeight ||
            document.documentElement
                .clientHeight;

        sections.forEach(section => {
            const rect =
                section.getBoundingClientRect();

            if (
                rect.top <
                viewportHeight * 0.92
            ) {
                section.classList.add(
                    "is-visible"
                );
            }
        });

        const observer =
            new IntersectionObserver(
                entries => {
                    entries.forEach(entry => {
                        if (
                            !entry.isIntersecting
                        ) {
                            return;
                        }

                        entry.target.classList.add(
                            "is-visible"
                        );

                        observer.unobserve(
                            entry.target
                        );
                    });
                },
                {
                    threshold: 0.05,
                    rootMargin:
                        "0px 0px 80px 0px"
                }
            );

        sections.forEach(section => {
            if (
                section.classList.contains(
                    "is-visible"
                )
            ) {
                return;
            }

            observer.observe(section);
        });

        window.setTimeout(() => {
            sections.forEach(section => {
                if (
                    !section.classList.contains(
                        "is-visible"
                    )
                ) {
                    section.classList.add(
                        "is-visible"
                    );
                }
            });
        }, 2500);
    }

    if (
        document.readyState === "loading"
    ) {
        document.addEventListener(
            "DOMContentLoaded",
            initializeScrollAnimations,
            { once: true }
        );
    } else {
        initializeScrollAnimations();
    }
})();

// =====================================================
// Chat
// =====================================================

let faqs = [];
let fuse = null;
let faqsLoaded = false;
let faqLoadPromise = null;


// =====================================================
// Load FAQs once
// =====================================================

async function loadFaqsOnce() {

    if (faqsLoaded) {
        return;
    }

    if (faqLoadPromise) {
        return faqLoadPromise;
    }

    faqLoadPromise =
        (async () => {

            try {

                const response =
                    await fetch(
                        "/api/chat/faqs",
                        {
                            method: "GET",
                            credentials: "same-origin",
                            headers: {
                                "Accept":
                                    "application/json"
                            }
                        }
                    );

                if (!response.ok) {
                    throw new Error(
                        "Failed to load FAQs."
                    );
                }

                const data =
                    await response.json();

                if (!Array.isArray(data)) {
                    throw new Error(
                        "Invalid FAQ response."
                    );
                }

                if (
                    typeof window.Fuse !==
                    "function"
                ) {
                    throw new Error(
                        "Fuse.js is unavailable."
                    );
                }

                faqs = data;

                fuse =
                    new window.Fuse(
                        faqs,
                        {
                            keys: [
                                "question"
                            ],
                            threshold: 0.4
                        }
                    );

                faqsLoaded = true;

            } catch (error) {

                console.error(
                    "Failed to initialize chat FAQs:",
                    error
                );

                faqs = [];
                fuse = null;
                faqsLoaded = false;

            } finally {

                faqLoadPromise = null;

            }

        })();

    return faqLoadPromise;
}


// =====================================================
// Safe chat message rendering
// =====================================================

function appendMessage(
    sender,
    text,
    type
) {

    const container =
        document.getElementById(
            "chat-messages"
        );

    if (!container) {
        return;
    }

    const message =
        document.createElement("div");

    message.className =
        `message ${type}`;

    const senderElement =
        document.createElement("b");

    senderElement.textContent =
        `${sender}:`;

    message.appendChild(
        senderElement
    );

    message.appendChild(
        document.createTextNode(
            ` ${String(text ?? "")}`
        )
    );

    container.appendChild(
        message
    );

    container.scrollTop =
        container.scrollHeight;
}


// =====================================================
// Send message
// =====================================================

async function sendMessage() {

    const input =
        document.getElementById(
            "chat-text"
        );

    if (!input) {
        return;
    }

    const text =
        input.value.trim();

    if (!text) {
        return;
    }

    appendMessage(
        "You",
        text,
        "user"
    );

    input.value = "";

    await loadFaqsOnce();

    if (fuse) {

        const results =
            fuse.search(text);

        if (
            results.length > 0 &&
            results[0].item
        ) {

            const answer =
                results[0].item.answer;

            if (
                typeof answer ===
                "string" &&
                answer.trim()
            ) {

                appendMessage(
                    "Bot",
                    answer,
                    "bot"
                );

                return;
            }
        }
    }

    appendMessage(
        "Bot",
        "I don't know the answer. Forwarding...",
        "bot"
    );

    try {

        const response =
            await fetch(
                "/api/chat/ask",
                {
                    method: "POST",

                    credentials:
                        "same-origin",

                    headers: {
                        "Content-Type":
                            "application/json",

                        "Accept":
                            "application/json"
                    },

                    body:
                        JSON.stringify({
                            question: text
                        })
                }
            );

        if (!response.ok) {
            console.error(
                "Chat request failed:",
                response.status
            );
        }

    } catch (error) {

        console.error(
            "Chat request failed:",
            error
        );

    }
}


// =====================================================
// Chat UI
// =====================================================

function initializeChat() {

    const chatToggle =
        document.getElementById(
            "chat-toggle"
        );

    const chatBox =
        document.getElementById(
            "chat-box"
        );

    const chatSend =
        document.getElementById(
            "chat-send"
        );

    const chatText =
        document.getElementById(
            "chat-text"
        );

    if (!chatToggle || !chatBox) {
        return;
    }

    chatToggle.setAttribute(
        "aria-expanded",
        "false"
    );


    // -------------------------------------------------
    // Open / close chat
    // -------------------------------------------------

    chatToggle.addEventListener(
        "click",
        () => {

            const isOpen =
                chatBox.classList.toggle(
                    "is-open"
                );

            chatToggle.textContent =
                isOpen
                    ? "✕"
                    : "💬";

            chatToggle.setAttribute(
                "aria-expanded",
                isOpen
                    ? "true"
                    : "false"
            );


            // FAQs load in background.
            // Opening the UI does NOT depend on them.
            if (isOpen) {

                loadFaqsOnce()
                    .catch(error => {
                        console.error(
                            error
                        );
                    });

            }
        }
    );


    // -------------------------------------------------
    // Send button
    // -------------------------------------------------

    if (chatSend) {

        chatSend.addEventListener(
            "click",
            () => {
                void sendMessage();
            }
        );

    }


    // -------------------------------------------------
    // Enter key
    // -------------------------------------------------

    if (chatText) {

        chatText.addEventListener(
            "keydown",
            event => {

                if (
                    event.key !==
                    "Enter"
                ) {
                    return;
                }

                event.preventDefault();

                void sendMessage();
            }
        );

    }
}


// =====================================================
// Initialize
// =====================================================

if (
    document.readyState ===
    "loading"
) {

    document.addEventListener(
        "DOMContentLoaded",
        initializeChat,
        { once: true }
    );

} else {

    initializeChat();

}



// =====================================================
// Professional Header
// Home scroll state + active navigation
// =====================================================

(() => {
    const header =
        document.querySelector(".ema-header");

    if (!header) {
        return;
    }


    // Home page scroll effect only

    const isHomeHeader =
        header.classList.contains(
            "ema-home-header"
        );

    if (isHomeHeader) {
        function updateHeaderState() {
            header.classList.toggle(
                "ema-header-scrolled",
                window.scrollY > 35
            );
        }

        updateHeaderState();

        window.addEventListener(
            "scroll",
            updateHeaderState,
            { passive: true }
        );
    }


    // Active navigation link

    const currentPath =
        window.location.pathname
            .replace(/\/+$/, "")
            .toLowerCase() || "/";

    const navigationLinks =
        header.querySelectorAll(
            "a.ema-nav-link, a.ema-dropdown-item"
        );

    navigationLinks.forEach(link => {
        const linkPath =
            new URL(
                link.href,
                window.location.origin
            )
                .pathname
                .replace(/\/+$/, "")
                .toLowerCase() || "/";

        const isActive =
            linkPath === currentPath;

        link.classList.toggle(
            "is-active",
            isActive
        );

        if (!isActive) {
            link.removeAttribute(
                "aria-current"
            );

            return;
        }

        link.setAttribute(
            "aria-current",
            "page"
        );

        const parentDropdown =
            link.closest(".dropdown");

        const dropdownButton =
            parentDropdown?.querySelector(
                ".ema-nav-link.dropdown-toggle"
            );

        if (dropdownButton) {
            dropdownButton.classList.add(
                "is-active"
            );
        }
    });
})();