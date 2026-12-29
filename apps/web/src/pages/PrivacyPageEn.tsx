import { Link } from 'react-router-dom';

export default function PrivacyPageEn() {
  const apiBaseUrl = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:8787').replace(/\/$/, '');

  return (
    <div className="mx-auto max-w-3xl px-5 py-16 sm:px-6 lg:py-24">
      <h1 className="font-display text-4xl font-semibold leading-tight tracking-[-0.025em] sm:text-5xl">Privacy policy</h1>
      <p className="mt-4 leading-7 text-ink-soft">This page explains how your personal data is collected, used and protected when you use Free QR Code.</p>
      <p className="mt-4 leading-7 text-ink-soft">
        This is a translation provided for convenience. If it differs from the{' '}
        <Link to="/legal/privacy" hrefLang="fr" className="text-signal-deep underline underline-offset-4">
          French version
        </Link>
        , the French version applies.
      </p>

      <section className="mt-10">
        <h2 className="font-display text-2xl font-semibold tracking-[-0.015em]">1. Data controller</h2>
        <p className="mt-3 leading-7 text-ink-soft">The data controller is the publisher of Free QR Code. For any question about your data, you can contact us through the channels available on the site.</p>
      </section>

      <section className="mt-8">
        <h2 className="font-display text-2xl font-semibold tracking-[-0.015em]">2. Data we collect</h2>
        <p className="mt-3 leading-7 text-ink-soft">We collect the following data:</p>
        <ul className="mt-3 list-disc space-y-1 pl-5 leading-7 text-ink-soft">
          <li><strong>Account data:</strong> email address, password (encrypted), name or company name, and profile preferences when you sign up.</li>
          <li><strong>QR code content:</strong> the URLs, texts, contact details or any other content you choose to encode in your QR codes.</li>
          <li><strong>Usage data and statistics:</strong> number of scans, approximate location, device type, browser, and date and time of visits, in line with the privacy settings of each QR code.</li>
          <li><strong>Technical data:</strong> IP address, connection logs, cookies and session identifiers, needed for the security and operation of the service.</li>
        </ul>
      </section>

      <section className="mt-8">
        <h2 className="font-display text-2xl font-semibold tracking-[-0.015em]">3. Why we use it</h2>
        <p className="mt-3 leading-7 text-ink-soft">Your data is used to:</p>
        <ul className="mt-3 list-disc space-y-1 pl-5 leading-7 text-ink-soft">
          <li>Create, store and manage your QR codes and templates;</li>
          <li>Provide you with analytics and performance statistics;</li>
          <li>Keep your account and the service secure;</li>
          <li>Send you technical notifications or information about your account;</li>
          <li>Improve the user experience and fix problems.</li>
        </ul>
      </section>

      <section className="mt-8">
        <h2 className="font-display text-2xl font-semibold tracking-[-0.015em]">4. Cookies and similar technologies</h2>
        <p className="mt-3 leading-7 text-ink-soft">Free QR Code uses cookies and similar technologies to run the service, secure your authentication, remember your preferences and analyze how the platform is used. You can set your browser to refuse some cookies, but this may affect some features.</p>
        <p className="mt-3 leading-7 text-ink-soft">No advertising or third-party tracking cookies are used. The per-device counting cookies described below are only set after the visitor explicitly agrees, on the QR codes that need them.</p>
      </section>

      <section className="mt-8">
        <h2 className="font-display text-2xl font-semibold tracking-[-0.015em]">5. Counting scans per device</h2>
        <p className="mt-3 leading-7 text-ink-soft">Some QR codes adapt their content after several visits from the same device (for example, showing a contact form after the third scan). This relies on explicit consent, given on an intermediate page before any cookie is set.</p>
        <ul className="mt-3 list-disc space-y-1 pl-5 leading-7 text-ink-soft">
          <li><strong>Purpose:</strong> count the scans from this device to adapt the content of the QR code. Nothing else.</li>
          <li><strong>Legal basis:</strong> your consent. You can withdraw it at any time.</li>
          <li><strong>Cookie <code>cfq_did</code>:</strong> a random identifier (UUID) with no personal information, kept for 13 months. It cannot be read by JavaScript on the page (<code>HttpOnly</code>), is only sent over HTTPS (<code>Secure</code>) and is limited to the site (<code>SameSite=Lax</code>).</li>
          <li><strong>Cookie <code>cfq_c</code>:</strong> the number of scans per QR code for this device, kept for 13 months.</li>
          <li><strong>Cookie <code>cfq_refus</code>:</strong> remembers that you declined for 6 months, so that the banner is not shown again. Strictly necessary cookie, no consent required.</li>
          <li><strong>Minimization:</strong> the database only stores a cryptographic fingerprint (SHA-256) of this identifier, never the identifier itself. A database leak would therefore not allow a cookie to be reconstructed.</li>
          <li><strong>No fingerprinting:</strong> we do not use screen resolution, fonts or any other signals to recognize a device without a cookie.</li>
          <li><strong>Declining:</strong> the QR code works normally; rules based on the number of scans from the device are simply ignored.</li>
          <li><strong>Withdrawal:</strong> you can withdraw your consent at any time from{' '}
            <a className="text-signal-deep underline underline-offset-4" href={`${apiBaseUrl}/consentement`} rel="noopener">
              the consent management page
            </a>{' '}
            (in French). The counter and the link with your scans are then deleted.</li>
        </ul>
        <p className="mt-3 leading-7 text-ink-soft">Scans made without consent are still counted in the aggregated statistics of the QR code’s owner, but are never attributed to a device.</p>
      </section>

      <section className="mt-8">
        <h2 className="font-display text-2xl font-semibold tracking-[-0.015em]">6. Hosting and retention</h2>
        <p className="mt-3 leading-7 text-ink-soft">Data is hosted by technical providers selected for their security guarantees. Your information is kept for as long as needed for the purposes described, then deleted or anonymized, subject to legal retention obligations.</p>
      </section>

      <section className="mt-8">
        <h2 className="font-display text-2xl font-semibold tracking-[-0.015em]">7. Data sharing</h2>
        <p className="mt-3 leading-7 text-ink-soft">We do not sell or rent your personal data. It may be passed to processors strictly necessary to run the service (hosting, email delivery, analytics), bound by contractual confidentiality and security obligations.</p>
      </section>

      <section className="mt-8">
        <h2 className="font-display text-2xl font-semibold tracking-[-0.015em]">8. Security</h2>
        <p className="mt-3 leading-7 text-ink-soft">We take appropriate technical and organizational measures to protect your data against unauthorized access, alteration, loss or disclosure. However, no system is infallible and we cannot guarantee absolute security.</p>
      </section>

      <section className="mt-8">
        <h2 className="font-display text-2xl font-semibold tracking-[-0.015em]">9. Your rights</h2>
        <p className="mt-3 leading-7 text-ink-soft">Under the applicable regulations, you have the right to access, correct, delete, restrict the processing of and port your data. You can exercise these rights from your account settings or by contacting us directly.</p>
      </section>

      <section className="mt-8">
        <h2 className="font-display text-2xl font-semibold tracking-[-0.015em]">10. Changes to this policy</h2>
        <p className="mt-3 leading-7 text-ink-soft">We may update this privacy policy at any time. The date of the last update is shown below. We encourage you to check it regularly.</p>
      </section>

      <p className="mt-10 text-sm text-ink-soft">Last updated: November 12, 2026</p>
    </div>
  );
}
