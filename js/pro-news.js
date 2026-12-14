"use strict";

(function initializeProNews() {
    const newsSections =
        document.querySelectorAll(".ema-pro-news");

    if (!newsSections.length) {
        return;
    }

    newsSections.forEach(function (newsSection) {
        if (newsSection.dataset.initialized === "true") {
            return;
        }

        newsSection.dataset.initialized = "true";

        const mainTitle =
            newsSection.querySelector("#proNewsTitle");

        const mainImage =
            newsSection.querySelector("#proNewsImage");

        const emptyImage =
            newsSection.querySelector("#proNewsImageEmpty");

        const detailsLink =
            newsSection.querySelector("#proNewsMore");

        const facebookLink =
            newsSection.querySelector("#proNewsFacebookShare");

        initializeFacebookLink(facebookLink);

        newsSection.addEventListener(
            "click",
            function (event) {
                const target = event.target;

                if (!(target instanceof Element)) {
                    return;
                }

                const tab =
                    target.closest(".ema-pro-news-tab");

                if (!tab ||
                    !newsSection.contains(tab)) {
                    return;
                }

                newsSection
                    .querySelectorAll(".ema-pro-news-tab")
                    .forEach(function (item) {
                        item.classList.remove("active");
                        item.setAttribute(
                            "aria-pressed",
                            "false"
                        );
                    });

                tab.classList.add("active");
                tab.setAttribute(
                    "aria-pressed",
                    "true"
                );

                const title =
                    tab.dataset.title || "";

                const image =
                    getSafeLocalUrl(
                        tab.dataset.image
                    );

                const detailsUrl =
                    getSafeLocalUrl(
                        tab.dataset.url
                    );

                const sharePath =
                    getSafeLocalUrl(
                        tab.dataset.shareUrl
                    );

                if (mainTitle) {
                    mainTitle.textContent = title;
                }

                if (detailsLink && detailsUrl) {
                    detailsLink.setAttribute(
                        "href",
                        detailsUrl
                    );
                }

                updateFacebookLink(
                    facebookLink,
                    sharePath,
                    title
                );

                updateMainImage(
                    mainImage,
                    emptyImage,
                    image,
                    title
                );
            }
        );
    });
})();

function initializeFacebookLink(facebookLink) {
    if (!facebookLink) {
        return;
    }

    const sharePath =
        getSafeLocalUrl(
            facebookLink.dataset.shareUrl
        );

    updateFacebookLink(
        facebookLink,
        sharePath,
        ""
    );
}

function updateFacebookLink(
    facebookLink,
    sharePath,
    title
) {
    if (!facebookLink) {
        return;
    }

    if (!sharePath) {
        facebookLink.setAttribute("href", "#");
        facebookLink.removeAttribute("data-share-url");
        return;
    }

    const absoluteShareUrl =
        buildCurrentOriginUrl(sharePath);

    if (!absoluteShareUrl) {
        facebookLink.setAttribute("href", "#");
        return;
    }

    const facebookShareUrl =
        "https://www.facebook.com/" +
        "sharer/sharer.php?u=" +
        encodeURIComponent(absoluteShareUrl);

    facebookLink.dataset.shareUrl = sharePath;

    facebookLink.setAttribute(
        "href",
        facebookShareUrl
    );

    if (title) {
        facebookLink.setAttribute(
            "aria-label",
            "Share: " + title
        );
    }
}

function buildCurrentOriginUrl(relativePath) {
    const safePath =
        getSafeLocalUrl(relativePath);

    if (!safePath) {
        return null;
    }

    try {
        const url = new URL(
            safePath,
            window.location.origin
        );

        if (url.origin !== window.location.origin) {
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

function updateMainImage(
    mainImage,
    emptyImage,
    imageUrl,
    title
) {
    if (!mainImage || !emptyImage) {
        return;
    }

    if (!imageUrl) {
        mainImage.hidden = true;
        mainImage.removeAttribute("src");
        mainImage.setAttribute("alt", "");

        emptyImage.hidden = false;
        return;
    }

    mainImage.style.opacity = "0";
    mainImage.style.transform = "scale(1.04)";

    window.setTimeout(function () {
        mainImage.setAttribute(
            "src",
            imageUrl
        );

        mainImage.setAttribute(
            "alt",
            title
        );

        mainImage.hidden = false;
        emptyImage.hidden = true;

        mainImage.style.opacity = "1";
        mainImage.style.transform = "scale(1)";
    }, 140);
}

function getSafeLocalUrl(value) {
    if (typeof value !== "string") {
        return null;
    }

    const trimmedValue = value.trim();

    if (!trimmedValue ||
        trimmedValue.includes("\\") ||
        trimmedValue.includes("..") ||
        trimmedValue.startsWith("//")) {
        return null;
    }

    if (!trimmedValue.startsWith("/")) {
        return null;
    }

    try {
        const url = new URL(
            trimmedValue,
            "https://local.invalid"
        );

        if (url.origin !== "https://local.invalid") {
            return null;
        }

        return (
            url.pathname +
            url.search +
            url.hash
        );
    } catch {
        return null;
    }
}