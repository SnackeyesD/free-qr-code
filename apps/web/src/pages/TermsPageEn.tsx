import { Link } from 'react-router-dom';

export default function TermsPageEn() {
  return (
    <div className="mx-auto max-w-3xl px-5 py-16 sm:px-6 lg:py-24">
      <h1 className="font-display text-4xl font-semibold leading-tight tracking-[-0.025em] sm:text-5xl">Terms of use</h1>
      <p className="mt-4 leading-7 text-ink-soft">By using Free QR Code, you accept these terms of use. Please read them carefully.</p>
      <p className="mt-4 leading-7 text-ink-soft">
        This is a translation provided for convenience. If it differs from the{' '}
        <Link to="/legal/terms" hrefLang="fr" className="text-signal-deep underline underline-offset-4">
          French version
        </Link>
        , the French version applies.
      </p>

      <section className="mt-10">
        <h2 className="font-display text-2xl font-semibold tracking-[-0.015em]">1. Description of the service</h2>
        <p className="mt-3 leading-7 text-ink-soft">Free QR Code is an online service for generating, customizing, managing and analyzing QR codes. It lets you create static or dynamic QR codes, share them and view usage statistics.</p>
      </section>

      <section className="mt-8">
        <h2 className="font-display text-2xl font-semibold tracking-[-0.015em]">2. Registration and user account</h2>
        <p className="mt-3 leading-7 text-ink-soft">Some features require an account. You agree to provide accurate information, to keep your credentials confidential and to inform the publisher immediately if your account is compromised.</p>
      </section>

      <section className="mt-8">
        <h2 className="font-display text-2xl font-semibold tracking-[-0.015em]">3. Acceptable use</h2>
        <p className="mt-3 leading-7 text-ink-soft">You must not use Free QR Code to:</p>
        <ul className="mt-3 list-disc space-y-1 pl-5 leading-7 text-ink-soft">
          <li>Generate QR codes that lead to illegal, fraudulent, malicious or defamatory content;</li>
          <li>Phish, impersonate a third party or mislead users;</li>
          <li>Distribute viruses, malware or any harmful software;</li>
          <li>Circumvent usage limits, in particular through massive automated generation;</li>
          <li>Infringe the intellectual property rights or privacy of others.</li>
        </ul>
      </section>

      <section className="mt-8">
        <h2 className="font-display text-2xl font-semibold tracking-[-0.015em]">4. Intellectual property</h2>
        <p className="mt-3 leading-7 text-ink-soft">The interface, brand, software and graphic elements of Free QR Code belong to the publisher. You keep ownership of the content you encode in your QR codes, provided it complies with applicable law and these terms.</p>
      </section>

      <section className="mt-8">
        <h2 className="font-display text-2xl font-semibold tracking-[-0.015em]">5. Privacy</h2>
        <p className="mt-3 leading-7 text-ink-soft">Your personal data is processed in accordance with our <Link to="/en/legal/privacy" className="text-signal-deep underline underline-offset-4">privacy policy</Link>. By using the service, you accept that policy.</p>
      </section>

      <section className="mt-8">
        <h2 className="font-display text-2xl font-semibold tracking-[-0.015em]">6. Responsibility</h2>
        <p className="mt-3 leading-7 text-ink-soft">You are solely responsible for the content you generate, distribute or make accessible through your QR codes. Free QR Code cannot be held liable for the direct or indirect consequences of a user’s use of the service, nor for the temporary unavailability of the service.</p>
      </section>

      <section className="mt-8">
        <h2 className="font-display text-2xl font-semibold tracking-[-0.015em]">7. Limitation of liability</h2>
        <p className="mt-3 leading-7 text-ink-soft">To the maximum extent permitted by law, the liability of Free QR Code is limited to direct and foreseeable damage. The publisher shall not be liable for loss of data, loss of revenue or any other indirect consequence, except in the event of gross negligence or willful misconduct.</p>
      </section>

      <section className="mt-8">
        <h2 className="font-display text-2xl font-semibold tracking-[-0.015em]">8. Changes to these terms</h2>
        <p className="mt-3 leading-7 text-ink-soft">We reserve the right to change these terms at any time. Users will be informed of substantial changes by email or through the service. Continuing to use the service after a change means you accept the new terms.</p>
      </section>

      <section className="mt-8">
        <h2 className="font-display text-2xl font-semibold tracking-[-0.015em]">9. Termination</h2>
        <p className="mt-3 leading-7 text-ink-soft">You can delete your account at any time from the service settings. The publisher reserves the right to suspend or terminate an account that breaches these terms, without notice or compensation. Data associated with the account may be deleted in accordance with the privacy policy.</p>
      </section>

      <section className="mt-8">
        <h2 className="font-display text-2xl font-semibold tracking-[-0.015em]">10. Governing law</h2>
        <p className="mt-3 leading-7 text-ink-soft">These terms are governed by the law applicable at the publisher’s place of establishment. Any dispute about their interpretation or performance will be submitted to the competent courts, subject to any specific attribution of jurisdiction.</p>
      </section>

      <p className="mt-10 text-sm text-ink-soft">Last updated: August 2, 2026</p>
    </div>
  );
}
