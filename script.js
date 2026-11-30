document.addEventListener("DOMContentLoaded", () => {
    const html = document.documentElement;
    const header = document.getElementById("siteHeader");
    const scrollProgress = document.getElementById("scrollProgress");
    const menuBtn = document.getElementById("menuBtn");
    const navMenu = document.getElementById("navMenu");
    const themeToggle = document.getElementById("themeToggle");
    const toast = document.getElementById("toast");

    /* ------------------------------------------------------------
       1. Theme Toggle (Dark / Light)
       ------------------------------------------------------------ */
    const savedTheme = localStorage.getItem("portfolio-theme");
    if (savedTheme === "light" || savedTheme === "dark") {
        html.setAttribute("data-theme", savedTheme);
        updateThemeMeta(savedTheme);
    }

    themeToggle?.addEventListener("click", () => {
        const current = html.getAttribute("data-theme") === "light" ? "light" : "dark";
        const next = current === "dark" ? "light" : "dark";
        html.setAttribute("data-theme", next);
        localStorage.setItem("portfolio-theme", next);
        updateThemeMeta(next);
    });

    function updateThemeMeta(theme) {
        const meta = document.querySelector('meta[name="theme-color"]');
        if (meta) {
            meta.setAttribute("content", theme === "light" ? "#f6f8fc" : "#07090e");
        }
    }

    /* ------------------------------------------------------------
       2. Mobile Navigation
       ------------------------------------------------------------ */
    function setMenuOpen(isOpen) {
        if (!menuBtn || !navMenu) return;
        menuBtn.classList.toggle("open", isOpen);
        navMenu.classList.toggle("open", isOpen);
        menuBtn.setAttribute("aria-expanded", String(isOpen));
    }

    menuBtn?.addEventListener("click", () => {
        const isOpen = navMenu.classList.contains("open");
        setMenuOpen(!isOpen);
    });

    document.querySelectorAll(".nav-link").forEach((link) => {
        link.addEventListener("click", () => setMenuOpen(false));
    });

    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape") {
            setMenuOpen(false);
        }
    });

    /* ------------------------------------------------------------
       3. Scroll Progress, Header State & Active Nav Highlight
       ------------------------------------------------------------ */
    const sections = Array.from(document.querySelectorAll("main section[id]"));
    const navLinks = Array.from(document.querySelectorAll(".nav-link"));

    function handleScroll() {
        const scrollTop = window.scrollY;
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        const progress = docHeight > 0 ? Math.min((scrollTop / docHeight) * 100, 100) : 0;

        if (scrollProgress) {
            scrollProgress.style.width = `${progress}%`;
        }

        if (header) {
            header.classList.toggle("scrolled", scrollTop > 16);
        }

        let activeId = "";
        for (const section of sections) {
            const top = section.offsetTop - 130;
            if (scrollTop >= top) {
                activeId = section.id;
            }
        }

        navLinks.forEach((link) => {
            const target = link.getAttribute("href")?.slice(1);
            link.classList.toggle("active", target === activeId);
        });
    }

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();

    /* ------------------------------------------------------------
       4. Hero Role Typing Effect
       ------------------------------------------------------------ */
    const typedRoleEl = document.getElementById("typedRole");
    const roles = [
        "Java Full Stack Developer",
        "Spring Boot & REST API Engineer",
        "DSA Problem Solver (100+ LeetCode)",
        "MERN Stack Builder"
    ];

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (typedRoleEl && !prefersReducedMotion) {
        let roleIndex = 0;
        let charIndex = roles[0].length;
        let isDeleting = true;

        function tickType() {
            const currentRole = roles[roleIndex];

            if (isDeleting) {
                charIndex--;
                typedRoleEl.textContent = currentRole.slice(0, charIndex);
                if (charIndex === 0) {
                    isDeleting = false;
                    roleIndex = (roleIndex + 1) % roles.length;
                    setTimeout(tickType, 320);
                    return;
                }
                setTimeout(tickType, 32);
            } else {
                charIndex++;
                typedRoleEl.textContent = currentRole.slice(0, charIndex);
                if (charIndex === currentRole.length) {
                    isDeleting = true;
                    setTimeout(tickType, 1800);
                    return;
                }
                setTimeout(tickType, 58);
            }
        }

        setTimeout(tickType, 1600);
    }

    /* ------------------------------------------------------------
       5. Interactive Code Window Tabs & Copy
       ------------------------------------------------------------ */
    const codeTabs = document.querySelectorAll(".code-tab");
    const codePanels = document.querySelectorAll(".code-panel");
    const copyCodeBtn = document.getElementById("copyCodeBtn");

    codeTabs.forEach((tab) => {
        tab.addEventListener("click", () => {
            const target = tab.dataset.tab;
            codeTabs.forEach((t) => {
                const isActive = t === tab;
                t.classList.toggle("active", isActive);
                t.setAttribute("aria-selected", String(isActive));
            });

            codePanels.forEach((panel) => {
                panel.classList.toggle("active", panel.id === `panel-${target}`);
            });
        });
    });

    copyCodeBtn?.addEventListener("click", () => {
        const activePanel = document.querySelector(".code-panel.active code");
        if (activePanel) {
            copyText(activePanel.textContent || "", "Code snippet copied!");
        }
    });

    /* ------------------------------------------------------------
       6. Category Filters (Skills & Projects)
       ------------------------------------------------------------ */
    function setupFilter(buttonSelector, itemSelector, dataAttr, categoryAttr) {
        const buttons = document.querySelectorAll(buttonSelector);
        const items = document.querySelectorAll(itemSelector);

        buttons.forEach((btn) => {
            btn.addEventListener("click", () => {
                const filter = btn.dataset[dataAttr];
                buttons.forEach((b) => b.classList.toggle("active", b === btn));

                items.forEach((item) => {
                    const cat = item.dataset[categoryAttr];
                    const matches = filter === "all" || cat === filter;
                    item.classList.toggle("is-hidden", !matches);
                    if (matches) {
                        item.classList.add("visible");
                    }
                });
            });
        });
    }

    setupFilter("[data-skill-filter]", "#skillsGrid .skill-card", "skillFilter", "skillCat");
    setupFilter("[data-project-filter]", "#projectsGrid .project-card", "projectFilter", "projectCat");

    /* ------------------------------------------------------------
       7. Copy Email + Toast Feedback
       ------------------------------------------------------------ */
    let toastTimer;

    function showToast(message) {
        if (!toast) return;
        toast.textContent = message;
        toast.classList.add("show");
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => {
            toast.classList.remove("show");
        }, 2400);
    }

    async function copyText(text, successMsg) {
        try {
            await navigator.clipboard.writeText(text);
            showToast(successMsg);
        } catch {
            const temp = document.createElement("textarea");
            temp.value = text;
            temp.style.position = "fixed";
            temp.style.opacity = "0";
            document.body.appendChild(temp);
            temp.select();
            document.execCommand("copy");
            document.body.removeChild(temp);
            showToast(successMsg);
        }
    }

    document.querySelectorAll(".copy-email-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
            const email = btn.dataset.email || "ravirajspringdev@gmail.com";
            copyText(email, `Copied ${email}`);
        });
    });

    /* ------------------------------------------------------------
       8. Spotlight Card Hover Glow
       ------------------------------------------------------------ */
    document.querySelectorAll(".spotlight-card").forEach((card) => {
        card.addEventListener("mousemove", (event) => {
            const rect = card.getBoundingClientRect();
            const x = event.clientX - rect.left;
            const y = event.clientY - rect.top;
            card.style.setProperty("--mouse-x", `${x}px`);
            card.style.setProperty("--mouse-y", `${y}px`);
        });
    });

    /* ------------------------------------------------------------
       9. Scroll Reveal Observer
       ------------------------------------------------------------ */
    const revealEls = document.querySelectorAll(".reveal");

    if (!prefersReducedMotion && "IntersectionObserver" in window) {
        const observer = new IntersectionObserver(
            (entries, obs) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add("visible");
                        obs.unobserve(entry.target);
                    }
                });
            },
            { threshold: 0.1, rootMargin: "0px 0px -40px 0px" }
        );

        revealEls.forEach((el) => observer.observe(el));
    } else {
        revealEls.forEach((el) => el.classList.add("visible"));
    }
});
