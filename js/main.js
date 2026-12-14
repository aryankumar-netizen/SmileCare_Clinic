/* ==========================================================================
   SmileCare Dental & Aesthetic Clinic — Interactive Clinic Scripts
   ========================================================================== */

(function () {
    "use strict";

    // 1. Theme Persistence (Light / Obsidian Dark Mode)
    const THEME_KEY = "smilecare-theme";

    function applyTheme(theme) {
        const isDark = theme === "dark";
        document.documentElement.setAttribute("data-theme", isDark ? "dark" : "light");
        void document.documentElement.offsetHeight;
        try {
            localStorage.setItem(THEME_KEY, isDark ? "dark" : "light");
        } catch (e) {}

        const toggleBtns = document.querySelectorAll("[data-theme-toggle]");
        toggleBtns.forEach(function (btn) {
            const icon = btn.querySelector("i");
            if (icon) {
                icon.className = isDark ? "fas fa-sun" : "fas fa-moon";
            }
            btn.setAttribute("aria-label", isDark ? "Switch to Light Mode" : "Switch to Dark Mode");
            btn.setAttribute("title", isDark ? "Switch to Light Mode" : "Switch to Dark Mode");
        });
    }

    // Initialize saved theme immediately
    let initialTheme = "light";
    try {
        const saved = localStorage.getItem(THEME_KEY);
        if (saved === "dark" || saved === "light") {
            initialTheme = saved;
        }
    } catch (e) {}
    applyTheme(initialTheme);

    document.addEventListener("DOMContentLoaded", function () {
        // Re-sync icon state after DOM loads
        applyTheme(document.documentElement.getAttribute("data-theme") || "light");

        document.querySelectorAll("[data-theme-toggle]").forEach(function (btn) {
            btn.addEventListener("click", function () {
                const current = document.documentElement.getAttribute("data-theme");
                applyTheme(current === "dark" ? "light" : "dark");
            });
        });

        // 2. Dismiss Page Spinner Safely
        const spinner = document.getElementById("spinner");
        if (spinner) {
            setTimeout(function () {
                spinner.classList.remove("show");
            }, 60);
        }

        // 3. Sticky Navbar Shadow & Back-to-Top Button
        const navbar = document.querySelector(".sc-navbar");
        const backToTop = document.querySelector(".back-to-top");

        function handleScroll() {
            const y = window.scrollY || window.pageYOffset;
            if (navbar) {
                navbar.classList.toggle("scrolled", y > 40);
            }
            if (backToTop) {
                backToTop.style.display = y > 300 ? "inline-flex" : "none";
            }
        }
        window.addEventListener("scroll", handleScroll, { passive: true });
        handleScroll();

        if (backToTop) {
            backToTop.addEventListener("click", function (e) {
                e.preventDefault();
                window.scrollTo({ top: 0, behavior: "smooth" });
            });
        }

        // 4. Staggered Scroll-Reveal Observer
        const revealEls = document.querySelectorAll(".sc-reveal");
        function revealVisibleElements() {
            revealEls.forEach(function (el) {
                if (el.classList.contains("is-visible")) return;
                const rect = el.getBoundingClientRect();
                if (rect.top < window.innerHeight + 140) {
                    el.classList.add("is-visible");
                }
            });
        }
        if (revealEls.length > 0) {
            if ("IntersectionObserver" in window) {
                const observer = new IntersectionObserver(
                    function (entries, obs) {
                        entries.forEach(function (entry) {
                            if (entry.isIntersecting) {
                                entry.target.classList.add("is-visible");
                                obs.unobserve(entry.target);
                            }
                        });
                    },
                    { threshold: 0.01, rootMargin: "140px 0px 140px 0px" }
                );
                revealEls.forEach(function (el) {
                    observer.observe(el);
                });
                window.addEventListener("scroll", revealVisibleElements, { passive: true });
                revealVisibleElements();
                setTimeout(revealVisibleElements, 180);
            } else {
                revealEls.forEach(function (el) {
                    el.classList.add("is-visible");
                });
            }
        }

        // 5. Instant Treatment Cost & Consultation Estimator
        const TREATMENT_DATA = {
            whitening: {
                name: "Scaling, Polishing & Teeth Whitening",
                min: 4500,
                max: 7500,
                suffix: "",
                duration: "40 – 50 Minutes",
                doctor: "Dr. Salman Siddiqui (Chief Dental Surgeon)",
                note: "Includes ultrasonic scaling, stain-removal polishing & shade assessment."
            },
            rct: {
                name: "Painless Root Canal & Crown (RCT)",
                min: 12000,
                max: 22000,
                suffix: "",
                duration: "50 – 75 Minutes",
                doctor: "Dr. Hamza Qureshi (Implantologist & Endodontist)",
                note: "Includes digital RVG X-ray, rotary endodontics & topical numbing gel."
            },
            braces: {
                name: "Clear Aligners & Dental Braces",
                min: 8000,
                max: 15000,
                suffix: "/mo",
                duration: "45 Minutes (Initial 3D Scan)",
                doctor: "Dr. Mahnoor Tariq (Orthodontist & Aligner Specialist)",
                note: "Flexible monthly installment plan; includes digital bite mapping."
            },
            implants: {
                name: "Dental Implants & Bridge Restoration",
                min: 35000,
                max: 55000,
                suffix: "",
                duration: "60 – 90 Minutes",
                doctor: "Dr. Hamza Qureshi (Implantologist & Endodontist)",
                note: "FDA-approved titanium implant fixture with zirconia crown options."
            },
            skin: {
                name: "HydraFacial & Laser Skin Rejuvenation",
                min: 5000,
                max: 9500,
                suffix: "",
                duration: "45 – 60 Minutes",
                doctor: "Dr. Ayesha Kamran (Aesthetic & Laser Dermatologist)",
                note: "Medical-grade hydro-dermabrasion, LED therapy & dermatologist skin review."
            },
            kids: {
                name: "Kids Dentistry & Preventive Checkup",
                min: 2500,
                max: 4500,
                suffix: "",
                duration: "30 – 40 Minutes",
                doctor: "Dr. Mahnoor Tariq (Pediatric & Ortho Care)",
                note: "Gentle fluoride varnish, cavity check & child-friendly brushing guidance."
            }
        };

        const URGENCY_DATA = {
            routine: {
                label: "Routine Scheduled OPD Visit",
                addon: 0,
                extraNote: "Standard OPD scheduling with zero priority surcharge."
            },
            priority: {
                label: "Priority Same-Week Slot",
                addon: 500,
                extraNote: "Includes priority evening slot reservation & digital scan review."
            },
            emergency: {
                label: "Same-Day Emergency / Pain Relief",
                addon: 1500,
                extraNote: "Immediate emergency chair allocation + pain relief stabilization."
            }
        };

        const estTreatment = document.getElementById("estTreatment");
        const estUrgency = document.getElementById("estUrgency");
        const estXrayToggle = document.getElementById("estXrayToggle");

        function updateEstimator() {
            if (!estTreatment || !estUrgency) return;
            const tKey = estTreatment.value;
            const uKey = estUrgency.value;
            const tInfo = TREATMENT_DATA[tKey] || TREATMENT_DATA.whitening;
            const uInfo = URGENCY_DATA[uKey] || URGENCY_DATA.routine;
            const xrayAddon = estXrayToggle && estXrayToggle.checked ? 1000 : 0;

            const minFee = tInfo.min + uInfo.addon + xrayAddon;
            const maxFee = tInfo.max + uInfo.addon + xrayAddon;
            const formatRs = function (n) {
                return "Rs. " + n.toLocaleString("en-PK");
            };

            const feeEl = document.getElementById("estFeeRange");
            const durEl = document.getElementById("estDuration");
            const docEl = document.getElementById("estDoctor");
            const noteEl = document.getElementById("estNote");
            const bookBtn = document.getElementById("estBookBtn");

            if (feeEl) feeEl.textContent = formatRs(minFee) + " – " + formatRs(maxFee) + tInfo.suffix;
            if (durEl) durEl.textContent = uKey === "emergency" ? tInfo.duration + " (Priority Chair)" : tInfo.duration;
            if (docEl) docEl.textContent = tInfo.doctor;
            if (noteEl) noteEl.textContent = tInfo.note + " " + uInfo.extraNote;
            if (bookBtn) {
                bookBtn.setAttribute(
                    "href",
                    "login.html?treatment=" + encodeURIComponent(tKey) + "&urgency=" + encodeURIComponent(uKey)
                );
            }
        }

        if (estTreatment && estUrgency) {
            estTreatment.addEventListener("change", updateEstimator);
            estUrgency.addEventListener("change", updateEstimator);
            if (estXrayToggle) estXrayToggle.addEventListener("change", updateEstimator);
            updateEstimator();
        }

        // 6. OPD Quick Appointment Modal Pre-fill & Submission
        const quickModalEl = document.getElementById("quickBookingModal");
        const quickModalForm = document.getElementById("quickBookingForm");
        const quickModalSuccess = document.getElementById("quickBookingSuccess");

        document.querySelectorAll(".sc-book-modal-btn").forEach(function (btn) {
            btn.addEventListener("click", function () {
                const treatment = btn.getAttribute("data-treatment") || "General Consultation";
                const doctor = btn.getAttribute("data-doctor") || "On-Duty Specialist";
                const slot = btn.getAttribute("data-slot") || "Evening OPD (4:30 PM – 9:30 PM)";

                const tField = document.getElementById("qbTreatment");
                const dField = document.getElementById("qbDoctor");
                const sField = document.getElementById("qbSlot");

                if (tField) tField.value = treatment;
                if (dField) dField.value = doctor;
                if (sField) sField.value = slot;

                if (quickModalForm) {
                    quickModalForm.classList.remove("d-none");
                    quickModalForm.reset();
                    if (tField) tField.value = treatment;
                    if (dField) dField.value = doctor;
                    if (sField) sField.value = slot;
                }
                if (quickModalSuccess) {
                    quickModalSuccess.classList.add("d-none");
                }
            });
        });

        if (quickModalForm) {
            quickModalForm.addEventListener("submit", function (e) {
                e.preventDefault();
                const nameInput = document.getElementById("qbPatientName");
                const phoneInput = document.getElementById("qbPatientPhone");
                const dateInput = document.getElementById("qbPreferredDate");
                const treatmentInput = document.getElementById("qbTreatment");
                const doctorInput = document.getElementById("qbDoctor");

                const nameVal = nameInput ? nameInput.value.trim() : "";
                const phoneVal = phoneInput ? phoneInput.value.trim() : "";

                if (nameVal.length < 2 || phoneVal.length < 7) {
                    return;
                }

                const refId = "SC-" + Math.floor(100000 + Math.random() * 900000);
                const summaryEl = document.getElementById("qbSummaryText");
                if (summaryEl) {
                    summaryEl.innerHTML =
                        "<strong>Reference:</strong> " + refId + "<br>" +
                        "<strong>Patient:</strong> " + escapeHtml(nameVal) + " (" + escapeHtml(phoneVal) + ")<br>" +
                        "<strong>Service:</strong> " + escapeHtml(treatmentInput ? treatmentInput.value : "") + "<br>" +
                        "<strong>Specialist:</strong> " + escapeHtml(doctorInput ? doctorInput.value : "") +
                        (dateInput && dateInput.value ? "<br><strong>Preferred Date:</strong> " + escapeHtml(dateInput.value) : "");
                }

                quickModalForm.classList.add("d-none");
                if (quickModalSuccess) quickModalSuccess.classList.remove("d-none");
            });
        }

        // 7. Dedicated Appointment Page (login.html) Query Pre-Fill & Submit
        const fullBookForm = document.getElementById("appointmentBookingForm");
        if (fullBookForm) {
            const params = new URLSearchParams(window.location.search);
            const pTreatment = params.get("treatment");
            const pDoctor = params.get("doctor");
            const pUrgency = params.get("urgency");

            const selTreatment = document.getElementById("apptTreatment");
            const selDoctor = document.getElementById("apptDoctor");
            const selUrgency = document.getElementById("apptUrgency");

            if (pTreatment && selTreatment) {
                Array.from(selTreatment.options).forEach(function (opt) {
                    if (opt.value.toLowerCase() === pTreatment.toLowerCase()) {
                        selTreatment.value = opt.value;
                    }
                });
            }
            if (pDoctor && selDoctor) {
                Array.from(selDoctor.options).forEach(function (opt) {
                    if (opt.value.toLowerCase().includes(pDoctor.toLowerCase())) {
                        selDoctor.value = opt.value;
                    }
                });
            }
            if (pUrgency && selUrgency) {
                Array.from(selUrgency.options).forEach(function (opt) {
                    if (opt.value.toLowerCase() === pUrgency.toLowerCase()) {
                        selUrgency.value = opt.value;
                    }
                });
            }

            fullBookForm.addEventListener("submit", function (e) {
                e.preventDefault();
                const name = (document.getElementById("apptName")?.value || "").trim();
                const phone = (document.getElementById("apptPhone")?.value || "").trim();
                const treatment = selTreatment ? selTreatment.options[selTreatment.selectedIndex]?.text : "Clinic Visit";
                const doctor = selDoctor ? selDoctor.options[selDoctor.selectedIndex]?.text : "Any Available Specialist";
                const dateVal = document.getElementById("apptDate")?.value || "Next Available OPD";
                const slotVal = document.getElementById("apptSlot")?.value || "Evening OPD (4:30 PM – 9:30 PM)";

                const receipt = document.getElementById("apptConfirmBox");
                const receiptDetails = document.getElementById("apptConfirmDetails");
                if (receipt && receiptDetails) {
                    const refCode = "SC-KHI-" + Math.floor(1000 + Math.random() * 9000);
                    receiptDetails.innerHTML =
                        "<strong>Booking ID:</strong> " + refCode + "<br>" +
                        "<strong>Patient:</strong> " + escapeHtml(name) + " (" + escapeHtml(phone) + ")<br>" +
                        "<strong>Treatment:</strong> " + escapeHtml(treatment) + "<br>" +
                        "<strong>Doctor:</strong> " + escapeHtml(doctor) + "<br>" +
                        "<strong>Schedule:</strong> " + escapeHtml(dateVal) + " • " + escapeHtml(slotVal);
                    receipt.classList.remove("d-none");
                    receipt.scrollIntoView({ behavior: "smooth", block: "nearest" });
                }
            });
        }

        // 8. Contact Page Form Handler (contact.html)
        const contactForm = document.getElementById("clinicContactForm");
        if (contactForm) {
            contactForm.addEventListener("submit", function (e) {
                e.preventDefault();
                const name = (document.getElementById("contactName")?.value || "").trim();
                const phone = (document.getElementById("contactPhone")?.value || "").trim();
                const alertBox = document.getElementById("contactSuccessAlert");
                if (name && phone && alertBox) {
                    alertBox.classList.remove("d-none");
                    contactForm.reset();
                }
            });
        }

        // 9. Treatment Filter Tabs (courses.html)
        const filterButtons = document.querySelectorAll("[data-treatment-filter]");
        const filterCards = document.querySelectorAll("[data-treatment-category]");
        if (filterButtons.length > 0 && filterCards.length > 0) {
            filterButtons.forEach(function (btn) {
                btn.addEventListener("click", function () {
                    const filter = btn.getAttribute("data-treatment-filter");
                    filterButtons.forEach(function (b) {
                        b.classList.remove("btn-primary");
                        b.classList.add("btn-outline-primary");
                    });
                    btn.classList.remove("btn-outline-primary");
                    btn.classList.add("btn-primary");

                    filterCards.forEach(function (card) {
                        const cat = card.getAttribute("data-treatment-category") || "";
                        if (filter === "all" || cat.includes(filter)) {
                            card.classList.remove("d-none");
                        } else {
                            card.classList.add("d-none");
                        }
                    });
                });
            });
        }

        // 10. Newsletter Footer Form
        document.querySelectorAll(".sc-newsletter-form").forEach(function (form) {
            form.addEventListener("submit", function (e) {
                e.preventDefault();
                const msg = form.parentElement.querySelector(".sc-newsletter-msg");
                if (msg) {
                    msg.classList.remove("d-none");
                }
                form.reset();
            });
        });
    });

    function escapeHtml(str) {
        return String(str)
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#39;");
    }
})();
