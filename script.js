document.addEventListener("DOMContentLoaded", () => {
  const navBar = document.querySelector(".nav-bar");
  const hamburger = document.querySelector(".hamburger");
  const navPill = document.querySelector(".nav-pill");

  // Sticky header toggle
  window.addEventListener("scroll", () => {
    if (window.scrollY > 50) {
      navBar.classList.add("scrolled");
    } else {
      navBar.classList.remove("scrolled");
    }
  });

  // Mobile menu toggle
  if (hamburger && navPill) {
    hamburger.addEventListener("click", () => {
      hamburger.classList.toggle("active");
      navPill.classList.toggle("active");
      document.body.style.overflow = navPill.classList.contains("active") ? "hidden" : "";
    });

    // Close menu when a nav link is clicked
    navPill.querySelectorAll(".nav-link").forEach(link => {
      link.addEventListener("click", () => {
        hamburger.classList.remove("active");
        navPill.classList.remove("active");
        document.body.style.overflow = "";
      });
    });
  }

  // Smooth scrolling for navigation links
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const targetId = this.getAttribute('href');
      if(targetId === '#') {
        e.preventDefault();
        return;
      }

      const targetElement = document.querySelector(targetId);
      if(targetElement) {
        e.preventDefault();
        const headerOffset = 80;
        const elementPosition = targetElement.getBoundingClientRect().top;
        const offsetPosition = elementPosition + window.scrollY - headerOffset;

        window.scrollTo({
          top: offsetPosition,
          behavior: "smooth"
        });
      }
    });
  });

  // Set up intersection observer for reveal animations
  const revealElements = document.querySelectorAll('.reveal');
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('active');
        observer.unobserve(entry.target);
      }
    });
  }, {
    root: null,
    threshold: 0.1,
    rootMargin: "0px 0px -50px 0px"
  });

  revealElements.forEach(el => revealObserver.observe(el));

  // Library Search and Filter Logic
  const librarySearch = document.getElementById('library-search');
  const libraryFilter = document.getElementById('library-filter');
  const documentCards = document.querySelectorAll('.doc-card');
  const noResults = document.getElementById('no-results');

  function filterLibrary() {
    if (!librarySearch || !libraryFilter) return;
    
    const searchTerm = librarySearch.value.toLowerCase();
    const categoryFilter = libraryFilter.value;
    let visibleCount = 0;

    documentCards.forEach(card => {
      const title = card.querySelector('.doc-title').innerText.toLowerCase();
      const excerpt = card.querySelector('.doc-excerpt').innerText.toLowerCase();
      const category = card.getAttribute('data-category');

      const matchesSearch = title.includes(searchTerm) || excerpt.includes(searchTerm);
      const matchesCategory = categoryFilter === 'all' || category === categoryFilter;

      if (matchesSearch && matchesCategory) {
        card.style.display = 'flex';
        visibleCount++;
      } else {
        card.style.display = 'none';
      }
    });

    if (visibleCount === 0) {
      noResults.style.display = 'block';
    } else {
      noResults.style.display = 'none';
    }
  }

  if (librarySearch) {
    librarySearch.addEventListener('input', filterLibrary);
  }
  if (libraryFilter) {
    libraryFilter.addEventListener('change', filterLibrary);
  }

  // Signature Counter Animation
  const signatureCount = document.getElementById('signature-count');
  let countStarted = false;

  const countUpCallback = function(entries) {
    const entry = entries[0];
    if (entry.isIntersecting && !countStarted && signatureCount) {
      countStarted = true;
      signatureCount.innerText = "0"; // reset to 0 right before animation
      const target = parseInt(signatureCount.getAttribute('data-target'), 10);
      const duration = 2000; // 2 seconds
      const frameDuration = 1000 / 60;
      const totalFrames = Math.round(duration / frameDuration);
      let frame = 0;

      const counter = setInterval(() => {
        frame++;
        const progress = frame / totalFrames;
        // Ease out expo
        const easing = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
        const currentCount = Math.round(target * easing);
        
        signatureCount.innerText = currentCount.toLocaleString('en-US');

        if (frame === totalFrames) {
          clearInterval(counter);
          signatureCount.innerText = target.toLocaleString('en-US');
        }
      }, frameDuration);
    }
  };

  if (signatureCount) {
    const countObserver = new IntersectionObserver(countUpCallback, { threshold: 0.5 });
    countObserver.observe(signatureCount);
  }

  // Donation Frequency Selection
  const freqButtons = document.querySelectorAll('.donate-frequency .freq-btn');
  freqButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      freqButtons.forEach(b => {
        b.classList.remove('btn-dark');
        b.classList.add('btn-outline');
        b.classList.remove('active');
      });
      btn.classList.remove('btn-outline');
      btn.classList.add('btn-dark');
      btn.classList.add('active');
    });
  });

  // Donation Amount Selection
  const donateButtons = document.querySelectorAll('.donate-options .btn-outline');
  const customWrapper = document.querySelector('.custom-amount-wrapper');

  donateButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      donateButtons.forEach(b => {
        b.classList.remove('selected');
      });
      btn.classList.add('selected');

      if (btn.classList.contains('custom-btn')) {
        customWrapper.classList.add('show');
      } else {
        customWrapper.classList.remove('show');
      }
    });
  });

  // Donation Form Handle
  const donateForm = document.querySelector('.cta-widget form');
  if (donateForm) {
    donateForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const submitBtn = donateForm.querySelector('.donate-submit');
      const originalText = submitBtn.innerText;
      
      let selectedAmount = '0';
      const selectedBtn = document.querySelector('.donate-options .selected');
      if (selectedBtn) {
        if (selectedBtn.classList.contains('custom-btn')) {
          const customInput = document.getElementById('custom-amount');
          selectedAmount = customInput ? customInput.value : '0';
        } else {
          selectedAmount = selectedBtn.getAttribute('data-amount');
        }
      }

      if (!selectedAmount || selectedAmount === '0' || parseInt(selectedAmount) <= 0) {
        alert("Please enter a valid donation amount.");
        return;
      }
      
      submitBtn.innerText = `Redirecting... (R${selectedAmount})`;
      submitBtn.style.backgroundColor = "var(--color-accent)"; // Accent Green
      setTimeout(() => {
        submitBtn.innerText = originalText;
        submitBtn.style.backgroundColor = "var(--color-primary)";
      }, 3000);
    });
  }

  // SA ID Validation Logic (Luhn Algorithm)
  function validateSAID(idNumber) {
    if (!/^\d{13}$/.test(idNumber)) return false;

    const month = parseInt(idNumber.substring(2, 4), 10);
    const day = parseInt(idNumber.substring(4, 6), 10);
    if (month < 1 || month > 12) return false;
    if (day < 1 || day > 31) return false;

    let sum = 0;
    let isEven = false;
    for (let i = 12; i >= 0; i--) {
      let digit = parseInt(idNumber.charAt(i), 10);
      if (isEven) {
        digit *= 2;
        if (digit > 9) digit -= 9;
      }
      sum += digit;
      isEven = !isEven;
    }
    return sum % 10 === 0;
  }

  // Petition Form Handle
  const petitionForm = document.querySelector('.petition-form');
  if (petitionForm) {
    petitionForm.addEventListener('submit', (e) => {
      e.preventDefault();

      const idInput = petitionForm.querySelector('input[placeholder="South African ID Number"]');
      if (idInput && !validateSAID(idInput.value)) {
        alert("Please enter a valid 13-digit South African ID number.");
        idInput.style.borderColor = "red";
        return;
      }
      if (idInput) {
        idInput.style.borderColor = "#ccc";
      }

      const btn = petitionForm.querySelector('button');
      const originalText = btn.innerText;
      btn.innerText = "Thanks for signing!";
      btn.style.backgroundColor = "var(--color-accent)"; // Accent Green
      petitionForm.reset();
      setTimeout(() => {
        btn.innerText = originalText;
        btn.style.backgroundColor = "var(--color-primary)";
      }, 3000);
    });
  }

  // Cookie Banner Logic
  const cookieBanner = document.getElementById('cookie-banner');
  const acceptCookiesBtn = document.getElementById('accept-cookies');
  const declineCookiesBtn = document.getElementById('decline-cookies');

  if (cookieBanner && !localStorage.getItem('cookieConsent')) {
    setTimeout(() => {
      cookieBanner.classList.add('show');
    }, 1000);
  }

  if (acceptCookiesBtn) {
    acceptCookiesBtn.addEventListener('click', () => {
      localStorage.setItem('cookieConsent', 'accepted');
      cookieBanner.classList.remove('show');
    });
  }

  if (declineCookiesBtn) {
    declineCookiesBtn.addEventListener('click', () => {
      localStorage.setItem('cookieConsent', 'declined');
      cookieBanner.classList.remove('show');
    });
  }

  // Proposal Modal Logic
  const modalOverlay = document.getElementById('proposal-modal');
  const modalCloseBtn = document.getElementById('modal-close-btn');

  if (modalOverlay) {
    document.querySelectorAll('.read-doc-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        modalOverlay.classList.add('show');
      });
    });

    if (modalCloseBtn) {
      modalCloseBtn.addEventListener('click', () => {
        modalOverlay.classList.remove('show');
      });
    }

    modalOverlay.addEventListener('click', (e) => {
      if (e.target === modalOverlay) {
        modalOverlay.classList.remove('show');
      }
    });
  }

  // Scroll to Top Button Logic
  const scrollTopBtn = document.getElementById("scrollTopBtn");
  if (scrollTopBtn) {
    window.addEventListener("scroll", () => {
      if (window.scrollY > 300) {
        scrollTopBtn.classList.add("show");
      } else {
        scrollTopBtn.classList.remove("show");
      }
    });

    scrollTopBtn.addEventListener("click", () => {
      window.scrollTo({
        top: 0,
        behavior: "smooth"
      });
    });
  }

  // Dynamic Copyright Year
  const copyrightEls = document.querySelectorAll('.copyright-year');
  copyrightEls.forEach(el => {
    el.textContent = new Date().getFullYear();
  });
});
