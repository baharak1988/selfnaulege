(function () {
  'use strict';

  var STORAGE_KEY = 'avaye_daroon_static_v1';
  var PERSIAN_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];

  function toPersianDigits(input) {
    return String(input).replace(/\d/g, function (d) {
      return PERSIAN_DIGITS[Number(d)] || d;
    });
  }

  function formatToman(amount) {
    return toPersianDigits(Number(amount).toLocaleString('en-US')) + ' تومان';
  }

  function getDefaultState() {
    var data = window.AVAYE_DATA || {};
    return {
      isAuthenticated: true,
      user: {
        name: 'سارا رضایی',
        emailOrPhone: 'sara.rezaei@example.com',
        bio: 'در مسیر خودشناسی، ذهن‌آگاهی و ساختن عادت‌های روزانه آرامش‌بخش.',
        learningGoal: 'روزانه ۳۰ دقیقه مطالعه و مراقبه آگاهانه',
        avatar: data.defaultAvatar || '',
        streakDays: 24
      },
      settings: {
        dailyReminder: true,
        weeklyDigest: true,
        fontSize: 'normal'
      },
      enrolledCourseIds: ['art-of-presence', 'self-values-discovery'],
      completedLessonIds: {
        'art-of-presence': [
          'art-of-presence-1-1',
          'art-of-presence-1-2',
          'art-of-presence-2-1',
          'art-of-presence-2-2'
        ],
        'self-values-discovery': ['self-values-1-1']
      },
      bookmarkedArticleIds: ['living-in-the-moment'],
      articleRatings: {},
      articleComments: {
        'living-in-the-moment': [
          {
            id: 'c-1',
            authorName: 'علیرضا مهدوی',
            authorInitial: 'ع',
            date: '۲۶ آذر ۱۴۰۳',
            text: 'مقاله بسیار عمیق و کاربردی بود. به خصوص بخش مربوط به پذیرش فعال بسیار برای من راهگشا بود. سپاس از دکتر ناصری عزیز.',
            replies: []
          },
          {
            id: 'c-2',
            authorName: 'مرضیه رضایی',
            authorInitial: 'م',
            date: '۲۷ آذر ۱۴۰۳',
            text: 'خواندن این مقاله در شروع روز آرامش فوق‌العاده‌ای به من داد. تمرین‌های تنفسی را حتماً در برنامه‌ام خواهم گذاشت.',
            replies: []
          }
        ]
      },
      courseReviews: {},
      certificates: [
        {
          id: 'cert-1',
          courseId: 'emotion-intro',
          courseTitle: 'گواهی پایان دوره هوش هیجانی مقدماتی',
          issuedDate: '۱۵ مهر ۱۴۰۳',
          code: 'AV-1403-8841'
        }
      ],
      newsletterSubscribed: false,
      telegramOrders: []
    };
  }

  function loadState() {
    var fallback = getDefaultState();
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return fallback;
      var parsed = JSON.parse(raw);
      return Object.assign({}, fallback, parsed, {
        user: Object.assign({}, fallback.user, parsed.user || {}),
        settings: Object.assign({}, fallback.settings, parsed.settings || {})
      });
    } catch (e) {
      return fallback;
    }
  }

  var state = loadState();

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      // Ignore storage errors
    }
  }

  function showToast(text, type) {
    var existing = document.getElementById('avaye-toast');
    if (existing) existing.remove();

    var wrapper = document.createElement('div');
    wrapper.id = 'avaye-toast';
    wrapper.setAttribute('role', 'status');
    wrapper.setAttribute('aria-live', 'polite');
    wrapper.className =
      'fixed bottom-6 left-1/2 z-[120] px-4 w-full max-w-md pointer-events-none toast-animate';

    var palette =
      type === 'error'
        ? 'bg-error-container text-on-error-container border-error/30'
        : type === 'info'
          ? 'bg-surface-container-highest text-on-surface border-outline-variant'
          : 'bg-primary-container text-on-primary border-primary/20';

    var icon = type === 'error' ? 'error' : type === 'info' ? 'info' : 'check_circle';

    wrapper.innerHTML =
      '<div class="pointer-events-auto flex items-center gap-3 px-5 py-3.5 rounded-2xl shadow-xl border ' +
      palette +
      '"><span class="material-symbols-outlined text-xl shrink-0">' +
      icon +
      '</span><span class="text-body-sm font-medium">' +
      escapeHtml(text) +
      '</span></div>';

    document.body.appendChild(wrapper);
    setTimeout(function () {
      if (wrapper.parentNode) wrapper.remove();
    }, 3500);
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function getQueryParam(key) {
    try {
      var params = new URLSearchParams(window.location.search);
      return params.get(key);
    } catch (e) {
      return null;
    }
  }

  function setupImageFallbacks() {
    document.querySelectorAll('img').forEach(function (img) {
      if (img.dataset.fallbackBound) return;
      img.dataset.fallbackBound = '1';
      img.setAttribute('referrerpolicy', 'no-referrer');
      img.addEventListener('error', function () {
        if (img.dataset.replaced) return;
        img.dataset.replaced = '1';
        var box = document.createElement('div');
        box.className = 'img-fallback-box ' + (img.className || 'w-full h-full');
        var label = img.getAttribute('alt') || 'آوای درون';
        box.innerHTML =
          '<span class="material-symbols-outlined text-3xl opacity-75 mb-1">spa</span>' +
          '<span class="text-label-sm font-medium line-clamp-2">' +
          escapeHtml(label) +
          '</span>';
        if (img.parentNode) {
          img.parentNode.replaceChild(box, img);
        }
      });
    });
  }

  function setupRevealAnimations() {
    var els = document.querySelectorAll('.reveal-up');
    if (!els.length) return;
    if (!('IntersectionObserver' in window)) {
      els.forEach(function (el) {
        el.classList.add('is-visible');
      });
      return;
    }
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 }
    );
    els.forEach(function (el) {
      observer.observe(el);
    });
  }

  function setupMobileMenu() {
    var openBtn = document.getElementById('mobile-menu-btn');
    var closeBtn = document.getElementById('close-mobile-menu');
    var drawer = document.getElementById('mobile-menu');
    if (!openBtn || !drawer) return;

    openBtn.addEventListener('click', function () {
      drawer.classList.remove('hidden');
      drawer.classList.add('flex');
    });
    if (closeBtn) {
      closeBtn.addEventListener('click', function () {
        drawer.classList.add('hidden');
        drawer.classList.remove('flex');
      });
    }
    drawer.querySelectorAll('a, button').forEach(function (el) {
      if (el.id !== 'close-mobile-menu') {
        el.addEventListener('click', function () {
          drawer.classList.add('hidden');
          drawer.classList.remove('flex');
        });
      }
    });
  }

  function syncHeaderAuthUI() {
    var authArea = document.getElementById('header-auth-area');
    if (!authArea) return;
    if (state.isAuthenticated) {
      authArea.innerHTML =
        '<a href="courses.html" class="hidden sm:inline-flex bg-primary-container text-on-primary px-5 py-2.5 rounded-xl text-label-md font-label-md hover:bg-primary transition-all duration-200 shadow-sm whitespace-nowrap shrink-0">شروع یادگیری</a>' +
        '<a href="dashboard.html" title="داشبورد ' +
        escapeHtml(state.user.name) +
        '" class="w-10 h-10 rounded-full bg-surface-container-high flex items-center justify-center text-primary font-bold overflow-hidden border border-outline-variant hover:border-primary transition-colors shrink-0">' +
        '<img src="' +
        escapeHtml(state.user.avatar) +
        '" alt="' +
        escapeHtml(state.user.name) +
        '" class="w-full h-full object-cover" />' +
        '</a>';
    } else {
      authArea.innerHTML =
        '<a href="auth.html" class="hidden sm:inline-flex text-on-surface-variant hover:text-primary text-label-md font-label-md px-3 py-2 transition-colors whitespace-nowrap shrink-0">ورود</a>' +
        '<a href="courses.html" class="bg-primary-container text-on-primary px-5 py-2.5 rounded-xl text-label-md font-label-md hover:bg-primary transition-all duration-200 shadow-sm whitespace-nowrap shrink-0">شروع یادگیری</a>';
    }
    setupImageFallbacks();
  }

  function setupNewsletterForms() {
    document.querySelectorAll('.newsletter-form').forEach(function (form) {
      if (state.newsletterSubscribed) {
        form.innerHTML =
          '<div class="bg-secondary-container text-on-secondary-container px-4 py-3 rounded-xl text-body-sm flex items-center gap-2">' +
          '<span class="material-symbols-outlined text-lg">check_circle</span>' +
          '<span>شما عضو خبرنامه آوای درون هستید.</span></div>';
        return;
      }
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var input = form.querySelector('input[type="email"]');
        var val = input ? input.value.trim() : '';
        if (!val || val.indexOf('@') === -1) {
          showToast('لطفاً یک نشانی ایمیل معتبر وارد کنید.', 'error');
          return;
        }
        state.newsletterSubscribed = true;
        saveState();
        showToast('عضویت شما در خبرنامه آوای درون با موفقیت انجام شد.');
        setupNewsletterForms();
      });
    });
  }

  function getCourseProgress(courseId) {
    var courses = (window.AVAYE_DATA && window.AVAYE_DATA.courses) || [];
    var course = courses.find(function (c) {
      return c.id === courseId;
    });
    if (!course) return 0;
    var total = course.syllabus.reduce(function (s, ch) {
      return s + ch.lessons.length;
    }, 0);
    if (!total) return 0;
    var done = (state.completedLessonIds[courseId] || []).length;
    return Math.min(100, Math.round((done / total) * 100));
  }

  // Telegram Ordering Modal
  function openTelegramOrderModal(courseId) {
    var courses = (window.AVAYE_DATA && window.AVAYE_DATA.courses) || [];
    var course =
      courses.find(function (c) {
        return c.id === courseId;
      }) || courses[0];
    if (!course) return;

    var existing = document.getElementById('telegram-order-modal');
    if (existing) existing.remove();

    var tgUsername = (window.AVAYE_DATA && window.AVAYE_DATA.telegramUsername) || 'avayedaroon_support';
    var modal = document.createElement('div');
    modal.id = 'telegram-order-modal';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.className =
      'fixed inset-0 z-[110] bg-primary/60 backdrop-blur-sm flex items-center justify-center p-4';

    var isEnrolled = state.enrolledCourseIds.indexOf(course.id) !== -1;

    modal.innerHTML =
      '<div class="bg-surface rounded-2xl max-w-lg w-full p-6 md:p-8 shadow-2xl border border-outline-variant/30 space-y-5">' +
      '  <div class="flex justify-between items-start gap-4">' +
      '    <div>' +
      '      <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-secondary-container text-on-secondary-container text-label-sm mb-2">' +
      '        <span class="material-symbols-outlined text-sm">send</span> سفارش و ثبت‌نام مستقیم</span>' +
      '      <h3 class="text-headline-sm font-bold text-primary">' +
      escapeHtml(course.title) +
      '</h3>' +
      '    </div>' +
      '    <button type="button" id="close-tg-modal" aria-label="بستن" class="p-2 rounded-xl bg-surface-container hover:bg-surface-container-high text-primary cursor-pointer">' +
      '      <span class="material-symbols-outlined">close</span>' +
      '    </button>' +
      '  </div>' +
      '  <div class="p-4 rounded-xl bg-surface-container-low flex justify-between items-center">' +
      '    <span class="text-body-sm text-on-surface-variant">مبلغ سرمایه‌گذاری دوره</span>' +
      '    <span class="text-headline-sm font-bold text-primary tabular-nums">' +
      formatToman(course.priceToman) +
      '</span>' +
      '  </div>' +
      '  <div class="space-y-3">' +
      '    <div>' +
      '      <label class="block text-label-md text-on-surface mb-1">نام و نام خانوادگی</label>' +
      '      <input id="tg-order-name" type="text" value="' +
      escapeHtml(state.user.name) +
      '" placeholder="نام کامل شما" class="w-full bg-surface-container-low border border-outline-variant rounded-xl px-4 py-2.5 text-body-sm focus:outline-none focus:border-primary" />' +
      '    </div>' +
      '    <div>' +
      '      <label class="block text-label-md text-on-surface mb-1">شماره تماس یا آیدی تلگرام</label>' +
      '      <input id="tg-order-contact" type="text" value="' +
      escapeHtml(state.user.emailOrPhone) +
      '" placeholder="مثال: 09123456789 یا @username" class="w-full bg-surface-container-low border border-outline-variant rounded-xl px-4 py-2.5 text-body-sm focus:outline-none focus:border-primary" />' +
      '    </div>' +
      '    <div>' +
      '      <label class="block text-label-md text-on-surface mb-1">توضیح یا پرسش (اختیاری)</label>' +
      '      <input id="tg-order-note" type="text" placeholder="درخواست مشاوره پیش از ثبت‌نام یا پرداخت قسطی..." class="w-full bg-surface-container-low border border-outline-variant rounded-xl px-4 py-2.5 text-body-sm focus:outline-none focus:border-primary" />' +
      '    </div>' +
      '  </div>' +
      '  <div class="flex flex-col gap-3 pt-2">' +
      '    <a id="tg-send-link" href="#" target="_blank" rel="noopener noreferrer" class="w-full py-3.5 bg-primary-container text-on-primary rounded-xl text-center font-label-lg hover:bg-primary transition-all flex items-center justify-center gap-2 shadow-md">' +
      '      <span class="material-symbols-outlined">send</span>' +
      '      <span>ارسال سفارش در تلگرام (@' +
      escapeHtml(tgUsername) +
      ')</span>' +
      '    </a>' +
      '    <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">' +
      '      <button type="button" id="tg-copy-btn" class="py-2.5 px-4 rounded-xl bg-surface-container hover:bg-surface-container-high text-primary text-label-md font-medium transition-colors cursor-pointer">کپی متن سفارش</button>' +
      '      <button type="button" id="tg-instant-enroll" class="py-2.5 px-4 rounded-xl bg-secondary-container text-on-secondary-container hover:opacity-90 text-label-md font-medium transition-colors cursor-pointer">' +
      (isEnrolled ? 'مشاهده در داشبورد' : 'ثبت‌نام فوری در داشبورد') +
      '</button>' +
      '    </div>' +
      '  </div>' +
      '</div>';

    document.body.appendChild(modal);

    function buildMessage() {
      var name = (document.getElementById('tg-order-name').value || '').trim() || 'کاربر آوای درون';
      var contact = (document.getElementById('tg-order-contact').value || '').trim() || 'ثبت نشده';
      var note = (document.getElementById('tg-order-note').value || '').trim();
      var lines = [
        'سلام، درخواست ثبت‌نام در دوره زیر را دارم:',
        'دوره: ' + course.title,
        'مدرس: ' + course.instructorName,
        'مبلغ: ' + formatToman(course.priceToman),
        'نام دانش‌پذیر: ' + name,
        'راه ارتباطی: ' + contact
      ];
      if (note) lines.push('توضیحات: ' + note);
      return lines.join('\n');
    }

    function refreshTelegramHref() {
      var msg = buildMessage();
      var link = document.getElementById('tg-send-link');
      if (link) {
        link.href = 'https://t.me/' + tgUsername + '?text=' + encodeURIComponent(msg);
      }
    }

    refreshTelegramHref();
    ['tg-order-name', 'tg-order-contact', 'tg-order-note'].forEach(function (id) {
      var inp = document.getElementById(id);
      if (inp) inp.addEventListener('input', refreshTelegramHref);
    });

    document.getElementById('tg-send-link').addEventListener('click', function () {
      refreshTelegramHref();
      state.telegramOrders.unshift({
        courseId: course.id,
        title: course.title,
        createdAt: new Date().toISOString()
      });
      saveState();
      showToast('در حال انتقال به تلگرام برای تکمیل سفارش...');
    });

    document.getElementById('tg-copy-btn').addEventListener('click', function () {
      var msg = buildMessage();
      if (navigator.clipboard) {
        navigator.clipboard.writeText(msg).catch(function () {});
      }
      showToast('متن سفارش در حافظه کپی شد.');
    });

    document.getElementById('tg-instant-enroll').addEventListener('click', function () {
      if (!isEnrolled) {
        state.enrolledCourseIds.push(course.id);
        saveState();
        showToast('ثبت‌نام شما در دوره «' + course.title + '» انجام شد.');
      }
      modal.remove();
      window.location.href = 'dashboard.html?tab=courses';
    });

    document.getElementById('close-tg-modal').addEventListener('click', function () {
      modal.remove();
    });

    modal.addEventListener('click', function (e) {
      if (e.target === modal) modal.remove();
    });
  }

  window.openTelegramOrderModal = openTelegramOrderModal;

  // Bind any [data-telegram-order] buttons
  function setupTelegramButtons() {
    document.querySelectorAll('[data-telegram-order]').forEach(function (btn) {
      if (btn.dataset.tgBound) return;
      btn.dataset.tgBound = '1';
      btn.addEventListener('click', function (e) {
        e.preventDefault();
        openTelegramOrderModal(btn.getAttribute('data-telegram-order'));
      });
    });
  }

  // PAGE: COURSES ARCHIVE
  function initCoursesPage() {
    var grid = document.getElementById('courses-archive-grid');
    if (!grid) return;

    var searchInput = document.getElementById('course-search-input');
    var filterContainer = document.getElementById('course-category-filters');
    var paginationEl = document.getElementById('courses-pagination');
    var courses = (window.AVAYE_DATA && window.AVAYE_DATA.courses) || [];

    var selectedCategory = getQueryParam('category') || 'همه موضوعات';
    var searchQuery = '';
    var currentPage = 1;
    var pageSize = 6;

    function render() {
      var q = searchQuery.trim().toLowerCase();
      var filtered = courses.filter(function (c) {
        var catOk = selectedCategory === 'همه موضوعات' || c.category === selectedCategory;
        var qOk =
          !q ||
          c.title.toLowerCase().indexOf(q) !== -1 ||
          c.description.toLowerCase().indexOf(q) !== -1 ||
          c.instructorName.toLowerCase().indexOf(q) !== -1 ||
          c.category.toLowerCase().indexOf(q) !== -1;
        return catOk && qOk;
      });

      var totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
      if (currentPage > totalPages) currentPage = totalPages;
      var start = (currentPage - 1) * pageSize;
      var pageItems = filtered.slice(start, start + pageSize);

      if (pageItems.length === 0) {
        grid.innerHTML =
          '<div class="col-span-full bg-surface-container-low rounded-2xl p-12 text-center border border-outline-variant/20">' +
          '<span class="material-symbols-outlined text-5xl text-outline mb-3 block">search_off</span>' +
          '<h2 class="text-headline-sm text-primary mb-2">دوره‌ای با این مشخصات یافت نشد</h2>' +
          '<p class="text-body-sm text-on-surface-variant mb-6">عبارت جستجو یا دسته‌بندی انتخاب‌شده را تغییر دهید.</p>' +
          '<button type="button" id="reset-course-filters" class="px-6 py-2.5 rounded-xl bg-primary-container text-on-primary text-label-md cursor-pointer">نمایش همه دوره‌ها</button>' +
          '</div>';
        var resetBtn = document.getElementById('reset-course-filters');
        if (resetBtn) {
          resetBtn.addEventListener('click', function () {
            selectedCategory = 'همه موضوعات';
            searchQuery = '';
            if (searchInput) searchInput.value = '';
            currentPage = 1;
            updateFilterButtons();
            render();
          });
        }
      } else {
        grid.innerHTML = pageItems
          .map(function (c) {
            return (
              '<article class="bg-surface-container-lowest rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-all duration-300 flex flex-col justify-between border border-outline-variant/10 card-hover group">' +
              '  <div>' +
              '    <a href="course-detail.html?id=' +
              encodeURIComponent(c.id) +
              '" class="block relative h-48 overflow-hidden">' +
              '      <img src="' +
              escapeHtml(c.image) +
              '" alt="' +
              escapeHtml(c.title) +
              '" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />' +
              '      <span class="absolute top-4 right-4 bg-primary-container/90 text-on-primary text-label-sm px-3 py-1 rounded-full glass-pill">' +
              escapeHtml(c.category) +
              '</span>' +
              '    </a>' +
              '    <div class="p-6">' +
              '      <a href="course-detail.html?id=' +
              encodeURIComponent(c.id) +
              '" class="block text-headline-sm font-headline-sm text-primary mb-2 hover:text-primary-container transition-colors">' +
              escapeHtml(c.title) +
              '</a>' +
              '      <p class="text-body-sm text-on-surface-variant mb-4 line-clamp-2">' +
              escapeHtml(c.description) +
              '</p>' +
              '      <div class="flex items-center gap-2 text-label-md text-on-surface-variant mb-2">' +
              '        <span class="material-symbols-outlined text-sm">person</span>' +
              '        <span>' +
              escapeHtml(c.instructorName) +
              '</span>' +
              '      </div>' +
              '    </div>' +
              '  </div>' +
              '  <div class="p-6 pt-4 flex items-center justify-between gap-2 border-t border-surface-variant/50 mt-auto">' +
              '    <div class="flex flex-col">' +
              '      <span class="text-label-sm text-on-surface-variant tabular-nums">مدت زمان: ' +
              toPersianDigits(c.durationHours) +
              ' ساعت</span>' +
              '      <span class="text-headline-sm text-primary font-bold tabular-nums">' +
              formatToman(c.priceToman) +
              '</span>' +
              '    </div>' +
              '    <div class="flex items-center gap-2 shrink-0">' +
              '      <button type="button" data-telegram-order="' +
              escapeHtml(c.id) +
              '" title="سفارش سریع در تلگرام" class="p-2.5 rounded-xl bg-surface-container text-primary hover:bg-secondary-container transition-colors cursor-pointer">' +
              '        <span class="material-symbols-outlined text-[18px]">send</span>' +
              '      </button>' +
              '      <a href="course-detail.html?id=' +
              encodeURIComponent(c.id) +
              '" class="px-4 py-2 rounded-xl bg-primary-container text-on-primary text-label-md font-label-md hover:opacity-90 transition-all whitespace-nowrap">مشاهده دوره</a>' +
              '    </div>' +
              '  </div>' +
              '</article>'
            );
          })
          .join('');
      }

      if (paginationEl) {
        if (totalPages <= 1) {
          paginationEl.innerHTML = '';
        } else {
          var btns = '';
          btns +=
            '<button type="button" data-page="' +
            Math.max(1, currentPage - 1) +
            '" class="w-10 h-10 rounded-xl bg-surface-container-high flex items-center justify-center text-on-surface-variant hover:bg-primary-container hover:text-on-primary transition-colors cursor-pointer"><span class="material-symbols-outlined">chevron_right</span></button>';
          for (var p = 1; p <= totalPages; p++) {
            var activeCls =
              p === currentPage
                ? 'bg-primary-container text-on-primary font-bold'
                : 'bg-surface-container-high text-on-surface-variant hover:bg-primary-container hover:text-on-primary';
            btns +=
              '<button type="button" data-page="' +
              p +
              '" class="w-10 h-10 rounded-xl flex items-center justify-center text-label-md transition-colors cursor-pointer tabular-nums ' +
              activeCls +
              '">' +
              toPersianDigits(p) +
              '</button>';
          }
          btns +=
            '<button type="button" data-page="' +
            Math.min(totalPages, currentPage + 1) +
            '" class="w-10 h-10 rounded-xl bg-surface-container-high flex items-center justify-center text-on-surface-variant hover:bg-primary-container hover:text-on-primary transition-colors cursor-pointer"><span class="material-symbols-outlined">chevron_left</span></button>';
          paginationEl.innerHTML = btns;
          paginationEl.querySelectorAll('[data-page]').forEach(function (b) {
            b.addEventListener('click', function () {
              currentPage = Number(b.getAttribute('data-page'));
              render();
              window.scrollTo({ top: 180, behavior: 'smooth' });
            });
          });
        }
      }

      setupImageFallbacks();
      setupTelegramButtons();
    }

    function updateFilterButtons() {
      if (!filterContainer) return;
      filterContainer.querySelectorAll('[data-category]').forEach(function (btn) {
        var cat = btn.getAttribute('data-category');
        if (cat === selectedCategory) {
          btn.className =
            'px-4 py-2 rounded-xl bg-primary-container text-on-primary text-label-md font-label-md transition-all shadow-sm whitespace-nowrap shrink-0 cursor-pointer';
        } else {
          btn.className =
            'px-4 py-2 rounded-xl bg-surface hover:bg-surface-container text-on-surface-variant text-label-md font-label-md transition-all border border-outline-variant/30 whitespace-nowrap shrink-0 cursor-pointer';
        }
      });
    }

    if (filterContainer) {
      filterContainer.querySelectorAll('[data-category]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          selectedCategory = btn.getAttribute('data-category') || 'همه موضوعات';
          currentPage = 1;
          updateFilterButtons();
          render();
        });
      });
    }

    if (searchInput) {
      searchInput.addEventListener('input', function () {
        searchQuery = searchInput.value;
        currentPage = 1;
        render();
      });
    }

    updateFilterButtons();
    render();
  }

  // PAGE: COURSE DETAIL
  function initCourseDetailPage() {
    var root = document.getElementById('course-detail-root');
    if (!root) return;

    var courses = (window.AVAYE_DATA && window.AVAYE_DATA.courses) || [];
    var id = getQueryParam('id') || 'art-of-presence';
    var course =
      courses.find(function (c) {
        return c.id === id;
      }) || courses[0];

    document.title = course.title + ' - آوای درون';

    var heroCat = document.getElementById('cd-category');
    var heroDuration = document.getElementById('cd-duration');
    var heroTitle = document.getElementById('cd-title');
    var heroDesc = document.getElementById('cd-description');
    var heroInstImg = document.getElementById('cd-instructor-avatar');
    var heroInstName = document.getElementById('cd-instructor-name');
    var heroInstRole = document.getElementById('cd-instructor-role');
    var heroRating = document.getElementById('cd-rating');
    var heroReviewsCount = document.getElementById('cd-reviews-count');
    var previewThumb = document.getElementById('cd-preview-img');
    var cardPrice = document.getElementById('cd-card-price');
    var sideOriginalPrice = document.getElementById('cd-original-price');
    var sideDiscountPrice = document.getElementById('cd-discount-price');
    var outcomesEl = document.getElementById('cd-outcomes');
    var quoteText = document.getElementById('cd-quote-text');
    var quoteAuthor = document.getElementById('cd-quote-author');
    var syllabusEl = document.getElementById('cd-syllabus');
    var bioAvatar = document.getElementById('cd-bio-avatar');
    var bioTitle = document.getElementById('cd-bio-title');
    var bioText = document.getElementById('cd-bio-text');
    var reviewsEl = document.getElementById('cd-reviews-list');

    if (heroCat) heroCat.textContent = course.category + ' و آرامش درون';
    if (heroDuration) heroDuration.textContent = 'مدت دوره: ' + toPersianDigits(course.durationHours) + ' ساعت';
    if (heroTitle) heroTitle.textContent = course.title;
    if (heroDesc) heroDesc.textContent = course.description;
    if (heroInstImg) {
      heroInstImg.src = course.instructorAvatar;
      heroInstImg.alt = course.instructorName;
    }
    if (heroInstName) heroInstName.textContent = course.instructorName;
    if (heroInstRole) heroInstRole.textContent = course.instructorRole;
    if (heroRating) heroRating.textContent = toPersianDigits(course.rating);
    if (heroReviewsCount)
      heroReviewsCount.textContent = '(' + toPersianDigits(course.reviewsCount) + ' دیدگاه)';
    if (previewThumb) {
      previewThumb.src = course.image;
      previewThumb.alt = course.title;
    }
    if (cardPrice) cardPrice.textContent = formatToman(course.priceToman);
    if (sideOriginalPrice) {
      sideOriginalPrice.textContent = formatToman(
        course.originalPriceToman || Math.round(course.priceToman * 1.2)
      );
    }
    if (sideDiscountPrice) sideDiscountPrice.textContent = formatToman(course.priceToman);
    if (quoteText) quoteText.textContent = course.quote.text;
    if (quoteAuthor) quoteAuthor.textContent = '— ' + course.quote.author;
    if (bioAvatar) {
      bioAvatar.src = course.instructorAvatar;
      bioAvatar.alt = course.instructorName;
    }
    if (bioTitle) bioTitle.textContent = 'درباره استاد: ' + course.instructorName;
    if (bioText) bioText.textContent = course.instructorBio;

    if (outcomesEl) {
      outcomesEl.innerHTML = course.outcomes
        .map(function (o) {
          return (
            '<div class="flex items-start gap-3 p-4 rounded-lg bg-surface-container-low">' +
            '<span class="material-symbols-outlined text-primary mt-0.5 shrink-0">check_circle</span>' +
            '<span class="text-body-sm text-on-surface">' +
            escapeHtml(o) +
            '</span></div>'
          );
        })
        .join('');
    }

    function renderSyllabus() {
      if (!syllabusEl) return;
      var isEnrolled = state.enrolledCourseIds.indexOf(course.id) !== -1;
      var doneList = state.completedLessonIds[course.id] || [];
      syllabusEl.innerHTML = course.syllabus
        .map(function (ch, idx) {
          var lessonsHtml = ch.lessons
            .map(function (l) {
              var done = doneList.indexOf(l.id) !== -1;
              return (
                '<div class="flex items-center justify-between gap-3 p-2 rounded-lg hover:bg-surface/70 transition-colors">' +
                '  <button type="button" data-preview-lesson="' +
                escapeHtml(l.id) +
                '" class="flex items-center gap-2 text-right hover:text-primary cursor-pointer">' +
                '    <span class="material-symbols-outlined text-sm text-primary">play_circle</span>' +
                '    <span>' +
                escapeHtml(l.title) +
                '</span>' +
                '  </button>' +
                '  <div class="flex items-center gap-2 shrink-0">' +
                '    <span class="text-label-sm text-on-surface-variant tabular-nums">' +
                toPersianDigits(l.durationMinutes) +
                ' دقیقه</span>' +
                (isEnrolled
                  ? '<button type="button" data-toggle-lesson="' +
                    escapeHtml(l.id) +
                    '" class="w-7 h-7 rounded-full flex items-center justify-center transition-colors cursor-pointer ' +
                    (done
                      ? 'bg-primary text-on-primary'
                      : 'bg-surface border border-outline-variant text-outline') +
                    '"><span class="material-symbols-outlined text-sm">check</span></button>'
                  : '') +
                '  </div>' +
                '</div>'
              );
            })
            .join('');

          return (
            '<details ' +
            (idx === 0 ? 'open' : '') +
            ' class="group bg-surface-container-low rounded-lg p-4 border border-surface-variant/20 open:bg-surface-container">' +
            '  <summary class="flex justify-between items-center cursor-pointer font-label-lg text-on-surface list-none">' +
            '    <span class="flex items-center gap-3">' +
            '      <span class="w-8 h-8 rounded-full bg-primary-container text-on-primary flex items-center justify-center text-label-sm shrink-0">' +
            escapeHtml(ch.numberLabel) +
            '</span>' +
            '      <span>' +
            escapeHtml(ch.title) +
            '</span>' +
            '    </span>' +
            '    <span class="material-symbols-outlined group-open:rotate-180 transition-transform">expand_more</span>' +
            '  </summary>' +
            '  <div class="mt-4 pt-4 border-t border-outline-variant/30 text-body-sm text-on-surface-variant flex flex-col gap-2">' +
            lessonsHtml +
            '  </div>' +
            '</details>'
          );
        })
        .join('');

      syllabusEl.querySelectorAll('[data-toggle-lesson]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var lid = btn.getAttribute('data-toggle-lesson');
          var arr = state.completedLessonIds[course.id] || [];
          var exists = arr.indexOf(lid) !== -1;
          state.completedLessonIds[course.id] = exists
            ? arr.filter(function (x) {
                return x !== lid;
              })
            : arr.concat([lid]);
          saveState();
          renderSyllabus();
          syncEnrollButtons();
          showToast(exists ? 'وضعیت درس به‌روزرسانی شد.' : 'درس با موفقیت تکمیل شد.');
        });
      });

      syllabusEl.querySelectorAll('[data-preview-lesson]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var lid = btn.getAttribute('data-preview-lesson');
          var found = null;
          course.syllabus.forEach(function (ch) {
            ch.lessons.forEach(function (l) {
              if (l.id === lid) found = l;
            });
          });
          openVideoPreviewModal(found);
        });
      });
    }

    function openVideoPreviewModal(lesson) {
      var prev = document.getElementById('cd-video-modal');
      if (prev) prev.remove();
      var modal = document.createElement('div');
      modal.id = 'cd-video-modal';
      modal.className =
        'fixed inset-0 z-[110] bg-primary/60 backdrop-blur-sm flex items-center justify-center p-4';
      modal.innerHTML =
        '<div class="bg-surface rounded-2xl max-w-2xl w-full p-6 md:p-8 shadow-2xl border border-outline-variant/30 space-y-5">' +
        '  <div class="flex justify-between items-start gap-4">' +
        '    <div>' +
        '      <span class="text-label-sm text-on-surface-variant block mb-1">' +
        (lesson ? 'پخش جلسه آموزشی' : 'معرفی دوره') +
        '</span>' +
        '      <h3 class="text-headline-md font-bold text-primary">' +
        escapeHtml(lesson ? lesson.title : course.title) +
        '</h3>' +
        '    </div>' +
        '    <button type="button" id="close-video-modal" class="p-2 rounded-xl bg-surface-container text-primary cursor-pointer"><span class="material-symbols-outlined">close</span></button>' +
        '  </div>' +
        '  <div class="relative rounded-xl overflow-hidden aspect-video bg-primary-container text-on-primary flex flex-col items-center justify-center p-6 text-center">' +
        '    <img src="' +
        escapeHtml(course.image) +
        '" alt="" class="absolute inset-0 w-full h-full object-cover opacity-30" />' +
        '    <div class="relative z-10 max-w-md space-y-3">' +
        '      <div class="w-16 h-16 rounded-full bg-surface text-primary flex items-center justify-center mx-auto shadow-lg">' +
        '        <span class="material-symbols-outlined material-symbols-filled text-3xl">graphic_eq</span>' +
        '      </div>' +
        '      <p class="text-body-md font-medium">' +
        escapeHtml(
          lesson
            ? lesson.summary
            : 'معرفی ویدیویی دوره با حضور ' +
                course.instructorName +
                ' — آشنایی با نقشه راه و تمرین‌های عملی.'
        ) +
        '</p>' +
        '      <span class="text-label-sm text-primary-fixed-dim block tabular-nums">مدت زمان: ' +
        toPersianDigits(lesson ? lesson.durationMinutes : 8) +
        ' دقیقه</span>' +
        '    </div>' +
        '  </div>' +
        '</div>';
      document.body.appendChild(modal);
      document.getElementById('close-video-modal').addEventListener('click', function () {
        modal.remove();
      });
      modal.addEventListener('click', function (e) {
        if (e.target === modal) modal.remove();
      });
    }

    function syncEnrollButtons() {
      var isEnrolled = state.enrolledCourseIds.indexOf(course.id) !== -1;
      var pct = getCourseProgress(course.id);
      document.querySelectorAll('[data-cd-enroll]').forEach(function (btn) {
        if (isEnrolled) {
          btn.textContent = 'ورود به کلاس در داشبورد (' + toPersianDigits(pct) + '٪)';
          btn.onclick = function () {
            window.location.href = 'dashboard.html?tab=courses';
          };
        } else {
          btn.textContent = 'ثبت‌نام و سفارش دوره';
          btn.onclick = function () {
            openTelegramOrderModal(course.id);
          };
        }
      });
      document.querySelectorAll('[data-cd-telegram]').forEach(function (btn) {
        btn.onclick = function () {
          openTelegramOrderModal(course.id);
        };
      });
    }

    function renderReviews() {
      if (!reviewsEl) return;
      var extra = state.courseReviews[course.id] || [];
      var all = extra.concat(course.reviews);
      if (all.length === 0) {
        reviewsEl.innerHTML =
          '<p class="text-body-sm text-on-surface-variant p-4 rounded-lg bg-surface-container-low">اولین دیدگاه را درباره این دوره ثبت کنید.</p>';
        return;
      }
      reviewsEl.innerHTML = all
        .map(function (r) {
          var stars = '';
          for (var i = 0; i < 5; i++) {
            stars +=
              '<span class="material-symbols-outlined text-sm ' +
              (i < r.rating ? 'material-symbols-filled' : '') +
              '">star</span>';
          }
          return (
            '<div class="p-5 rounded-lg bg-surface-container-low flex flex-col gap-3">' +
            '  <div class="flex justify-between items-center">' +
            '    <div class="flex items-center gap-3">' +
            '      <div class="w-10 h-10 rounded-full bg-secondary-container text-on-secondary-container flex items-center justify-center font-bold">' +
            escapeHtml(r.authorInitial) +
            '</div>' +
            '      <div>' +
            '        <div class="text-label-lg font-label-lg text-on-surface">' +
            escapeHtml(r.authorName) +
            '</div>' +
            '        <div class="text-label-sm text-on-surface-variant">' +
            escapeHtml(r.role) +
            ' · ' +
            escapeHtml(r.date) +
            '</div>' +
            '      </div>' +
            '    </div>' +
            '    <div class="flex text-tertiary-container">' +
            stars +
            '</div>' +
            '  </div>' +
            '  <p class="text-body-sm text-on-surface-variant">' +
            escapeHtml(r.comment) +
            '</p>' +
            '</div>'
          );
        })
        .join('');
    }

    var playBtn = document.getElementById('cd-play-preview');
    if (playBtn) {
      playBtn.addEventListener('click', function () {
        openVideoPreviewModal(null);
      });
    }

    var reviewForm = document.getElementById('cd-review-form');
    if (reviewForm) {
      reviewForm.addEventListener('submit', function (e) {
        e.preventDefault();
        var textarea = document.getElementById('cd-review-text');
        var text = textarea ? textarea.value.trim() : '';
        if (!text) return;
        state.courseReviews[course.id] = state.courseReviews[course.id] || [];
        state.courseReviews[course.id].unshift({
          id: 'rev-' + Date.now(),
          authorName: state.user.name,
          authorInitial: state.user.name.charAt(0) || 'د',
          role: 'دانشجوی دوره',
          rating: 5,
          comment: text,
          date: 'امروز'
        });
        saveState();
        textarea.value = '';
        renderReviews();
        showToast('دیدگاه شما ثبت شد.');
      });
    }

    renderSyllabus();
    syncEnrollButtons();
    renderReviews();
    setupImageFallbacks();
  }

  // PAGE: DASHBOARD
  function initDashboardPage() {
    var root = document.getElementById('dashboard-root');
    if (!root) return;

    if (!state.isAuthenticated) {
      root.innerHTML =
        '<div class="col-span-full max-w-2xl mx-auto py-16 text-center space-y-4">' +
        '<div class="bg-surface-container-low rounded-2xl p-10 border border-outline-variant/20 space-y-4">' +
        '<span class="material-symbols-outlined text-5xl text-primary">lock</span>' +
        '<h1 class="text-headline-md font-bold text-primary">برای مشاهده داشبورد، ابتدا وارد حساب خود شوید</h1>' +
        '<p class="text-body-md text-on-surface-variant">پیشرفت دوره‌ها و گواهی‌های شما در حساب کاربری نگهداری می‌شود.</p>' +
        '<a href="auth.html" class="inline-block bg-primary-container text-on-primary px-8 py-3 rounded-xl text-label-lg">ورود یا ثبت‌نام</a>' +
        '</div></div>';
      return;
    }

    var courses = (window.AVAYE_DATA && window.AVAYE_DATA.courses) || [];
    var articles = (window.AVAYE_DATA && window.AVAYE_DATA.articles) || [];
    var quotes = (window.AVAYE_DATA && window.AVAYE_DATA.quotes) || [];

    var activeTab = getQueryParam('tab') || 'overview';
    var quoteIndex = 0;

    function renderDashboard() {
      var enrolled = courses.filter(function (c) {
        return state.enrolledCourseIds.indexOf(c.id) !== -1;
      });
      var totalLessons = enrolled.reduce(function (sum, c) {
        return (
          sum +
          c.syllabus.reduce(function (s, ch) {
            return s + ch.lessons.length;
          }, 0)
        );
      }, 0);
      var completedLessons = enrolled.reduce(function (sum, c) {
        return sum + (state.completedLessonIds[c.id] || []).length;
      }, 0);
      var overallPct = totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0;

      // Sidebar active styling
      document.querySelectorAll('[data-dash-tab]').forEach(function (btn) {
        var t = btn.getAttribute('data-dash-tab');
        if (t === activeTab) {
          btn.className =
            'w-full flex items-center gap-3 px-3 py-2.5 rounded-lg bg-primary-container text-on-primary text-label-md font-label-md transition-all duration-200 shadow-sm cursor-pointer text-right';
        } else {
          btn.className =
            'w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-on-surface hover:bg-surface-container-high text-label-md font-label-md transition-all duration-200 cursor-pointer text-right';
        }
      });

      var userGreeting = document.getElementById('dash-user-greeting');
      if (userGreeting) userGreeting.textContent = 'سلام، ' + state.user.name + ' عزیز';

      var streakEl = document.getElementById('dash-streak');
      if (streakEl) streakEl.textContent = toPersianDigits(state.user.streakDays) + ' روز متوالی';

      var streakDesc = document.getElementById('dash-streak-desc');
      if (streakDesc) {
        streakDesc.textContent =
          'امروز روز ' +
          toPersianDigits(state.user.streakDays) +
          'ام سفر خود به سوی شناخت درون هستید. به مسیر زیبایی که ساخته‌اید ادامه دهید.';
      }

      var container = document.getElementById('dash-tab-content');
      if (!container) return;

      if (activeTab === 'overview') {
        var circ = 2 * Math.PI * 52;
        var offset = circ - (overallPct / 100) * circ;
        var q = quotes[quoteIndex] || quotes[0];
        var activeRows = enrolled
          .slice(0, 3)
          .map(function (c, idx) {
            var pct = getCourseProgress(c.id);
            return (
              '<a href="course-detail.html?id=' +
              encodeURIComponent(c.id) +
              '" class="flex items-center justify-between gap-4 p-3 rounded-lg bg-surface-container-low hover:bg-surface-container transition-colors">' +
              '  <div class="flex items-center gap-3 min-w-0">' +
              '    <div class="w-12 h-12 rounded-lg ' +
              (idx % 2 === 0 ? 'bg-primary-container/20' : 'bg-secondary-container') +
              ' flex items-center justify-center text-primary shrink-0"><span class="material-symbols-outlined">' +
              (idx % 2 === 0 ? 'psychology' : 'auto_stories') +
              '</span></div>' +
              '    <div class="min-w-0"><h4 class="text-label-lg font-label-lg font-bold text-on-surface truncate">' +
              escapeHtml(c.title) +
              '</h4><p class="text-label-sm font-label-sm text-on-surface-variant">استاد: ' +
              escapeHtml(c.instructorName) +
              '</p></div>' +
              '  </div>' +
              '  <div class="text-left shrink-0"><span class="text-label-md font-label-md font-bold text-primary tabular-nums">' +
              toPersianDigits(pct) +
              '٪</span><div class="w-20 h-1.5 bg-surface-variant rounded-full mt-1 overflow-hidden"><div class="bg-primary h-full" style="width:' +
              pct +
              '%"></div></div></div>' +
              '</a>'
            );
          })
          .join('');

        var cert = state.certificates[0];
        container.innerHTML =
          '<div class="grid grid-cols-1 md:grid-cols-3 gap-space-sm">' +
          '  <div class="bg-surface-container-lowest rounded-xl p-space-sm border border-surface-variant/40 shadow-sm flex flex-col justify-between">' +
          '    <div class="flex justify-between items-center mb-4"><h3 class="text-headline-sm font-bold text-primary">پیشرفت کلی دوره</h3><span class="material-symbols-outlined text-primary-container">donut_large</span></div>' +
          '    <div class="flex flex-col items-center justify-center my-4">' +
          '      <div class="relative w-32 h-32 flex items-center justify-center">' +
          '        <svg class="w-32 h-32 -rotate-90" viewBox="0 0 120 120">' +
          '          <circle cx="60" cy="60" r="52" fill="none" stroke="#cee9db" stroke-width="10"></circle>' +
          '          <circle cx="60" cy="60" r="52" fill="none" stroke="#243b32" stroke-width="10" stroke-linecap="round" stroke-dasharray="' +
          circ +
          '" stroke-dashoffset="' +
          offset +
          '"></circle>' +
          '        </svg>' +
          '        <span class="absolute text-headline-md font-bold text-primary tabular-nums">' +
          toPersianDigits(overallPct) +
          '٪</span>' +
          '      </div>' +
          '    </div>' +
          '    <p class="text-body-sm text-on-surface-variant text-center tabular-nums">' +
          toPersianDigits(completedLessons) +
          ' از ' +
          toPersianDigits(totalLessons) +
          ' درس دوره‌های فعال با موفقیت تکمیل شده است.</p>' +
          '  </div>' +
          '  <div class="md:col-span-2 bg-surface-container-lowest rounded-xl p-space-sm border border-surface-variant/40 shadow-sm flex flex-col justify-between">' +
          '    <div class="flex justify-between items-center mb-4"><h3 class="text-headline-sm font-bold text-primary">دوره‌های فعال من</h3><button type="button" data-dash-jump="courses" class="text-label-md text-primary hover:underline cursor-pointer">مشاهده همه</button></div>' +
          '    <div class="flex flex-col gap-3">' +
          (activeRows || '<p class="text-body-sm text-on-surface-variant">هنوز در دوره‌ای ثبت‌نام نکرده‌اید.</p>') +
          '    </div>' +
          '  </div>' +
          '</div>' +
          '<div class="grid grid-cols-1 md:grid-cols-2 gap-space-sm mt-space-md">' +
          '  <div class="bg-surface-container-highest/40 rounded-xl p-space-sm border border-surface-variant/40 flex flex-col justify-between">' +
          '    <div class="flex items-center justify-between mb-2"><div class="flex items-center gap-2 text-tertiary-container"><span class="material-symbols-outlined text-3xl font-bold">format_quote</span><span class="text-label-md font-bold text-on-surface-variant">نکته روز خودشناسی</span></div><button type="button" id="next-quote-btn" class="text-label-sm text-primary hover:underline cursor-pointer">نکته بعدی</button></div>' +
          '    <blockquote class="text-body-md italic text-on-surface my-4 leading-relaxed">' +
          escapeHtml(q.text) +
          '</blockquote>' +
          '    <div class="text-label-sm text-on-surface-variant text-left">— ' +
          escapeHtml(q.author) +
          '</div>' +
          '  </div>' +
          '  <div class="bg-surface-container-lowest rounded-xl p-space-sm border border-surface-variant/40 shadow-sm flex flex-col justify-between">' +
          '    <div class="flex justify-between items-center mb-4"><h3 class="text-headline-sm font-bold text-primary">آخرین گواهی‌های اخذ شده</h3><span class="material-symbols-outlined text-primary">workspace_premium</span></div>' +
          (cert
            ? '<div class="flex items-center gap-4 p-3 rounded-lg bg-surface-container-low border border-outline-variant/30">' +
              '  <div class="w-14 h-14 rounded-lg bg-primary-container text-on-primary flex items-center justify-center shrink-0"><span class="material-symbols-outlined text-2xl">verified</span></div>' +
              '  <div class="flex-grow min-w-0"><h4 class="text-label-lg font-bold text-on-surface truncate">' +
              escapeHtml(cert.courseTitle) +
              '</h4><p class="text-label-sm text-on-surface-variant">تاریخ صدور: ' +
              escapeHtml(cert.issuedDate) +
              '</p></div>' +
              '  <button type="button" data-open-cert="' +
              escapeHtml(cert.id) +
              '" class="bg-surface px-3 py-1.5 rounded-lg border border-outline-variant text-label-md text-primary hover:bg-surface-container transition-colors shrink-0 cursor-pointer">دانلود</button>' +
              '</div>'
            : '<p class="text-body-sm text-on-surface-variant">پس از اتمام هر دوره، گواهی صادر می‌شود.</p>') +
          '  </div>' +
          '</div>';
      } else if (activeTab === 'courses') {
        container.innerHTML =
          '<div class="bg-surface-container-lowest rounded-xl p-6 border border-surface-variant/40 shadow-sm space-y-6">' +
          '  <div class="flex flex-wrap justify-between items-center gap-4">' +
          '    <h2 class="text-headline-md font-bold text-primary">دوره‌های من</h2>' +
          '    <a href="courses.html" class="px-4 py-2 rounded-xl bg-primary-container text-on-primary text-label-md">افزودن دوره جدید</a>' +
          '  </div>' +
          (enrolled.length === 0
            ? '<p class="text-body-md text-on-surface-variant">هنوز در دوره‌ای ثبت‌نام نکرده‌اید.</p>'
            : enrolled
                .map(function (c) {
                  var pct = getCourseProgress(c.id);
                  var doneList = state.completedLessonIds[c.id] || [];
                  var checklist = c.syllabus
                    .map(function (ch) {
                      return ch.lessons
                        .map(function (l) {
                          var done = doneList.indexOf(l.id) !== -1;
                          return (
                            '<label class="flex items-center justify-between gap-3 p-2.5 rounded-lg bg-surface cursor-pointer hover:bg-surface-container transition-colors">' +
                            '  <span class="flex items-center gap-3">' +
                            '    <input type="checkbox" data-dash-lesson="' +
                            escapeHtml(c.id + '::' + l.id) +
                            '" ' +
                            (done ? 'checked' : '') +
                            ' class="rounded border-outline-variant text-primary focus:ring-primary" />' +
                            '    <span class="text-body-sm ' +
                            (done ? 'line-through text-outline' : 'text-on-surface') +
                            '">' +
                            escapeHtml(l.title) +
                            '</span>' +
                            '  </span>' +
                            '  <span class="text-label-sm text-on-surface-variant tabular-nums shrink-0">' +
                            toPersianDigits(l.durationMinutes) +
                            ' دقیقه</span>' +
                            '</label>'
                          );
                        })
                        .join('');
                    })
                    .join('');
                  return (
                    '<div class="p-5 rounded-xl bg-surface-container-low border border-outline-variant/20 space-y-4">' +
                    '  <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">' +
                    '    <div class="flex items-center gap-4"><img src="' +
                    escapeHtml(c.image) +
                    '" alt="" class="w-20 h-16 rounded-lg object-cover shrink-0" /><div><a href="course-detail.html?id=' +
                    encodeURIComponent(c.id) +
                    '" class="text-headline-sm font-bold text-primary hover:underline">' +
                    escapeHtml(c.title) +
                    '</a><p class="text-label-sm text-on-surface-variant">' +
                    escapeHtml(c.instructorName) +
                    ' · ' +
                    toPersianDigits(pct) +
                    '٪ تکمیل شده</p></div></div>' +
                    '    <a href="course-detail.html?id=' +
                    encodeURIComponent(c.id) +
                    '" class="px-4 py-2 rounded-xl bg-surface border border-outline-variant text-primary text-label-md hover:bg-surface-container shrink-0 text-center">صفحه دوره</a>' +
                    '  </div>' +
                    '  <div class="w-full h-2 bg-surface-variant rounded-full overflow-hidden"><div class="bg-primary h-full transition-all" style="width:' +
                    pct +
                    '%"></div></div>' +
                    '  <div class="space-y-2">' +
                    checklist +
                    '</div>' +
                    '</div>'
                  );
                })
                .join('')) +
          '</div>';
      } else if (activeTab === 'progress') {
        var savedArticles = articles.filter(function (a) {
          return state.bookmarkedArticleIds.indexOf(a.id) !== -1;
        });
        container.innerHTML =
          '<div class="space-y-6">' +
          '  <div class="bg-surface-container-lowest rounded-xl p-6 border border-surface-variant/40 shadow-sm space-y-5">' +
          '    <h2 class="text-headline-md font-bold text-primary">گزارش پیشرفت یادگیری</h2>' +
          '    <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">' +
          '      <div class="p-4 rounded-xl bg-surface-container-low"><span class="text-label-sm text-on-surface-variant block">دوره‌های فعال</span><span class="text-headline-md font-bold text-primary tabular-nums">' +
          toPersianDigits(enrolled.length) +
          ' دوره</span></div>' +
          '      <div class="p-4 rounded-xl bg-surface-container-low"><span class="text-label-sm text-on-surface-variant block">جلسات تکمیل‌شده</span><span class="text-headline-md font-bold text-primary tabular-nums">' +
          toPersianDigits(completedLessons) +
          ' از ' +
          toPersianDigits(totalLessons) +
          '</span></div>' +
          '      <div class="p-4 rounded-xl bg-surface-container-low"><span class="text-label-sm text-on-surface-variant block">تداوم روزانه</span><span class="text-headline-md font-bold text-primary tabular-nums">' +
          toPersianDigits(state.user.streakDays) +
          ' روز</span></div>' +
          '    </div>' +
          '  </div>' +
          '  <div class="bg-surface-container-lowest rounded-xl p-6 border border-surface-variant/40 shadow-sm space-y-4">' +
          '    <h3 class="text-headline-sm font-bold text-primary">مقالات ذخیره‌شده (' +
          toPersianDigits(savedArticles.length) +
          ')</h3>' +
          (savedArticles.length === 0
            ? '<p class="text-body-sm text-on-surface-variant">هنوز مقاله‌ای در مجله ذخیره نکرده‌اید.</p>'
            : savedArticles
                .map(function (a) {
                  return (
                    '<div class="flex items-center justify-between gap-4 p-4 rounded-xl bg-surface-container-low">' +
                    '  <a href="article.html?id=' +
                    encodeURIComponent(a.id) +
                    '" class="font-medium text-primary hover:underline">' +
                    escapeHtml(a.title) +
                    '</a>' +
                    '  <button type="button" data-remove-bookmark="' +
                    escapeHtml(a.id) +
                    '" class="text-label-sm text-error hover:underline shrink-0 cursor-pointer">حذف</button>' +
                    '</div>'
                  );
                })
                .join('')) +
          '  </div>' +
          '</div>';
      } else if (activeTab === 'certificates') {
        container.innerHTML =
          '<div class="bg-surface-container-lowest rounded-xl p-6 border border-surface-variant/40 shadow-sm space-y-5">' +
          '  <h2 class="text-headline-md font-bold text-primary">گواهی‌های پایان دوره</h2>' +
          '  <div class="grid grid-cols-1 md:grid-cols-2 gap-4">' +
          state.certificates
            .map(function (cert) {
              return (
                '<div class="p-5 rounded-xl bg-surface-container-low border border-outline-variant/30 flex flex-col justify-between gap-4">' +
                '  <div class="flex items-start gap-3"><div class="w-12 h-12 rounded-xl bg-primary-container text-on-primary flex items-center justify-center shrink-0"><span class="material-symbols-outlined">workspace_premium</span></div>' +
                '  <div><h3 class="text-label-lg font-bold text-primary">' +
                escapeHtml(cert.courseTitle) +
                '</h3><p class="text-label-sm text-on-surface-variant">تاریخ صدور: ' +
                escapeHtml(cert.issuedDate) +
                ' · کد: ' +
                escapeHtml(cert.code) +
                '</p></div></div>' +
                '  <button type="button" data-open-cert="' +
                escapeHtml(cert.id) +
                '" class="w-full py-2.5 rounded-xl bg-surface border border-outline-variant text-primary text-label-md hover:bg-surface-container cursor-pointer">مشاهده و چاپ گواهی</button>' +
                '</div>'
              );
            })
            .join('') +
          '  </div>' +
          '</div>';
      } else if (activeTab === 'profile') {
        container.innerHTML =
          '<form id="dash-profile-form" class="bg-surface-container-lowest rounded-xl p-6 border border-surface-variant/40 shadow-sm space-y-5">' +
          '  <h2 class="text-headline-md font-bold text-primary">اطلاعات حساب کاربری</h2>' +
          '  <div class="grid grid-cols-1 md:grid-cols-2 gap-4">' +
          '    <div><label class="block text-label-md text-on-surface mb-2">نام و نام خانوادگی</label><input id="pf-name" type="text" value="' +
          escapeHtml(state.user.name) +
          '" class="w-full bg-surface-container-low border border-outline-variant rounded-xl px-4 py-3 text-body-sm focus:outline-none focus:border-primary" /></div>' +
          '    <div><label class="block text-label-md text-on-surface mb-2">ایمیل یا شماره تماس</label><input id="pf-contact" type="text" value="' +
          escapeHtml(state.user.emailOrPhone) +
          '" class="w-full bg-surface-container-low border border-outline-variant rounded-xl px-4 py-3 text-body-sm focus:outline-none focus:border-primary" /></div>' +
          '  </div>' +
          '  <div><label class="block text-label-md text-on-surface mb-2">هدف یادگیری روزانه</label><input id="pf-goal" type="text" value="' +
          escapeHtml(state.user.learningGoal) +
          '" class="w-full bg-surface-container-low border border-outline-variant rounded-xl px-4 py-3 text-body-sm focus:outline-none focus:border-primary" /></div>' +
          '  <div><label class="block text-label-md text-on-surface mb-2">معرفی کوتاه</label><textarea id="pf-bio" rows="3" class="w-full bg-surface-container-low border border-outline-variant rounded-xl px-4 py-3 text-body-sm focus:outline-none focus:border-primary">' +
          escapeHtml(state.user.bio) +
          '</textarea></div>' +
          '  <button type="submit" class="px-6 py-3 rounded-xl bg-primary-container text-on-primary text-label-md font-medium hover:bg-primary transition-colors cursor-pointer">ذخیره تغییرات</button>' +
          '</form>';
      } else if (activeTab === 'settings') {
        container.innerHTML =
          '<div class="bg-surface-container-lowest rounded-xl p-6 border border-surface-variant/40 shadow-sm space-y-6">' +
          '  <h2 class="text-headline-md font-bold text-primary">تنظیمات محیط یادگیری</h2>' +
          '  <div class="space-y-4">' +
          '    <label class="flex items-center justify-between p-4 rounded-xl bg-surface-container-low cursor-pointer"><div><div class="text-label-lg font-medium text-on-surface">یادآور روزانه مراقبه و مطالعه</div><div class="text-body-sm text-on-surface-variant">ارسال یادآوری آرامش‌بخش در ساعت انتخابی</div></div><input id="set-reminder" type="checkbox" ' +
          (state.settings.dailyReminder ? 'checked' : '') +
          ' class="rounded border-outline-variant text-primary h-5 w-5" /></label>' +
          '    <label class="flex items-center justify-between p-4 rounded-xl bg-surface-container-low cursor-pointer"><div><div class="text-label-lg font-medium text-on-surface">خلاصه هفتگی مقالات مجله</div><div class="text-body-sm text-on-surface-variant">دریافت گزیده بهترین نوشته‌های خودشناسی</div></div><input id="set-digest" type="checkbox" ' +
          (state.settings.weeklyDigest ? 'checked' : '') +
          ' class="rounded border-outline-variant text-primary h-5 w-5" /></label>' +
          '  </div>' +
          '</div>';
      }

      // Bind dynamic dashboard events
      var nextQ = document.getElementById('next-quote-btn');
      if (nextQ) {
        nextQ.addEventListener('click', function () {
          quoteIndex = (quoteIndex + 1) % quotes.length;
          renderDashboard();
        });
      }

      container.querySelectorAll('[data-dash-jump]').forEach(function (el) {
        el.addEventListener('click', function () {
          activeTab = el.getAttribute('data-dash-jump');
          renderDashboard();
        });
      });

      container.querySelectorAll('[data-dash-lesson]').forEach(function (chk) {
        chk.addEventListener('change', function () {
          var parts = chk.getAttribute('data-dash-lesson').split('::');
          var cid = parts[0];
          var lid = parts[1];
          var arr = state.completedLessonIds[cid] || [];
          state.completedLessonIds[cid] = chk.checked
            ? arr.concat([lid])
            : arr.filter(function (x) {
                return x !== lid;
              });
          saveState();
          renderDashboard();
          showToast(chk.checked ? 'پیشرفت شما ثبت شد.' : 'وضعیت درس به‌روزرسانی شد.');
        });
      });

      container.querySelectorAll('[data-remove-bookmark]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var aid = btn.getAttribute('data-remove-bookmark');
          state.bookmarkedArticleIds = state.bookmarkedArticleIds.filter(function (x) {
            return x !== aid;
          });
          saveState();
          renderDashboard();
          showToast('مقاله از فهرست ذخیره‌شده‌ها حذف شد.');
        });
      });

      container.querySelectorAll('[data-open-cert]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var cid = btn.getAttribute('data-open-cert');
          var cert = state.certificates.find(function (x) {
            return x.id === cid;
          });
          if (!cert) return;
          var modal = document.createElement('div');
          modal.className =
            'fixed inset-0 z-[110] bg-primary/60 backdrop-blur-sm flex items-center justify-center p-4';
          modal.innerHTML =
            '<div class="bg-surface rounded-2xl max-w-xl w-full p-8 shadow-2xl border-4 border-secondary-container text-center space-y-5">' +
            '  <div class="w-16 h-16 rounded-full bg-primary-container text-on-primary flex items-center justify-center mx-auto"><span class="material-symbols-outlined text-3xl">workspace_premium</span></div>' +
            '  <div class="text-label-md text-secondary font-bold">پلتفرم آموزش آوای درون</div>' +
            '  <h3 class="text-headline-md font-bold text-primary">' +
            escapeHtml(cert.courseTitle) +
            '</h3>' +
            '  <p class="text-body-md text-on-surface-variant">بدین‌وسیله گواهی می‌شود <strong class="text-primary">' +
            escapeHtml(state.user.name) +
            '</strong> این دوره آموزشی را با موفقیت به پایان رسانده است.</p>' +
            '  <div class="flex justify-center gap-6 text-label-sm text-outline pt-2"><span>تاریخ صدور: ' +
            escapeHtml(cert.issuedDate) +
            '</span><span>کد گواهی: ' +
            escapeHtml(cert.code) +
            '</span></div>' +
            '  <div class="flex justify-center gap-3 pt-4 no-print">' +
            '    <button type="button" id="print-cert-btn" class="px-6 py-2.5 rounded-xl bg-primary-container text-on-primary text-label-md cursor-pointer">چاپ / ذخیره PDF</button>' +
            '    <button type="button" id="close-cert-btn" class="px-6 py-2.5 rounded-xl bg-surface-container text-primary text-label-md cursor-pointer">بستن</button>' +
            '  </div>' +
            '</div>';
          document.body.appendChild(modal);
          document.getElementById('print-cert-btn').addEventListener('click', function () {
            window.print();
          });
          document.getElementById('close-cert-btn').addEventListener('click', function () {
            modal.remove();
          });
        });
      });

      var pfForm = document.getElementById('dash-profile-form');
      if (pfForm) {
        pfForm.addEventListener('submit', function (e) {
          e.preventDefault();
          state.user.name = document.getElementById('pf-name').value.trim() || state.user.name;
          state.user.emailOrPhone =
            document.getElementById('pf-contact').value.trim() || state.user.emailOrPhone;
          state.user.learningGoal = document.getElementById('pf-goal').value.trim();
          state.user.bio = document.getElementById('pf-bio').value.trim();
          saveState();
          syncHeaderAuthUI();
          renderDashboard();
          showToast('اطلاعات حساب کاربری با موفقیت به‌روزرسانی شد.');
        });
      }

      var remChk = document.getElementById('set-reminder');
      if (remChk) {
        remChk.addEventListener('change', function () {
          state.settings.dailyReminder = remChk.checked;
          saveState();
          showToast('تنظیمات ذخیره شد.');
        });
      }
      var digChk = document.getElementById('set-digest');
      if (digChk) {
        digChk.addEventListener('change', function () {
          state.settings.weeklyDigest = digChk.checked;
          saveState();
          showToast('تنظیمات ذخیره شد.');
        });
      }

      setupImageFallbacks();
    }

    document.querySelectorAll('[data-dash-tab]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        activeTab = btn.getAttribute('data-dash-tab');
        renderDashboard();
      });
    });

    var logoutBtn = document.getElementById('dash-logout-btn');
    if (logoutBtn) {
      logoutBtn.addEventListener('click', function () {
        state.isAuthenticated = false;
        saveState();
        window.location.href = 'auth.html';
      });
    }

    renderDashboard();
  }

  // PAGE: MAGAZINE ARCHIVE
  function initMagazinePage() {
    var grid = document.getElementById('magazine-articles-grid');
    if (!grid) return;

    var articles = (window.AVAYE_DATA && window.AVAYE_DATA.articles) || [];
    var filterBar = document.getElementById('magazine-filters');
    var featuredBox = document.getElementById('magazine-featured-box');
    var sectionHeading = document.getElementById('magazine-section-heading');
    var selectedCategory = 'همه مقالات';

    function render() {
      if (featuredBox) {
        featuredBox.style.display = selectedCategory === 'همه مقالات' ? '' : 'none';
      }
      if (sectionHeading) {
        sectionHeading.textContent =
          selectedCategory === 'همه مقالات'
            ? 'تازه‌ترین مقالات خودشناسی'
            : 'مقالات ' + selectedCategory;
      }

      var list =
        selectedCategory === 'همه مقالات'
          ? articles.slice(1)
          : articles.filter(function (a) {
              return a.category === selectedCategory;
            });

      grid.innerHTML = list
        .map(function (a) {
          return (
            '<article class="bg-surface-container-low rounded-xl overflow-hidden shadow-sm flex flex-col justify-between hover:shadow-md transition-all duration-300 card-hover group">' +
            '  <div>' +
            '    <a href="article.html?id=' +
            encodeURIComponent(a.id) +
            '" class="block aspect-video relative overflow-hidden">' +
            '      <img src="' +
            escapeHtml(a.image) +
            '" alt="' +
            escapeHtml(a.title) +
            '" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />' +
            '      <span class="absolute top-3 right-3 px-3 py-1 bg-surface/90 glass-pill text-primary rounded-md text-label-sm font-semibold">' +
            escapeHtml(a.category) +
            '</span>' +
            '    </a>' +
            '    <div class="p-6 space-y-3">' +
            '      <div class="flex items-center gap-2 text-on-surface-variant text-label-sm tabular-nums"><span class="material-symbols-outlined text-sm">schedule</span><span>' +
            toPersianDigits(a.readTimeMinutes) +
            ' دقیقه مطالعه</span></div>' +
            '      <a href="article.html?id=' +
            encodeURIComponent(a.id) +
            '" class="block font-headline-sm text-primary line-clamp-2 hover:text-primary-container transition-colors">' +
            escapeHtml(a.title) +
            '</a>' +
            '      <p class="text-body-sm text-on-surface-variant line-clamp-3">' +
            escapeHtml(a.excerpt) +
            '</p>' +
            '    </div>' +
            '  </div>' +
            '  <div class="p-6 pt-4 flex items-center justify-between border-t border-surface-variant/30 mt-4">' +
            '    <span class="text-label-sm text-on-surface-variant">' +
            escapeHtml(a.authorName) +
            '</span>' +
            '    <a href="article.html?id=' +
            encodeURIComponent(a.id) +
            '" class="text-label-md font-medium text-primary hover:text-primary-container inline-flex items-center gap-1">مطالعه<span class="material-symbols-outlined text-sm">arrow_back</span></a>' +
            '  </div>' +
            '</article>'
          );
        })
        .join('');

      setupImageFallbacks();
    }

    if (filterBar) {
      filterBar.querySelectorAll('[data-mag-cat]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          selectedCategory = btn.getAttribute('data-mag-cat') || 'همه مقالات';
          filterBar.querySelectorAll('[data-mag-cat]').forEach(function (b) {
            if (b.getAttribute('data-mag-cat') === selectedCategory) {
              b.className =
                'px-5 py-2 rounded-full bg-primary-container text-on-primary text-label-md font-medium transition-all shadow-sm whitespace-nowrap shrink-0 cursor-pointer';
            } else {
              b.className =
                'px-5 py-2 rounded-full bg-surface-container-high text-on-surface-variant hover:bg-surface-container-highest text-label-md font-medium transition-all whitespace-nowrap shrink-0 cursor-pointer';
            }
          });
          render();
        });
      });
    }

    render();
  }

  // PAGE: ARTICLE DETAIL
  function initArticleDetailPage() {
    var root = document.getElementById('article-detail-root');
    if (!root) return;

    var articles = (window.AVAYE_DATA && window.AVAYE_DATA.articles) || [];
    var id = getQueryParam('id') || 'living-in-the-moment';
    var article =
      articles.find(function (a) {
        return a.id === id;
      }) || articles[0];

    document.title = article.title + ' - آوای درون';

    var breadcrumbCat = document.getElementById('art-breadcrumb-cat');
    var badgeCat = document.getElementById('art-category-badge');
    var readTime = document.getElementById('art-read-time');
    var titleEl = document.getElementById('art-title');
    var authorAvatar = document.getElementById('art-author-avatar');
    var authorName = document.getElementById('art-author-name');
    var authorRole = document.getElementById('art-author-role');
    var dateEl = document.getElementById('art-date');
    var featuredImg = document.getElementById('art-featured-img');
    var bodyEl = document.getElementById('art-body');
    var bioAvatar = document.getElementById('art-bio-avatar');
    var bioTitle = document.getElementById('art-bio-title');
    var bioDesc = document.getElementById('art-bio-desc');
    var bookmarkBtn = document.getElementById('art-bookmark-btn');
    var ratingStars = document.getElementById('art-rating-stars');
    var commentsCount = document.getElementById('art-comments-count');
    var commentsList = document.getElementById('art-comments-list');
    var commentForm = document.getElementById('art-comment-form');
    var relatedEl = document.getElementById('art-related-grid');

    if (breadcrumbCat) breadcrumbCat.textContent = article.category;
    if (badgeCat) badgeCat.textContent = article.category;
    if (readTime) readTime.textContent = toPersianDigits(article.readTimeMinutes) + ' دقیقه زمان مطالعه';
    if (titleEl) titleEl.textContent = article.title;
    if (authorAvatar) {
      authorAvatar.src = article.authorAvatar;
      authorAvatar.alt = article.authorName;
    }
    if (authorName) authorName.textContent = article.authorName;
    if (authorRole) authorRole.textContent = article.authorRole;
    if (dateEl) dateEl.textContent = article.date;
    if (featuredImg) {
      featuredImg.src = article.image;
      featuredImg.alt = article.title;
    }
    if (bioAvatar) {
      bioAvatar.src = article.authorAvatar;
      bioAvatar.alt = article.authorName;
    }
    if (bioTitle) bioTitle.textContent = 'درباره نویسنده: ' + article.authorName;
    if (bioDesc) bioDesc.textContent = article.authorBio;

    if (bodyEl) {
      var html =
        '<p class="lead text-body-lg font-medium leading-relaxed">' +
        escapeHtml(article.leadParagraph) +
        '</p>';
      article.sections.forEach(function (sec) {
        if (sec.heading) {
          html +=
            '<h2 class="text-headline-md font-headline-md text-primary mt-8 mb-4">' +
            escapeHtml(sec.heading) +
            '</h2>';
        }
        (sec.paragraphs || []).forEach(function (p) {
          html += '<p class="leading-relaxed">' + escapeHtml(p) + '</p>';
        });
        if (sec.blockquote) {
          html +=
            '<blockquote class="my-8 p-6 bg-surface-container-low rounded-xl border border-outline-variant/30 italic text-headline-sm font-headline-sm text-primary-container">' +
            escapeHtml(sec.blockquote) +
            '</blockquote>';
        }
        if (sec.bullets) {
          html += '<ul class="space-y-3 list-disc list-inside text-body-lg marker:text-primary pr-2">';
          sec.bullets.forEach(function (b) {
            html +=
              '<li><strong class="font-semibold">' +
              escapeHtml(b.title) +
              '</strong> ' +
              escapeHtml(b.text) +
              '</li>';
          });
          html += '</ul>';
        }
      });
      bodyEl.innerHTML = html;
    }

    function syncBookmark() {
      if (!bookmarkBtn) return;
      var saved = state.bookmarkedArticleIds.indexOf(article.id) !== -1;
      bookmarkBtn.innerHTML =
        '<span class="material-symbols-outlined text-[18px] ' +
        (saved ? 'material-symbols-filled' : '') +
        '">' +
        (saved ? 'bookmark' : 'bookmark_border') +
        '</span> ' +
        (saved ? 'ذخیره شده' : 'ذخیره مقاله');
    }

    if (bookmarkBtn) {
      bookmarkBtn.addEventListener('click', function () {
        var idx = state.bookmarkedArticleIds.indexOf(article.id);
        if (idx !== -1) {
          state.bookmarkedArticleIds.splice(idx, 1);
          showToast('مقاله از فهرست ذخیره‌شده‌ها حذف شد.');
        } else {
          state.bookmarkedArticleIds.push(article.id);
          showToast('مقاله در کتابخانه شما ذخیره شد.');
        }
        saveState();
        syncBookmark();
      });
    }

    function renderStars() {
      if (!ratingStars) return;
      var score = state.articleRatings[article.id] || 4;
      ratingStars.innerHTML = [1, 2, 3, 4, 5]
        .map(function (s) {
          return (
            '<button type="button" data-rate="' +
            s +
            '" class="cursor-pointer hover:scale-110 transition-transform"><span class="material-symbols-outlined ' +
            (s <= score ? 'material-symbols-filled' : '') +
            '">star</span></button>'
          );
        })
        .join('');
      ratingStars.querySelectorAll('[data-rate]').forEach(function (b) {
        b.addEventListener('click', function () {
          var r = Number(b.getAttribute('data-rate'));
          state.articleRatings[article.id] = r;
          saveState();
          renderStars();
          showToast('امتیاز ' + toPersianDigits(r) + ' از ۵ ثبت شد.');
        });
      });
    }

    function renderComments() {
      var list = state.articleComments[article.id] || [];
      if (commentsCount) {
        commentsCount.textContent = 'نظرات کاربران (' + toPersianDigits(list.length) + ')';
      }
      if (!commentsList) return;
      commentsList.innerHTML = list
        .map(function (c) {
          return (
            '<div class="p-5 bg-surface-container-lowest rounded-2xl border border-surface-container-high space-y-3">' +
            '  <div class="flex items-center justify-between">' +
            '    <div class="flex items-center gap-3">' +
            '      <div class="w-10 h-10 rounded-full bg-primary-container text-on-primary flex items-center justify-center font-bold text-label-lg">' +
            escapeHtml(c.authorInitial) +
            '</div>' +
            '      <div><div class="font-medium text-on-surface text-label-lg">' +
            escapeHtml(c.authorName) +
            '</div><div class="text-body-sm text-outline">' +
            escapeHtml(c.date) +
            '</div></div>' +
            '    </div>' +
            '  </div>' +
            '  <p class="text-body-md text-on-surface-variant pr-13">' +
            escapeHtml(c.text) +
            '</p>' +
            '</div>'
          );
        })
        .join('');
    }

    if (commentForm) {
      commentForm.addEventListener('submit', function (e) {
        e.preventDefault();
        var nameInp = document.getElementById('art-comment-name');
        var textInp = document.getElementById('art-comment-text');
        var n = (nameInp ? nameInp.value.trim() : '') || state.user.name;
        var t = textInp ? textInp.value.trim() : '';
        if (!t) return;
        state.articleComments[article.id] = state.articleComments[article.id] || [];
        state.articleComments[article.id].unshift({
          id: 'c-' + Date.now(),
          authorName: n,
          authorInitial: n.charAt(0) || 'ک',
          date: 'هم‌اکنون',
          text: t,
          replies: []
        });
        saveState();
        if (textInp) textInp.value = '';
        renderComments();
        showToast('دیدگاه شما با موفقیت ثبت شد.');
      });
    }

    document.querySelectorAll('[data-copy-link]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (navigator.clipboard) {
          navigator.clipboard.writeText(window.location.href).catch(function () {});
        }
        showToast('پیوند مقاله در حافظه کپی شد.');
      });
    });

    if (relatedEl) {
      var rel = articles
        .filter(function (a) {
          return a.id !== article.id;
        })
        .slice(0, 2);
      relatedEl.innerHTML = rel
        .map(function (r) {
          return (
            '<article class="bg-surface-container-lowest rounded-2xl overflow-hidden shadow-sm border border-surface-container-high hover:shadow-md transition-shadow card-hover">' +
            '  <a href="article.html?id=' +
            encodeURIComponent(r.id) +
            '" class="block w-full h-48 overflow-hidden"><img src="' +
            escapeHtml(r.image) +
            '" alt="' +
            escapeHtml(r.title) +
            '" class="w-full h-full object-cover" /></a>' +
            '  <div class="p-6 space-y-3">' +
            '    <span class="text-label-sm font-label-sm text-primary bg-primary-fixed px-2.5 py-1 rounded-full inline-block">' +
            escapeHtml(r.category) +
            '</span>' +
            '    <a href="article.html?id=' +
            encodeURIComponent(r.id) +
            '" class="block font-headline-sm text-on-surface hover:text-primary transition-colors">' +
            escapeHtml(r.title) +
            '</a>' +
            '    <p class="text-body-sm text-outline line-clamp-2">' +
            escapeHtml(r.excerpt) +
            '</p>' +
            '    <div class="flex items-center justify-between pt-2 text-body-sm text-outline"><span>' +
            toPersianDigits(r.readTimeMinutes) +
            ' دقیقه مطالعه</span><a href="article.html?id=' +
            encodeURIComponent(r.id) +
            '" class="text-primary font-medium inline-flex items-center gap-1 hover:underline">مطالعه مقاله<span class="material-symbols-outlined text-[16px]">arrow_back</span></a></div>' +
            '  </div>' +
            '</article>'
          );
        })
        .join('');
    }

    syncBookmark();
    renderStars();
    renderComments();
    setupImageFallbacks();
  }

  // PAGE: CONTACT & ABOUT FORMS + FAQ ACCORDION
  function initContactAndAboutForms() {
    document.querySelectorAll('.contact-message-form').forEach(function (form) {
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        showToast('پیام شما دریافت شد. کارشناسان ما در کمتر از ۲۴ ساعت پاسخ می‌دهند.');
        form.reset();
      });
    });

    document.querySelectorAll('[data-faq-toggle]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var targetId = btn.getAttribute('data-faq-toggle');
        var panel = document.getElementById(targetId);
        var icon = btn.querySelector('.faq-chevron');
        if (!panel) return;
        var isHidden = panel.classList.contains('hidden');
        panel.classList.toggle('hidden');
        if (icon) {
          icon.style.transform = isHidden ? 'rotate(180deg)' : 'rotate(0deg)';
        }
      });
    });
  }

  // PAGE: AUTH
  function initAuthPage() {
    var tabLogin = document.getElementById('tab-login');
    var tabRegister = document.getElementById('tab-register');
    var formLogin = document.getElementById('form-login');
    var formRegister = document.getElementById('form-register');
    if (!tabLogin || !tabRegister || !formLogin || !formRegister) return;

    function switchTab(mode) {
      if (mode === 'login') {
        tabLogin.className =
          'flex-1 py-3 text-center text-label-lg font-label-lg rounded-lg transition-all duration-300 bg-surface text-primary shadow-sm cursor-pointer';
        tabRegister.className =
          'flex-1 py-3 text-center text-label-lg font-label-lg rounded-lg transition-all duration-300 text-on-surface-variant hover:text-primary cursor-pointer';
        formLogin.classList.remove('hidden');
        formRegister.classList.add('hidden');
      } else {
        tabRegister.className =
          'flex-1 py-3 text-center text-label-lg font-label-lg rounded-lg transition-all duration-300 bg-surface text-primary shadow-sm cursor-pointer';
        tabLogin.className =
          'flex-1 py-3 text-center text-label-lg font-label-lg rounded-lg transition-all duration-300 text-on-surface-variant hover:text-primary cursor-pointer';
        formRegister.classList.remove('hidden');
        formLogin.classList.add('hidden');
      }
    }

    tabLogin.addEventListener('click', function () {
      switchTab('login');
    });
    tabRegister.addEventListener('click', function () {
      switchTab('register');
    });

    if (getQueryParam('tab') === 'register') switchTab('register');

    var otpBtn = document.getElementById('auth-otp-btn');
    if (otpBtn) {
      otpBtn.addEventListener('click', function () {
        var ident = document.getElementById('login-identifier');
        var val = ident ? ident.value.trim() : '';
        if (!val) {
          showToast('لطفاً ایمیل یا شماره موبایل را وارد کنید.', 'error');
          return;
        }
        state.isAuthenticated = true;
        state.user.emailOrPhone = val;
        saveState();
        showToast('ورود سریع با کد یک‌بار مصرف انجام شد.');
        setTimeout(function () {
          window.location.href = 'dashboard.html';
        }, 450);
      });
    }

    formLogin.addEventListener('submit', function (e) {
      e.preventDefault();
      var ident = document.getElementById('login-identifier').value.trim();
      var pass = document.getElementById('login-password').value.trim();
      if (!ident || !pass) {
        showToast('لطفاً ایمیل/موبایل و گذرواژه را وارد کنید.', 'error');
        return;
      }
      state.isAuthenticated = true;
      state.user.emailOrPhone = ident;
      saveState();
      showToast('خوش آمدید، ' + state.user.name + ' عزیز');
      setTimeout(function () {
        window.location.href = 'dashboard.html';
      }, 450);
    });

    formRegister.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = document.getElementById('reg-name').value.trim();
      var ident = document.getElementById('reg-identifier').value.trim();
      var pass = document.getElementById('reg-password').value;
      var confirm = document.getElementById('reg-confirm').value;
      var terms = document.getElementById('terms').checked;
      if (!name || !ident) {
        showToast('لطفاً نام و شماره تماس یا ایمیل را وارد کنید.', 'error');
        return;
      }
      if (pass.length < 6) {
        showToast('گذرواژه باید حداقل ۶ کاراکتر باشد.', 'error');
        return;
      }
      if (pass !== confirm) {
        showToast('گذرواژه و تکرار آن مطابقت ندارند.', 'error');
        return;
      }
      if (!terms) {
        showToast('پذیرش قوانین و مقررات الزامی است.', 'error');
        return;
      }
      state.isAuthenticated = true;
      state.user.name = name;
      state.user.emailOrPhone = ident;
      saveState();
      showToast('حساب کاربری شما با موفقیت ایجاد شد.');
      setTimeout(function () {
        window.location.href = 'dashboard.html';
      }, 450);
    });
  }

  // HOME HERO: Smooth 3D Scroll-Driven Video Scrubbing (Never Auto-Plays)
  function initHeroScrollScrub() {
    var runway = document.getElementById('hero-scroll-runway');
    var canvas = document.getElementById('hero-video-canvas');
    if (!runway || !canvas) return;

    var video = document.getElementById('hero-scrub-video');
    var blendGroup = document.getElementById('hero-blend-group');
    var card3d = document.getElementById('hero-3d-card');
    var overlay3d = document.getElementById('hero-3d-overlay');
    var textVeil = document.getElementById('hero-text-veil');
    var shine3d = document.getElementById('hero-3d-shine');
    var scrollCue = document.getElementById('hero-scroll-cue');
    var scrollCueMobile = document.getElementById('hero-scroll-cue-mobile');
    var progressBar = document.getElementById('hero-progress-bar');

    if (video) {
      video.pause();
      video.removeAttribute('autoplay');
    }

    var ctx = canvas.getContext('2d', { alpha: false });
    var SHEET_COUNT = 8;
    var COLS = 6;
    var TILE_W = 640;
    var TILE_H = 360;
    var PER_SHEET = 30;
    var START_FRAME = 0;
    var END_FRAME = 232;
    var TOTAL_STEPS = END_FRAME - START_FRAME;

    var sheets = new Array(SHEET_COUNT);
    var sheetLoaded = new Array(SHEET_COUNT);
    var failedSheets = 0;
    var usingVideoFallback = false;

    var targetProgress = 0;
    var smoothProgress = 0;
    var targetMouseX = 0;
    var targetMouseY = 0;
    var smoothMouseX = 0;
    var smoothMouseY = 0;
    var lastDrawnFrame = -1;
    var forceRedraw = false;
    var rafId = null;
    var lastTick = performance.now();

    var reducedMotion =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function computeScrollProgress() {
      var rect = runway.getBoundingClientRect();
      var stickyEl = runway.firstElementChild;
      var stickyTop = stickyEl ? parseFloat(getComputedStyle(stickyEl).top) || 73 : 73;
      var stickyHeight = stickyEl ? stickyEl.offsetHeight : window.innerHeight - stickyTop;
      var scrollable = Math.max(1, runway.offsetHeight - stickyHeight);
      return Math.max(0, Math.min(1, (stickyTop - rect.top) / scrollable));
    }

    function drawFrame(frameIdx) {
      if (!ctx || usingVideoFallback) return false;
      var clamped = Math.max(START_FRAME, Math.min(END_FRAME, frameIdx));
      var sheetIdx = Math.floor(clamped / PER_SHEET);
      var img = sheets[sheetIdx];

      if (!img || !sheetLoaded[sheetIdx]) {
        // Look backward then forward for any already-decoded sheet so scrubbing never flashes blank
        var foundSheet = -1;
        for (var offset = 1; offset < SHEET_COUNT; offset++) {
          if (sheetIdx - offset >= 0 && sheetLoaded[sheetIdx - offset]) {
            foundSheet = sheetIdx - offset;
            clamped = foundSheet * PER_SHEET + (PER_SHEET - 1);
            break;
          }
          if (sheetIdx + offset < SHEET_COUNT && sheetLoaded[sheetIdx + offset]) {
            foundSheet = sheetIdx + offset;
            clamped = Math.max(START_FRAME, foundSheet * PER_SHEET);
            break;
          }
        }
        if (foundSheet === -1) return false;
        sheetIdx = foundSheet;
        img = sheets[sheetIdx];
      }

      var localIdx = clamped % PER_SHEET;
      var col = localIdx % COLS;
      var row = Math.floor(localIdx / COLS);

      ctx.drawImage(
        img,
        col * TILE_W,
        row * TILE_H,
        TILE_W,
        TILE_H,
        0,
        0,
        canvas.width,
        canvas.height
      );
      return true;
    }

    function enableVideoFallback() {
      if (usingVideoFallback || !video) return;
      usingVideoFallback = true;
      video.preload = 'auto';
      video.pause();
      video.classList.remove('opacity-0');
      canvas.classList.add('opacity-0');
    }

    function loadSheet(index) {
      var img = new Image();
      img.decoding = 'async';
      var num = index + 1;
      var padded = num < 10 ? '0' + num : String(num);
      img.src = 'assets/aistudio/hero-sheets/sheet_' + padded + '.webp';

      img.onload = function () {
        var markReady = function () {
          sheets[index] = img;
          sheetLoaded[index] = true;
          forceRedraw = true;
          if (index === 0 && lastDrawnFrame === -1) {
            drawFrame(START_FRAME);
            lastDrawnFrame = START_FRAME;
          }
          scheduleTick();
        };
        if (typeof img.decode === 'function') {
          img.decode().then(markReady).catch(markReady);
        } else {
          markReady();
        }
      };

      img.onerror = function () {
        failedSheets += 1;
        if (failedSheets >= SHEET_COUNT) {
          enableVideoFallback();
        }
      };
    }

    // Load first sheet immediately for instant initial frame, then remaining sheets in parallel
    loadSheet(0);
    for (var s = 1; s < SHEET_COUNT; s++) {
      loadSheet(s);
    }

    function smoothstep(edge0, edge1, x) {
      var t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
      return t * t * (3 - 2 * t);
    }

    function apply3DTransforms(p, mx, my) {
      if (progressBar) {
        progressBar.style.width = (p * 100).toFixed(2) + '%';
      }
      var cueOpacity = Math.max(0, Math.min(1, 1 - p / 0.08)).toFixed(3);
      if (scrollCue) {
        scrollCue.style.opacity = cueOpacity;
      }
      if (scrollCueMobile) {
        scrollCueMobile.style.opacity = cueOpacity;
      }

      // Show hero text clearly at start (0..0.12) and end (0.84..1.0), fade out cleanly when leaves sweep across (0.26..0.68)
      var fadeOut = 1 - smoothstep(0.12, 0.26, p);
      var fadeIn = smoothstep(0.68, 0.84, p);
      var textAlpha = Math.max(0, Math.min(1, fadeOut + fadeIn));

      if (overlay3d) {
        overlay3d.style.opacity = textAlpha.toFixed(3);
        overlay3d.style.pointerEvents = textAlpha > 0.15 ? 'auto' : 'none';
      }
      if (textVeil) {
        textVeil.style.opacity = (0.12 + textAlpha * 0.88).toFixed(3);
      }

      if (reducedMotion || !card3d) return;

      // Keep outer frame 100% level and flush edge-to-edge (zero tilt/slant)
      card3d.style.transform = 'none';

      // Internal 3D dolly-zoom + subtle depth shift strictly inside bleed margin so edges never separate
      var arc = Math.sin(p * Math.PI);
      var hoverActivity = Math.max(Math.abs(mx), Math.abs(my));
      var layerScale = 1 + arc * 0.08 + hoverActivity * 0.025;
      var maxShift = (layerScale - 1) * 180;
      var layerShiftX = Math.max(-maxShift, Math.min(maxShift, mx * -10));
      var layerShiftY = Math.max(-maxShift, Math.min(maxShift, my * -8));
      var layerTransform =
        'translate3d(' +
        layerShiftX.toFixed(2) +
        'px, ' +
        layerShiftY.toFixed(2) +
        'px, 0px) scale(' +
        layerScale.toFixed(4) +
        ')';
      if (blendGroup) {
        blendGroup.style.transform = layerTransform;
      } else {
        canvas.style.transform = layerTransform;
        if (video && usingVideoFallback) {
          video.style.transform = layerTransform;
        }
      }

      // Elevated foreground Z-depth layer on desktop RTL text, gently receding as it dissolves into the leaves
      if (overlay3d) {
        if (window.innerWidth >= 768) {
          var textX = mx * 8;
          var textY = my * 6 + arc * -8;
          var textZ = textAlpha * 32 - (1 - textAlpha) * 20;
          var textScale = 0.95 + textAlpha * 0.05;
          overlay3d.style.transform =
            'translate3d(' +
            textX.toFixed(2) +
            'px, ' +
            textY.toFixed(2) +
            'px, ' +
            textZ.toFixed(2) +
            'px) scale(' +
            textScale.toFixed(4) +
            ')';
        } else {
          overlay3d.style.transform = 'none';
        }
      }

      if (shine3d) {
        shine3d.style.opacity = (0.3 + arc * 0.45).toFixed(3);
        shine3d.style.transform =
          'translate3d(' + (mx * 20 + arc * 14).toFixed(1) + 'px, ' + (my * 12).toFixed(1) + 'px, 0px)';
      }
    }

    function tick(now) {
      rafId = null;
      var dt = Math.min(0.05, Math.max(0.001, (now - lastTick) / 1000));
      lastTick = now;

      // Exponential smoothing makes stepped mouse-wheel scrolling silky smooth at any refresh rate
      var lerpFactor = 1 - Math.exp(-13 * dt);
      smoothProgress += (targetProgress - smoothProgress) * lerpFactor;
      smoothMouseX += (targetMouseX - smoothMouseX) * (1 - Math.exp(-8 * dt));
      smoothMouseY += (targetMouseY - smoothMouseY) * (1 - Math.exp(-8 * dt));

      if (Math.abs(targetProgress - smoothProgress) < 0.00015) {
        smoothProgress = targetProgress;
      }
      if (Math.abs(targetMouseX - smoothMouseX) < 0.0005) smoothMouseX = targetMouseX;
      if (Math.abs(targetMouseY - smoothMouseY) < 0.0005) smoothMouseY = targetMouseY;

      var targetFrame = Math.round(START_FRAME + smoothProgress * TOTAL_STEPS);
      if (usingVideoFallback && video && video.readyState >= 1 && video.duration) {
        var seekTarget = smoothProgress * Math.max(0.1, video.duration - 0.45);
        if (Math.abs(video.currentTime - seekTarget) > 0.015) {
          video.currentTime = seekTarget;
        }
      } else if (targetFrame !== lastDrawnFrame || forceRedraw) {
        if (drawFrame(targetFrame)) {
          lastDrawnFrame = targetFrame;
          forceRedraw = false;
        }
      }

      apply3DTransforms(smoothProgress, smoothMouseX, smoothMouseY);

      var needsMoreFrames =
        Math.abs(targetProgress - smoothProgress) > 0.00015 ||
        Math.abs(targetMouseX - smoothMouseX) > 0.0005 ||
        Math.abs(targetMouseY - smoothMouseY) > 0.0005 ||
        forceRedraw;

      if (needsMoreFrames) {
        scheduleTick();
      }
    }

    function scheduleTick() {
      if (rafId !== null) return;
      lastTick = performance.now();
      rafId = window.requestAnimationFrame(tick);
    }

    function onScroll() {
      targetProgress = computeScrollProgress();
      scheduleTick();
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    if (card3d && !reducedMotion) {
      card3d.addEventListener(
        'pointermove',
        function (e) {
          if (e.pointerType === 'touch') return;
          var r = card3d.getBoundingClientRect();
          if (!r.width || !r.height) return;
          targetMouseX = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width - 0.5) * 2));
          targetMouseY = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height - 0.5) * 2));
          scheduleTick();
        },
        { passive: true }
      );
      card3d.addEventListener('pointerleave', function () {
        targetMouseX = 0;
        targetMouseY = 0;
        scheduleTick();
      });
    }

    // Sync initial state on page load without waiting for scroll
    targetProgress = computeScrollProgress();
    smoothProgress = targetProgress;
    apply3DTransforms(smoothProgress, 0, 0);
    scheduleTick();
  }

  // HOME: Why Avaye Daroon 3D Sanctuary Parallax & Card Tilt
  function initWhyAvaye3D() {
    var section = document.getElementById('why-avaye');
    if (!section) return;

    var bgParallax = document.getElementById('why-bg-parallax');
    var spotlight = document.getElementById('why-spotlight');
    var cards = section.querySelectorAll('[data-why-tilt]');

    var reducedMotion =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) return;

    var pointerX = 0;
    var pointerY = 0;
    var scrollRaf = null;

    function updateParallax() {
      scrollRaf = null;
      if (!bgParallax) return;
      var rect = section.getBoundingClientRect();
      var vh = window.innerHeight || 800;
      if (rect.bottom < -120 || rect.top > vh + 120) return;

      var progress = Math.max(0, Math.min(1, (vh - rect.top) / (vh + rect.height)));
      var translateY = (progress - 0.5) * -52 + pointerY * -10;
      var translateX = pointerX * -14;
      var scale = 1.14 + Math.sin(progress * Math.PI) * 0.04;

      bgParallax.style.transform =
        'translate3d(' +
        translateX.toFixed(2) +
        'px, ' +
        translateY.toFixed(2) +
        'px, 0px) scale(' +
        scale.toFixed(4) +
        ')';
    }

    function scheduleParallax() {
      if (scrollRaf !== null) return;
      scrollRaf = window.requestAnimationFrame(updateParallax);
    }

    window.addEventListener('scroll', scheduleParallax, { passive: true });
    window.addEventListener('resize', scheduleParallax, { passive: true });
    scheduleParallax();

    section.addEventListener(
      'pointermove',
      function (e) {
        if (e.pointerType === 'touch') return;
        var rect = section.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        var relX = ((e.clientX - rect.left) / rect.width) * 100;
        var relY = ((e.clientY - rect.top) / rect.height) * 100;
        pointerX = (relX / 100 - 0.5) * 2;
        pointerY = (relY / 100 - 0.5) * 2;

        if (spotlight) {
          spotlight.style.setProperty('--why-sx', relX.toFixed(1) + '%');
          spotlight.style.setProperty('--why-sy', relY.toFixed(1) + '%');
        }
        scheduleParallax();
      },
      { passive: true }
    );

    section.addEventListener('pointerleave', function () {
      pointerX = 0;
      pointerY = 0;
      scheduleParallax();
    });

    cards.forEach(function (card) {
      card.addEventListener(
        'pointermove',
        function (e) {
          if (e.pointerType === 'touch') return;
          var r = card.getBoundingClientRect();
          if (!r.width || !r.height) return;
          var x = (e.clientX - r.left) / r.width;
          var y = (e.clientY - r.top) / r.height;
          var rotY = (x - 0.5) * 14;
          var rotX = (0.5 - y) * 12;

          card.style.setProperty('--gx', (x * 100).toFixed(1) + '%');
          card.style.setProperty('--gy', (y * 100).toFixed(1) + '%');
          card.style.transform =
            'translate3d(0px, -6px, 12px) rotateX(' +
            rotX.toFixed(2) +
            'deg) rotateY(' +
            rotY.toFixed(2) +
            'deg)';
        },
        { passive: true }
      );

      card.addEventListener('pointerleave', function () {
        card.style.transform = '';
      });
    });
  }

  // HOME: Scroll-Driven + Beside-Mouse 3D Botanical Leaf (Pauses When Stopped)
  function initFloatingScrollLeaf() {
    var stage = document.getElementById('floating-leaf-stage');
    var leafEl = document.getElementById('floating-scroll-leaf');
    var runway = document.getElementById('hero-scroll-runway');
    if (!stage || !leafEl || !runway) return;

    var leafImg = leafEl.querySelector('img');
    var reducedMotion =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) return;

    var coursesSec = document.getElementById('courses');
    var pathSec = document.getElementById('path');
    var whySec = document.getElementById('why-avaye');
    var aboutSec = document.getElementById('about');
    var blogSec = document.getElementById('blog');
    var footerEl = document.querySelector('footer');

    var waypoints = [];
    var targetY = window.scrollY || window.pageYOffset || 0;
    var smoothY = targetY;

    var targetMouseX = (window.innerWidth || 1280) * 0.15;
    var targetMouseY = (window.innerHeight || 800) * 0.65;
    var smoothMouseX = targetMouseX;
    var smoothMouseY = targetMouseY;
    var targetPointerBlend = 0;
    var pointerBlend = 0;

    var rafId = null;
    var lastTime = performance.now();

    function smoothstep(t) {
      var c = Math.max(0, Math.min(1, t));
      return c * c * (3 - 2 * c);
    }

    function lerp(a, b, t) {
      return a + (b - a) * t;
    }

    function getDocTop(el) {
      if (!el) return 0;
      return el.getBoundingClientRect().top + (window.scrollY || window.pageYOffset || 0);
    }

    function recomputeWaypoints() {
      var vh = window.innerHeight || 800;
      var maxScroll = Math.max(
        vh,
        (document.documentElement.scrollHeight || document.body.scrollHeight) - vh
      );

      var heroTop = getDocTop(runway);
      var heroEnd = heroTop + runway.offsetHeight - vh * 0.85;
      var coursesY = coursesSec ? getDocTop(coursesSec) - vh * 0.18 : heroEnd + vh * 0.65;
      var pathY = pathSec ? getDocTop(pathSec) - vh * 0.22 : coursesY + vh * 0.85;
      var whyY = whySec ? getDocTop(whySec) - vh * 0.22 : pathY + vh * 0.85;
      var aboutY = aboutSec ? getDocTop(aboutSec) - vh * 0.22 : whyY + vh * 0.9;
      var blogY = blogSec ? getDocTop(blogSec) - vh * 0.22 : aboutY + vh * 1.25;
      var testimonialsY = lerp(aboutY, blogY, 0.52);
      var footerY = footerEl ? Math.min(maxScroll, getDocTop(footerEl) - vh * 0.55) : maxScroll;

      var entryStart = Math.max(0, heroEnd - vh * 0.35);
      waypoints = [
        { y: entryStart, x: 0.04, yp: 0.86, rx: 30, ry: -48, rz: -34, sc: 0.62, op: 0 },
        { y: Math.max(entryStart + 60, heroEnd), x: 0.03, yp: 0.72, rx: 14, ry: -24, rz: -18, sc: 0.88, op: 0.96 },
        { y: Math.max(heroEnd + 80, coursesY), x: 0.97, yp: 0.24, rx: -18, ry: 34, rz: 24, sc: 0.96, op: 0.98 },
        { y: Math.max(coursesY + 80, pathY), x: 0.03, yp: 0.52, rx: 22, ry: -38, rz: -28, sc: 1.04, op: 1.0 },
        { y: Math.max(pathY + 80, whyY), x: 0.97, yp: 0.22, rx: -20, ry: 28, rz: 32, sc: 0.94, op: 0.98 },
        { y: Math.max(whyY + 80, aboutY), x: 0.03, yp: 0.68, rx: 16, ry: -26, rz: -16, sc: 0.98, op: 0.98 },
        { y: Math.max(aboutY + 80, testimonialsY), x: 0.96, yp: 0.44, rx: -14, ry: 24, rz: 22, sc: 0.92, op: 0.96 },
        { y: Math.max(testimonialsY + 80, blogY), x: 0.04, yp: 0.64, rx: 18, ry: -28, rz: -20, sc: 0.94, op: 0.94 },
        { y: Math.max(blogY + 80, footerY), x: 0.94, yp: 0.78, rx: 8, ry: 16, rz: 10, sc: 0.84, op: 0.78 }
      ];
    }

    function samplePath(scrollPos) {
      if (!waypoints.length) return null;
      if (scrollPos <= waypoints[0].y) return Object.assign({ z: 0 }, waypoints[0]);
      var last = waypoints[waypoints.length - 1];
      if (scrollPos >= last.y) return Object.assign({ z: 0 }, last);

      for (var i = 0; i < waypoints.length - 1; i++) {
        var a = waypoints[i];
        var b = waypoints[i + 1];
        if (scrollPos >= a.y && scrollPos <= b.y) {
          var rawT = (scrollPos - a.y) / Math.max(1, b.y - a.y);
          var t = smoothstep(rawT);
          var arc = Math.sin(t * Math.PI);
          var dir = b.x >= a.x ? 1 : -1;

          return {
            x: lerp(a.x, b.x, t),
            yp: lerp(a.yp, b.yp, t) - arc * 0.07,
            rx: lerp(a.rx, b.rx, t) + arc * 12 * dir,
            ry: lerp(a.ry, b.ry, t) + arc * 26 * dir,
            rz: lerp(a.rz, b.rz, t) + arc * 14 * dir,
            sc: lerp(a.sc, b.sc, t) + arc * 0.14,
            op: lerp(a.op, b.op, t),
            z: arc * 95
          };
        }
      }
      return Object.assign({ z: 0 }, last);
    }

    function renderLeaf(scrollPos, scrollVel, mouseVelX, mouseVelY) {
      var pose = samplePath(scrollPos);
      if (!pose) return;

      if (pose.op <= 0.01) {
        leafEl.style.opacity = '0';
        return;
      }

      var vw = window.innerWidth || 1280;
      var vh = window.innerHeight || 800;
      var leafW = leafEl.offsetWidth || 120;
      var leafH = leafEl.offsetHeight || Math.round(leafW * 1.33);

      var padX = vw < 640 ? 6 : 16;
      var minX = padX;
      var maxX = Math.max(minX, vw - leafW - padX);
      var minY = 82;
      var maxY = Math.max(minY, vh - leafH - 16);

      var scrollX = minX + (maxX - minX) * pose.x;
      var scrollY = minY + (maxY - minY) * Math.max(0, Math.min(1, pose.yp));

      // Sleek beside-cursor companion offset (never covers cursor tip or clicks)
      var activeScale = pose.sc * lerp(1, 0.72, pointerBlend);
      var visualW = leafW * activeScale;
      var visualH = leafH * activeScale;
      var sideGap = 24;
      var placeOnLeft = smoothMouseX > visualW + 44;
      var cursorX = placeOnLeft
        ? smoothMouseX - leafW * 0.5 - visualW * 0.5 - sideGap
        : smoothMouseX - leafW * 0.5 + visualW * 0.5 + sideGap;
      // Add gentle orbital scroll sway around the cursor purely driven by scroll position
      cursorX += Math.sin(scrollPos * 0.0065) * 14 * pointerBlend;
      var cursorY = smoothMouseY - leafH * 0.4 + Math.cos(scrollPos * 0.0085) * 12 * pointerBlend;

      cursorX = Math.max(minX, Math.min(maxX, cursorX));
      cursorY = Math.max(minY, Math.min(maxY, cursorY));

      var xPx = lerp(scrollX, cursorX, pointerBlend);
      var yPx = lerp(scrollY, cursorY, pointerBlend);

      // Subtle aerodynamic bank from active scroll velocity + mouse movement (0 when stopped)
      var scrollBank = Math.max(-18, Math.min(18, scrollVel * 0.045));
      var mxBank = Math.max(-20, Math.min(20, mouseVelX * 0.55));
      var myBank = Math.max(-18, Math.min(18, mouseVelY * 0.5));

      var rx = pose.rx + scrollBank * 0.7 - myBank;
      var ry = pose.ry + scrollBank * 0.9 + mxBank;
      var rz = pose.rz + scrollBank * 0.55 + mxBank * 0.4;

      leafEl.style.opacity = pose.op.toFixed(3);
      leafEl.style.transform =
        'translate3d(' +
        xPx.toFixed(1) +
        'px, ' +
        yPx.toFixed(1) +
        'px, ' +
        pose.z.toFixed(1) +
        'px) rotateX(' +
        rx.toFixed(2) +
        'deg) rotateY(' +
        ry.toFixed(2) +
        'deg) rotateZ(' +
        rz.toFixed(2) +
        'deg) scale(' +
        activeScale.toFixed(4) +
        ')';

      if (leafImg) {
        var shadowX = -ry * 0.32;
        var shadowY = 18 + pose.z * 0.18;
        var shadowBlur = 20 + pose.z * 0.16;
        leafImg.style.filter =
          'drop-shadow(' +
          shadowX.toFixed(1) +
          'px ' +
          shadowY.toFixed(1) +
          'px ' +
          shadowBlur.toFixed(1) +
          'px rgba(14, 37, 29, 0.24))';
      }
    }

    function tick(now) {
      rafId = null;
      var dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      var prevY = smoothY;
      var prevMX = smoothMouseX;
      var prevMY = smoothMouseY;

      var scrollFactor = 1 - Math.exp(-11 * dt);
      var mouseFactor = 1 - Math.exp(-10 * dt);
      var blendFactor = 1 - Math.exp(-7 * dt);

      smoothY += (targetY - smoothY) * scrollFactor;
      smoothMouseX += (targetMouseX - smoothMouseX) * mouseFactor;
      smoothMouseY += (targetMouseY - smoothMouseY) * mouseFactor;
      pointerBlend += (targetPointerBlend - pointerBlend) * blendFactor;

      if (Math.abs(targetY - smoothY) < 0.2) smoothY = targetY;
      if (Math.abs(targetMouseX - smoothMouseX) < 0.25) smoothMouseX = targetMouseX;
      if (Math.abs(targetMouseY - smoothMouseY) < 0.25) smoothMouseY = targetMouseY;
      if (Math.abs(targetPointerBlend - pointerBlend) < 0.002) pointerBlend = targetPointerBlend;

      var frameScale = Math.max(1, dt * 60);
      var scrollVel = smoothY === targetY ? 0 : (targetY - prevY) / frameScale;
      var mouseVelX = smoothMouseX === targetMouseX ? 0 : (targetMouseX - prevMX) / frameScale;
      var mouseVelY = smoothMouseY === targetMouseY ? 0 : (targetMouseY - prevMY) / frameScale;

      renderLeaf(smoothY, scrollVel, mouseVelX, mouseVelY);

      var needsTick =
        smoothY !== targetY ||
        smoothMouseX !== targetMouseX ||
        smoothMouseY !== targetMouseY ||
        pointerBlend !== targetPointerBlend;

      if (needsTick) {
        scheduleTick();
      }
    }

    function scheduleTick() {
      if (rafId !== null) return;
      lastTime = performance.now();
      rafId = window.requestAnimationFrame(tick);
    }

    function onScroll() {
      targetY = window.scrollY || window.pageYOffset || 0;
      scheduleTick();
    }

    function onPointerMove(e) {
      if (e.pointerType && e.pointerType !== 'mouse') return;
      targetMouseX = e.clientX;
      targetMouseY = e.clientY;
      if (targetPointerBlend === 0) {
        // Snap initial cursor coords smoothly when mouse first enters viewport
        smoothMouseX = targetMouseX;
        smoothMouseY = targetMouseY;
      }
      targetPointerBlend = 1;
      scheduleTick();
    }

    function onPointerLeave() {
      targetPointerBlend = 0;
      scheduleTick();
    }

    function onResize() {
      recomputeWaypoints();
      targetY = window.scrollY || window.pageYOffset || 0;
      smoothY = targetY;
      renderLeaf(smoothY, 0, 0, 0);
    }

    recomputeWaypoints();
    renderLeaf(smoothY, 0, 0, 0);

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('mouseleave', onPointerLeave, { passive: true });
    window.addEventListener('blur', onPointerLeave, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });
    window.addEventListener('load', onResize, { passive: true });
  }

  document.addEventListener('DOMContentLoaded', function () {
    setupMobileMenu();
    syncHeaderAuthUI();
    setupNewsletterForms();
    setupImageFallbacks();
    setupRevealAnimations();
    setupTelegramButtons();
    initHeroScrollScrub();
    initWhyAvaye3D();
    initFloatingScrollLeaf();

    initCoursesPage();
    initCourseDetailPage();
    initDashboardPage();
    initMagazinePage();
    initArticleDetailPage();
    initContactAndAboutForms();
    initAuthPage();
  });
})();
