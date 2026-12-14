"use strict";

(function initializeTrackRequest() {
    var form = document.getElementById("trackRequestForm");

    if (!form) {
        return;
    }

    var CAPTCHA_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    var CAPTCHA_LENGTH = 5;
    var STATUS_PAGE = "status/index.html";

    var idInput = document.getElementById("IdNo");
    var captchaInput = document.getElementById("CaptchaInput");
    var captchaImage = document.getElementById("captchaImage");
    var refreshButton = document.getElementById("refreshCaptcha");
    var idError = document.getElementById("IdNoValidation");
    var captchaError = document.getElementById("CaptchaInputValidation");

    var captchaCode = "";

    function randomBetween(min, max) {
        return Math.random() * (max - min) + min;
    }

    function buildCode() {
        var code = "";

        for (var index = 0; index < CAPTCHA_LENGTH; index += 1) {
            code += CAPTCHA_ALPHABET.charAt(
                Math.floor(Math.random() * CAPTCHA_ALPHABET.length)
            );
        }

        return code;
    }

    function drawCaptcha(code) {
        var canvas = document.createElement("canvas");

        canvas.width = 320;
        canvas.height = 108;

        var context = canvas.getContext("2d");

        if (!context) {
            return "";
        }

        var background = context.createLinearGradient(0, 0, 320, 108);

        background.addColorStop(0, "#ffffff");
        background.addColorStop(1, "#f5f1e6");

        context.fillStyle = background;
        context.fillRect(0, 0, 320, 108);

        for (var dot = 0; dot < 70; dot += 1) {
            context.beginPath();
            context.fillStyle = "rgba(15,42,68," + randomBetween(0.05, 0.16).toFixed(2) + ")";
            context.arc(
                randomBetween(0, 320),
                randomBetween(0, 108),
                randomBetween(1, 2.4),
                0,
                Math.PI * 2
            );
            context.fill();
        }

        for (var line = 0; line < 3; line += 1) {
            context.beginPath();
            context.strokeStyle = line % 2 === 0
                ? "rgba(201,163,78,.40)"
                : "rgba(15,42,68,.20)";
            context.lineWidth = randomBetween(1, 2);
            context.moveTo(randomBetween(0, 40), randomBetween(12, 96));
            context.bezierCurveTo(
                randomBetween(80, 140),
                randomBetween(0, 108),
                randomBetween(180, 240),
                randomBetween(0, 108),
                randomBetween(280, 320),
                randomBetween(12, 96)
            );
            context.stroke();
        }

        var colors = ["#0f2a44", "#1b3f63", "#8a6b28", "#123a5c"];
        var step = 320 / CAPTCHA_LENGTH;

        context.textAlign = "center";
        context.textBaseline = "middle";

        for (var index = 0; index < code.length; index += 1) {
            context.save();
            context.translate(
                step * index + step / 2 + randomBetween(-3, 3),
                54 + randomBetween(-7, 7)
            );
            context.rotate(randomBetween(-0.20, 0.20));
            context.font = "700 " + Math.round(randomBetween(48, 56)) +
                "px 'Cairo','Segoe UI',Arial,sans-serif";
            context.fillStyle = colors[index % colors.length];
            context.fillText(code.charAt(index), 0, 0);
            context.restore();
        }

        return canvas.toDataURL("image/png");
    }

    function refreshCaptcha() {
        captchaCode = buildCode();

        if (captchaImage) {
            captchaImage.src = drawCaptcha(captchaCode);
            captchaImage.setAttribute("data-captcha-ready", "true");
        }
    }

    function setMessage(element, message) {
        if (!element) {
            return;
        }

        element.textContent = message || "";
        element.classList.toggle("field-validation-error", Boolean(message));
        element.classList.toggle("field-validation-valid", !message);
    }

    function markInput(input, invalid) {
        if (!input) {
            return;
        }

        input.classList.toggle("input-validation-error", invalid);
        input.setAttribute("aria-invalid", invalid ? "true" : "false");
    }

    function clearMessages() {
        setMessage(idError, "");
        setMessage(captchaError, "");
        markInput(idInput, false);
        markInput(captchaInput, false);
    }

    function goToStatus(idValue) {
        window.location.href = STATUS_PAGE + "?IdNo=" + encodeURIComponent(idValue);
    }

    function handleSubmit(event) {
        if (event) {
            event.preventDefault();
        }

        clearMessages();

        var idValue = idInput ? idInput.value.replace(/\s+/g, "") : "";
        var captchaValue = captchaInput ? captchaInput.value.trim() : "";

        if (!idValue) {
            setMessage(idError, "الرقم القومي مطلوب.");
            markInput(idInput, true);

            if (idInput) {
                idInput.focus();
            }

            return;
        }

        if (!/^[0-9]{14}$/.test(idValue)) {
            setMessage(idError, "الرقم القومي يجب أن يتكون من 14 رقمًا.");
            markInput(idInput, true);

            if (idInput) {
                idInput.focus();
            }

            return;
        }

        if (!captchaValue) {
            setMessage(captchaError, "رمز التحقق مطلوب.");
            markInput(captchaInput, true);

            if (captchaInput) {
                captchaInput.focus();
            }

            return;
        }

        if (captchaValue.toUpperCase() !== captchaCode) {
            setMessage(captchaError, "رمز التحقق غير صحيح، تم تحديث الرمز. جرّب الرمز الجديد.");
            markInput(captchaInput, true);

            if (captchaInput) {
                captchaInput.value = "";
                captchaInput.focus();
            }

            refreshCaptcha();

            return;
        }

        goToStatus(idValue);
    }

    refreshCaptcha();

    if (refreshButton) {
        refreshButton.addEventListener("click", function handleRefreshClick() {
            setMessage(captchaError, "");
            markInput(captchaInput, false);

            if (captchaInput) {
                captchaInput.value = "";
            }

            refreshCaptcha();
        });
    }

    [idInput, captchaInput].forEach(function bindClear(input) {
        if (!input) {
            return;
        }

        input.addEventListener("input", function handleInput() {
            markInput(input, false);

            if (input === idInput) {
                setMessage(idError, "");
            } else {
                setMessage(captchaError, "");
            }
        });
    });

    form.addEventListener("submit", handleSubmit, true);
})();
