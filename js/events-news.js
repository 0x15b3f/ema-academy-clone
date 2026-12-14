"use strict";

(function initializeEventsNewsSharing() {

    const selector =
        ".ema-news-facebook-share";

    const shareLinks =
        document.querySelectorAll(selector);

    if (!shareLinks.length) {
        return;
    }

    shareLinks.forEach(function (shareLink) {

        if (!(shareLink instanceof HTMLAnchorElement)) {
            return;
        }

        const relativeUrl =
            getSafeLocalUrl(
                shareLink.dataset.shareUrl
            );

        if (!relativeUrl) {
            disableShareLink(shareLink);
            return;
        }

        const absoluteUrl =
            buildCurrentOriginUrl(
                relativeUrl
            );

        if (!absoluteUrl) {
            disableShareLink(shareLink);
            return;
        }

        const facebookUrl =
            buildFacebookShareUrl(
                absoluteUrl
            );

        if (!facebookUrl) {
            disableShareLink(shareLink);
            return;
        }

        shareLink.setAttribute(
            "href",
            facebookUrl
        );
    });

})();


function buildFacebookShareUrl(pageUrl) {

    try {
        const page =
            new URL(pageUrl);

        if (page.protocol !== "http:" &&
            page.protocol !== "https:") {
            return null;
        }

        const facebookUrl =
            new URL(
                "https://www.facebook.com/sharer/sharer.php"
            );

        facebookUrl.searchParams.set(
            "u",
            page.href
        );

        return facebookUrl.href;

    } catch {
        return null;
    }
}


function buildCurrentOriginUrl(relativePath) {

    const safePath =
        getSafeLocalUrl(
            relativePath
        );

    if (!safePath) {
        return null;
    }

    try {
        const url =
            new URL(
                safePath,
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


function getSafeLocalUrl(value) {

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
        const testUrl =
            new URL(
                trimmedValue,
                "https://local.invalid"
            );

        if (testUrl.origin !==
            "https://local.invalid") {
            return null;
        }

        return (
            testUrl.pathname +
            testUrl.search +
            testUrl.hash
        );

    } catch {
        return null;
    }
}


function disableShareLink(shareLink) {

    shareLink.setAttribute(
        "href",
        "#"
    );

    shareLink.removeAttribute(
        "data-share-url"
    );

    shareLink.setAttribute(
        "aria-disabled",
        "true"
    );

    shareLink.setAttribute(
        "tabindex",
        "-1"
    );
}