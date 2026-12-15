import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../AuthContext';
import AuthCard from './AuthCard';

const SITE_URL = 'https://knowledge-base-eta-pink.vercel.app';
const DEFAULT_AVATAR = 'https://cdn-icons-png.flaticon.com/512/149/149071.png';

function SeoHead({ title, description, path = '/', schema = null }) {
  useEffect(() => {
    const fullUrl = `${SITE_URL}${path}`;
    document.title = title;

    const setMeta = (attr, key, value) => {
      let el = document.querySelector(`meta[${attr}="${key}"]`);
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute(attr, key);
        document.head.appendChild(el);
      }
      el.setAttribute('content', value);
    };

    setMeta('name', 'description', description);
    setMeta('name', 'robots', 'index, follow, max-snippet:-1, max-image-preview:large');
    setMeta('property', 'og:title', title);
    setMeta('property', 'og:description', description);
    setMeta('property', 'og:url', fullUrl);
    setMeta('name', 'twitter:title', title);
    setMeta('name', 'twitter:description', description);

    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', fullUrl);

    const existingScript = document.getElementById('kb-json-ld');
    if (existingScript) existingScript.remove();

    if (schema) {
      const script = document.createElement('script');
      script.id = 'kb-json-ld';
      script.type = 'application/ld+json';
      script.text = JSON.stringify(schema);
      document.head.appendChild(script);
    }
  }, [title, description, path, schema]);

  return null;
}

function shareLink(title, path) {
  const url = `${SITE_URL}${path}`;
  if (navigator.share) {
    navigator.share({ title, text: `Practice "${title}" on Knowledge Base:`, url }).catch(() => {});
  } else if (navigator.clipboard) {
    navigator.clipboard.writeText(url);
    alert('Worksheet link copied! Share it on WhatsApp or anywhere.');
  }
}

export default function WorksheetPage({ ws }) {
  const { loading, currentUser, logoutUser } = useAuth();
  const [showLoginBox, setShowLoginBox] = useState(false);

  const schema = {
    '@context': 'https://schema.org',
    '@type': 'Quiz',
    name: ws.title,
    description: ws.description,
    educationalLevel: ws.grade,
    about: ws.topic,
    url: `${SITE_URL}${ws.path}`,
    isAccessibleForFree: true,
    provider: {
      '@type': 'EducationalOrganization',
      name: 'Knowledge Base',
      url: SITE_URL
    }
  };

  const pageTitle = `${ws.title} — Knowledge Base`;

  if (!loading && currentUser) {
    if (currentUser.blocked) {
      return (
        <div className="container py-5 text-center" style={{ maxWidth: '480px' }}>
          <SeoHead title={pageTitle} description={ws.description} path={ws.path} schema={schema} />
          <div className="card border-0 shadow rounded-4 p-4">
            <h4 className="fw-bold text-danger">Account Blocked</h4>
            <p className="text-muted">Your account has been blocked by the Knowledge Base Admin.</p>
            <button
              type="button"
              onClick={logoutUser}
              className="btn btn-outline-dark btn-sm rounded-pill"
            >
              Logout
            </button>
          </div>
        </div>
      );
    }

    if (currentUser.role === 'teacher' && !currentUser.approved) {
      return (
        <div className="container py-5 text-center" style={{ maxWidth: '500px' }}>
          <SeoHead title={pageTitle} description={ws.description} path={ws.path} schema={schema} />
          <div className="card border-0 shadow rounded-4 p-4">
            <span className="badge bg-warning text-dark mx-auto mb-2 px-3 py-2 rounded-pill">
              Pending Approval
            </span>
            <h4 className="fw-bold">Teacher Verification Pending</h4>
            <p className="text-muted">
              Hello <strong>{currentUser.fullName}</strong>, your teacher account is waiting for
              Admin approval.
            </p>
            <div className="d-flex justify-content-center gap-2">
              <Link to="/" className="btn kb-btn-primary btn-sm px-3">
                ← Back to Home
              </Link>
              <button
                type="button"
                onClick={logoutUser}
                className="btn btn-outline-danger btn-sm rounded-3"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      );
    }

    const WorksheetComponent = ws.Component;
    return (
      <div>
        <SeoHead title={pageTitle} description={ws.description} path={ws.path} schema={schema} />
        <div className="bg-white border-bottom py-2 px-3 shadow-sm">
          <div
            className="container d-flex justify-content-between align-items-center"
            style={{ maxWidth: '900px' }}
          >
            <div className="d-flex align-items-center gap-2">
              <img
                src={currentUser.photoURL || DEFAULT_AVATAR}
                alt={currentUser.fullName}
                width="30"
                height="30"
                className="rounded-circle object-fit-cover border"
              />
              <span className="small fw-bold">{currentUser.fullName}</span>
            </div>
            <div className="d-flex gap-2">
              <button
                type="button"
                onClick={() => shareLink(ws.title, ws.path)}
                className="btn btn-outline-primary btn-sm rounded-pill px-3 py-0 fw-semibold"
              >
                🔗 Share
              </button>
              <Link to="/" className="btn btn-light border btn-sm rounded-pill px-3 py-0 fw-semibold">
                Home
              </Link>
            </div>
          </div>
        </div>
        {React.createElement(WorksheetComponent, { currentUser })}
      </div>
    );
  }

  return (
    <main className="container py-3" style={{ maxWidth: '880px' }}>
      <SeoHead title={pageTitle} description={ws.description} path={ws.path} schema={schema} />
      <div className="d-flex justify-content-between align-items-center mb-3">
        <Link to="/" className="btn btn-light border btn-sm rounded-pill px-3 fw-semibold">
          ← All Worksheets
        </Link>
        <button
          type="button"
          onClick={() => shareLink(ws.title, ws.path)}
          className="btn btn-outline-dark btn-sm rounded-pill px-3 fw-semibold"
        >
          🔗 Share
        </button>
      </div>

      <article className="card border-0 shadow-sm rounded-4 overflow-hidden mb-4 bg-white">
        <div className="kb-hero-banner text-white p-3 p-md-4">
          <span className="badge bg-warning text-dark rounded-pill px-3 mb-2">{ws.grade}</span>
          <h1 className="h4 fw-bold mb-1">{ws.title}</h1>
          <p className="mb-0 small opacity-75">{ws.subject}</p>
        </div>
        <div className="p-3 p-md-4">
          <p className="text-secondary small mb-3">{ws.description}</p>
          <button
            type="button"
            onClick={() => setShowLoginBox(!showLoginBox)}
            className="btn kb-btn-primary px-4"
          >
            {showLoginBox ? 'Hide Login Box ▲' : '🚀 Start Interactive Worksheet (Free Login) →'}
          </button>
          {showLoginBox && (
            <div className="mt-3">
              <AuthCard onClose={() => setShowLoginBox(false)} />
            </div>
          )}
        </div>
      </article>
    </main>
  );
}
