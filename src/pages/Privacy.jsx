import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'

export default function Privacy() {
  return (
    <div className="w-full min-h-screen bg-[#0a0f0d] text-white" style={{ fontFamily: 'SFProDisplay, sans-serif' }}>
      <nav className="w-full border-b border-white/5 bg-[#0a0f0d]/90 sticky top-0 z-50">
        <div className="w-full px-6 md:px-10 py-4 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5">
            <img src="/logo.png" alt="DriveAudit" className="h-8 w-auto" />
            <span className="text-xl font-bold" style={{ fontFamily: 'Sreda, sans-serif' }}>DriveAudit</span>
          </Link>
          <Link to="/" className="text-sm text-white/40 hover:text-white transition-colors">← Back to home</Link>
        </div>
      </nav>

      <main className="w-full max-w-3xl mx-auto px-6 py-16">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>

          <h1 className="text-4xl font-bold mb-2" style={{ fontFamily: 'Sreda, sans-serif' }}>Privacy Policy</h1>
          <p className="text-white/30 text-sm mb-12">Last updated: March 2026</p>

          <div className="space-y-10 text-white/70 leading-relaxed">

            <section>
              <h2 className="text-xl font-semibold text-white mb-3" style={{ fontFamily: 'Sreda, sans-serif' }}>1. Overview</h2>
              <p>DriveAudit ("we", "our", or "us") is a web application that helps users manage their Google Drive storage by identifying duplicate files, old files, and large files across multiple Google Drive accounts. This Privacy Policy explains what data we access, how we use it, and how we protect it.</p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-white mb-3" style={{ fontFamily: 'Sreda, sans-serif' }}>2. Data we access</h2>
              <p className="mb-3">When you connect a Google Drive account, we request access to the following:</p>
              <ul className="space-y-2 list-none">
                {[
                  'File metadata (names, sizes, types, modification dates, MD5 checksums)',
                  'Google account email address and profile information',
                  'Storage quota information (used and total storage)',
                  'The ability to move files to your Google Drive trash',
                ].map((item, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="text-[#3db274] mt-1 shrink-0">→</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-white mb-3" style={{ fontFamily: 'Sreda, sans-serif' }}>3. Data we do NOT access</h2>
              <ul className="space-y-2 list-none">
                {[
                  'We never read, download, or store the contents of your files',
                  'We never access files outside of what you explicitly scan',
                  'We never share your data with third parties',
                  'We never use your data for advertising purposes',
                ].map((item, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="text-[#3db274] mt-1 shrink-0">✓</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-white mb-3" style={{ fontFamily: 'Sreda, sans-serif' }}>4. How we store your data</h2>
              <p className="mb-3">We store the following in our secure database (Supabase, hosted on AWS):</p>
              <ul className="space-y-2 list-none mb-3">
                {[
                  'Your email address (for authentication)',
                  'Google OAuth access and refresh tokens (encrypted, used to call the Drive API on your behalf)',
                  'Basic account metadata (connected Drive email addresses)',
                ].map((item, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="text-[#3db274] mt-1 shrink-0">→</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <p>File metadata is processed in your browser session only and is never permanently stored on our servers.</p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-white mb-3" style={{ fontFamily: 'Sreda, sans-serif' }}>5. Google API usage</h2>
              <p>DriveAudit's use of information received from Google APIs adheres to the <a href="https://developers.google.com/terms/api-services-user-data-policy" target="_blank" rel="noopener noreferrer" className="text-[#3db274] hover:text-[#4dc785] transition-colors">Google API Services User Data Policy</a>, including the Limited Use requirements.</p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-white mb-3" style={{ fontFamily: 'Sreda, sans-serif' }}>6. Data retention and deletion</h2>
              <p>You can disconnect any Google Drive account at any time from the dashboard — this immediately deletes the associated tokens from our database. You can also delete your DriveAudit account entirely by contacting us at the email below, which will remove all your data permanently.</p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-white mb-3" style={{ fontFamily: 'Sreda, sans-serif' }}>7. Security</h2>
              <p>All data is transmitted over HTTPS. OAuth tokens are stored securely and never exposed to the browser. Our database enforces row-level security, meaning users can only access their own data. Token exchanges happen server-side via secure Edge Functions.</p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-white mb-3" style={{ fontFamily: 'Sreda, sans-serif' }}>8. Children's privacy</h2>
              <p>DriveAudit is not directed at children under the age of 13. We do not knowingly collect personal information from children under 13.</p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-white mb-3" style={{ fontFamily: 'Sreda, sans-serif' }}>9. Changes to this policy</h2>
              <p>We may update this Privacy Policy from time to time. We will notify users of significant changes by updating the date at the top of this page.</p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-white mb-3" style={{ fontFamily: 'Sreda, sans-serif' }}>10. Contact</h2>
              <p>If you have any questions about this Privacy Policy, please contact us at: <a href="mailto:aftabrahim.official@gmail.com" className="text-[#3db274] hover:text-[#4dc785] transition-colors">aftabrahim.official@gmail.com</a></p>
            </section>

          </div>
        </motion.div>
      </main>

      <footer className="w-full border-t border-white/5 mt-10">
        <div className="w-full px-6 md:px-10 py-8 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <img src="/logo.png" alt="DriveAudit" className="h-6 w-auto" />
            <span className="text-sm font-bold" style={{ fontFamily: 'Sreda, sans-serif' }}>DriveAudit</span>
          </div>
          <p className="text-xs text-white/20">© 2026 DriveAudit</p>
        </div>
      </footer>
    </div>
  )
}