"use strict";

document.addEventListener("DOMContentLoaded", function () {

    const widgets =
        document.querySelectorAll("[data-ema-pillars]");

    widgets.forEach(function (widget) {

        const buttons =
            Array.from(
                widget.querySelectorAll(
                    "[data-pillar-target]"
                )
            );

        const panels =
            Array.from(
                widget.querySelectorAll(
                    ".ema-pillar-panel"
                )
            );

        if (!buttons.length || !panels.length) {
            return;
        }


        function activatePillar(button) {

            const targetId =
                button.getAttribute(
                    "data-pillar-target"
                );

            if (!targetId) {
                return;
            }

            const targetPanel =
                widget.querySelector(
                    "#" + CSS.escape(targetId)
                );

            if (!targetPanel) {
                return;
            }


            buttons.forEach(function (currentButton) {

                const isCurrent =
                    currentButton === button;

                currentButton.classList.toggle(
                    "is-active",
                    isCurrent
                );

                currentButton.setAttribute(
                    "aria-selected",
                    isCurrent ? "true" : "false"
                );

                currentButton.tabIndex =
                    isCurrent ? 0 : -1;
            });


            panels.forEach(function (panel) {

                const isTarget =
                    panel === targetPanel;

                panel.hidden = !isTarget;

                panel.classList.toggle(
                    "is-active",
                    isTarget
                );
            });
        }


        buttons.forEach(function (button, index) {

            button.addEventListener(
                "click",
                function () {
                    activatePillar(button);
                }
            );


            button.addEventListener(
                "keydown",
                function (event) {

                    let nextIndex = null;

                    if (
                        event.key === "ArrowRight" ||
                        event.key === "ArrowDown"
                    ) {
                        nextIndex =
                            (index + 1) %
                            buttons.length;
                    }

                    if (
                        event.key === "ArrowLeft" ||
                        event.key === "ArrowUp"
                    ) {
                        nextIndex =
                            (index - 1 + buttons.length) %
                            buttons.length;
                    }

                    if (event.key === "Home") {
                        nextIndex = 0;
                    }

                    if (event.key === "End") {
                        nextIndex =
                            buttons.length - 1;
                    }


                    if (nextIndex === null) {
                        return;
                    }

                    event.preventDefault();

                    const nextButton =
                        buttons[nextIndex];

                    activatePillar(
                        nextButton
                    );

                    nextButton.focus();
                }
            );

        });

    });

});