(function () {
  'use strict';

  var SUPABASE_URL = 'https://ychvrjutggdckfzldvsa.supabase.co';
  var SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InljaHZyanV0Z2dkY2tmemxkdnNhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODU1MDE3MDgsImV4cCI6MjEwMTA3NzcwOH0.N3asFx0Nb_QjB2FJVmoqKYd85PVmvNN0Aggi6BuhELs';
  var PROFILE_FIELDS = 'id,generated_username,full_name,username,website,avatar_url,role,bio,location,skills,verified,rating,total_completed';
  var LEGACY_PROFILE_FIELDS = 'id,full_name,username,website,avatar_url,role,bio,location,skills,verified,rating,total_completed';
  var PLAY_STORE_URL = 'https://play.google.com/store/apps/details?id=com.Allrounder.App';
  var UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

  var elements = {
    state: document.getElementById('profile-state'),
    error: document.getElementById('profile-error'),
    errorTitle: document.getElementById('error-title'),
    errorMessage: document.getElementById('error-message'),
    content: document.getElementById('profile-content'),
    name: document.getElementById('profile-name'),
    avatar: document.getElementById('profile-avatar'),
    initials: document.getElementById('profile-initials'),
    handle: document.getElementById('profile-handle'),
    role: document.getElementById('profile-role'),
    location: document.getElementById('profile-location'),
    verified: document.getElementById('verified-badge'),
    openApp: document.getElementById('open-app'),
    rating: document.getElementById('profile-rating'),
    ratingLabel: document.getElementById('rating-label'),
    completed: document.getElementById('completed-count'),
    about: document.getElementById('about-card'),
    bio: document.getElementById('profile-bio'),
    website: document.getElementById('profile-website'),
    skills: document.getElementById('skills-card'),
    skillsList: document.getElementById('skills-list'),
    reviews: document.getElementById('reviews-card'),
    reviewsList: document.getElementById('reviews-list'),
    reviewCount: document.getElementById('review-count'),
    copyLink: document.getElementById('copy-link'),
    copyStatus: document.getElementById('copy-status'),
  };

  function showError(title, message) {
    elements.state.hidden = true;
    elements.content.hidden = true;
    elements.error.hidden = false;
    elements.errorTitle.textContent = title;
    elements.errorMessage.textContent = message;
    document.title = title + ' | AllRounder';
  }

  function initialsFor(name) {
    var parts = (name || 'AllRounder').trim().split(/\s+/).filter(Boolean);
    return parts.length > 1
      ? (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
      : parts[0].slice(0, 2).toUpperCase();
  }

  function safeHttpsUrl(value) {
    if (!value || typeof value !== 'string') return null;
    try {
      var url = new URL(/^https?:\/\//i.test(value) ? value : 'https://' + value);
      return url.protocol === 'https:' || url.protocol === 'http:' ? url.href : null;
    } catch (error) {
      return null;
    }
  }

  async function fetchJson(resource) {
    var response = await fetch(SUPABASE_URL + '/rest/v1/' + resource, {
      headers: {
        apikey: SUPABASE_ANON_KEY,
        Authorization: 'Bearer ' + SUPABASE_ANON_KEY,
        Accept: 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error('Supabase request failed with status ' + response.status);
    }

    return response.json();
  }

  function setAvatar(image, fallback, url, name) {
    fallback.textContent = initialsFor(name);
    var safeUrl = safeHttpsUrl(url);
    if (!safeUrl) return;

    image.alt = name + ' profile photo';
    image.src = safeUrl;
    image.hidden = false;
    fallback.hidden = true;
    image.addEventListener('error', function () {
      image.hidden = true;
      fallback.hidden = false;
    }, { once: true });
  }

  function renderSkills(skills) {
    if (!Array.isArray(skills)) return;
    var visibleSkills = skills.filter(function (skill) {
      return typeof skill === 'string' && skill.trim();
    });
    if (!visibleSkills.length) return;

    visibleSkills.forEach(function (skill) {
      var item = document.createElement('li');
      item.textContent = skill.trim();
      elements.skillsList.appendChild(item);
    });
    elements.skills.hidden = false;
  }

  function formatDate(value) {
    var date = new Date(value);
    if (Number.isNaN(date.getTime())) return '';
    return new Intl.DateTimeFormat(undefined, { month: 'short', year: 'numeric' }).format(date);
  }

  function renderReviews(reviews) {
    elements.reviews.hidden = false;
    elements.reviewCount.textContent = reviews.length
      ? reviews.length + (reviews.length === 1 ? ' review' : ' reviews')
      : '';

    if (!reviews.length) {
      var empty = document.createElement('p');
      empty.className = 'no-reviews';
      empty.textContent = 'No public reviews yet.';
      elements.reviewsList.appendChild(empty);
      return;
    }

    reviews.forEach(function (review) {
      var item = document.createElement('article');
      item.className = 'review-item';

      var top = document.createElement('div');
      top.className = 'review-top';

      var fallback = document.createElement('span');
      fallback.className = 'review-avatar review-avatar-fallback';
      fallback.textContent = initialsFor(review.reviewer && review.reviewer.full_name);

      var reviewerImageUrl = safeHttpsUrl(review.reviewer && review.reviewer.avatar_url);
      if (reviewerImageUrl) {
        var image = document.createElement('img');
        image.className = 'review-avatar';
        image.alt = '';
        image.loading = 'lazy';
        image.src = reviewerImageUrl;
        image.addEventListener('error', function () {
          image.replaceWith(fallback);
        }, { once: true });
        top.appendChild(image);
      } else {
        top.appendChild(fallback);
      }

      var author = document.createElement('div');
      author.className = 'review-author';
      var authorName = document.createElement('strong');
      authorName.textContent = (review.reviewer && review.reviewer.full_name) || 'AllRounder member';
      var meta = document.createElement('span');
      meta.className = 'review-meta';
      var task = review.task && (review.task.title || review.task.category);
      meta.textContent = [task, formatDate(review.created_at)].filter(Boolean).join(' · ');
      author.append(authorName, meta);

      var stars = document.createElement('span');
      stars.className = 'review-stars';
      stars.setAttribute('aria-label', Number(review.rating) + ' out of 5 stars');
      stars.textContent = '★'.repeat(Math.max(0, Math.min(5, Math.round(Number(review.rating) || 0))));
      top.append(author, stars);
      item.appendChild(top);

      if (typeof review.comment === 'string' && review.comment.trim()) {
        var comment = document.createElement('p');
        comment.className = 'review-comment';
        comment.textContent = review.comment;
        item.appendChild(comment);
      }

      elements.reviewsList.appendChild(item);
    });
  }

  function renderProfile(profile) {
    var name = (profile.full_name || '').trim() || 'AllRounder member';
    elements.name.textContent = name;
    setAvatar(elements.avatar, elements.initials, profile.avatar_url, name);

    if (profile.username) {
      elements.handle.textContent = '@' + String(profile.username).replace(/^@/, '');
      elements.handle.hidden = false;
    }

    if (profile.role) {
      elements.role.textContent = String(profile.role)
        .replace(/[_-]+/g, ' ')
        .replace(/\b\w/g, function (letter) { return letter.toUpperCase(); });
      elements.role.hidden = false;
    }

    if (profile.location) {
      elements.location.textContent = '⌖ ' + profile.location;
      elements.location.hidden = false;
    }

    elements.verified.hidden = profile.verified !== true;
    var rating = Number(profile.rating);
    elements.rating.textContent = Number.isFinite(rating) && rating > 0
      ? Math.min(5, rating).toFixed(1)
      : '—';
    elements.ratingLabel.textContent = Number.isFinite(rating) && rating > 0
      ? 'Rating'
      : 'No ratings yet';
    elements.completed.textContent = Number.isFinite(Number(profile.total_completed))
      ? String(Math.max(0, Number(profile.total_completed)))
      : '0';

    if (typeof profile.bio === 'string' && profile.bio.trim()) {
      elements.bio.textContent = profile.bio.trim();
      elements.about.hidden = false;
    }

    var websiteUrl = safeHttpsUrl(profile.website);
    if (websiteUrl) {
      elements.website.href = websiteUrl;
      elements.website.textContent = websiteUrl.replace(/^https?:\/\//, '').replace(/\/$/, '');
      elements.website.hidden = false;
      elements.about.hidden = false;
    }

    renderSkills(profile.skills);

    var profileSlug = profile.generated_username || profile.id;
    var profileUrl = window.location.origin + '/profile/' + encodeURIComponent(profileSlug);
    elements.openApp.href =
      'intent://allrounderapp.com/profile/' + encodeURIComponent(profileSlug) +
      '#Intent;scheme=https;package=com.Allrounder.App;S.browser_fallback_url=' +
      encodeURIComponent(PLAY_STORE_URL) + ';end';
    if (!/Android/i.test(window.navigator.userAgent)) {
      elements.openApp.href = PLAY_STORE_URL;
    }

    if (window.location.pathname === '/profile.html') {
      window.history.replaceState(null, '', '/profile/' + encodeURIComponent(profileSlug));
    }

    document.title = name + ' | AllRounder';
    var description = (profile.bio || 'View this public AllRounder profile and reviews.').slice(0, 155);
    document.querySelector('meta[name="description"]').setAttribute('content', description);
    document.querySelector('meta[property="og:title"]').setAttribute('content', name + ' | AllRounder');
    document.querySelector('meta[property="og:description"]').setAttribute('content', description);
    if (safeHttpsUrl(profile.avatar_url)) {
      document.querySelector('meta[property="og:image"]').setAttribute('content', profile.avatar_url);
    }

    elements.copyLink.addEventListener('click', async function () {
      try {
        await navigator.clipboard.writeText(profileUrl);
        elements.copyStatus.textContent = 'Link copied';
      } catch (error) {
        elements.copyStatus.textContent = 'Copy this page URL from your browser.';
      }
      window.setTimeout(function () { elements.copyStatus.textContent = ''; }, 2500);
    });

    elements.state.hidden = true;
    elements.error.hidden = true;
    elements.content.hidden = false;
  }

  async function loadProfile() {
    document.getElementById('current-year').textContent = String(new Date().getFullYear());
    var searchParams = new URLSearchParams(window.location.search);
    var profileId = searchParams.get('id');
    var profileUsername = searchParams.get('username');
    var pathIdentifier = window.location.pathname.split('/').filter(Boolean).pop();
    profileUsername = profileUsername || (!profileId ? pathIdentifier : null);

    if ((!profileId && !profileUsername) ||
        (profileId && !UUID_PATTERN.test(profileId)) ||
        (profileUsername && (profileUsername.length > 128 || /[\/\u0000-\u001f]/.test(profileUsername)))) {
      showError('Invalid profile link', 'This link does not contain a valid profile username.');
      return;
    }

    var profileQuery = new URLSearchParams();
    profileQuery.set('select', profileUsername ? PROFILE_FIELDS : LEGACY_PROFILE_FIELDS);
    profileQuery.set(profileUsername ? 'generated_username' : 'id',
      'eq.' + (profileUsername || profileId));
    profileQuery.set('limit', '1');
    var profileResource = 'profiles?' + profileQuery.toString();

    try {
      var profiles = await fetchJson(profileResource);
      if (!Array.isArray(profiles) || !profiles.length) {
        showError('Profile not found', 'This profile may have been removed or is not available.');
        return;
      }

      var profile = profiles[0];
      renderProfile(profile);

      var reviewsResource = 'reviews?select=' +
        encodeURIComponent('rating,comment,created_at,reviewer:reviewer_id(full_name,avatar_url),task:task_id(title,category)') +
        '&reviewee_id=eq.' + encodeURIComponent(profile.id) +
        '&order=created_at.desc&limit=10';
      try {
        var reviews = await fetchJson(reviewsResource);
        renderReviews(Array.isArray(reviews) ? reviews : []);
      } catch (error) {
        console.error('[PublicProfile] Could not load reviews:', error);
        elements.reviews.hidden = false;
        var reviewError = document.createElement('p');
        reviewError.className = 'reviews-error';
        reviewError.textContent = 'Reviews are temporarily unavailable.';
        elements.reviewsList.appendChild(reviewError);
      }
    } catch (error) {
      console.error('[PublicProfile] Could not load profile:', error);
      showError('Profile unavailable', 'We couldn’t load this profile right now. Please try again later.');
    }
  }

  loadProfile();
})();
