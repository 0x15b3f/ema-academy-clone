// Please see documentation at https://learn.microsoft.com/aspnet/core/client-side/bundling-and-minification
// for details on configuring this project to bundle and minify static web assets.

// Write your JavaScript code.
"use strict";

document.addEventListener("click", function (event) {
    const backButton =
        event.target.closest(".js-history-back");

    if (!backButton) {
        return;
    }

    if (window.history.length > 1) {
        window.history.back();
        return;
    }

    window.location.href = "/";
});