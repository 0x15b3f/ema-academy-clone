"use strict";

function loadDetailsToModal(url, modalId, contentId) {
    const modalElement = document.getElementById(modalId);
    const modalContent = document.getElementById(contentId);

    if (!modalElement || !modalContent) {
        console.error("Modal not found:", modalId, contentId);
        return;
    }

    modalContent.innerHTML = `
        <div class="ema-modal-loading">
            <div class="spinner-border" role="status"></div>
        </div>
    `;

    const modal = bootstrap.Modal.getOrCreateInstance(
        modalElement,
        {
            backdrop: true,
            keyboard: true,
            focus: true
        }
    );

    modal.show();

    fetch(url, {
        method: "GET",
        headers: {
            "X-Requested-With": "XMLHttpRequest"
        }
    })
        .then(response => {
            if (!response.ok) {
                throw new Error("Request failed");
            }

            return response.text();
        })
        .then(html => {
            modalContent.innerHTML = html;

            modalContent
                .querySelectorAll(".carousel")
                .forEach(carouselElement => {
                    const oldInstance =
                        bootstrap.Carousel.getInstance(
                            carouselElement
                        );

                    if (oldInstance) {
                        oldInstance.dispose();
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
                });
        })
        .catch(error => {
            console.error(error);

            modalContent.innerHTML = `
                <div class="ema-modal-header">
                    <h3 class="ema-modal-title">خطأ</h3>

                    <button type="button"
                            class="ema-modal-close"
                            data-bs-dismiss="modal">
                        ✕
                    </button>
                </div>

                <div class="ema-modal-body text-danger text-center">
                    فشل تحميل التفاصيل.
                </div>
            `;
        });
}

document.addEventListener(
    "hidden.bs.modal",
    event => {
        const modalElement = event.target;

        if (!(modalElement instanceof HTMLElement)) {
            return;
        }

        const content =
            modalElement.querySelector(".modal-content");

        if (content) {
            content.innerHTML = "";
        }

        document
            .querySelectorAll(".modal-backdrop")
            .forEach(backdrop => backdrop.remove());

        document.body.classList.remove("modal-open");
        document.body.style.removeProperty("overflow");
        document.body.style.removeProperty("padding-right");
    }
);

window.loadDetailsToModal = loadDetailsToModal;