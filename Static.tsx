import { ReactNode } from 'react'
const Page = ({ title, children }: { title: string; children: ReactNode }) => <div className="wrap section" style={{ maxWidth: 760 }}><h1 style={{ fontSize: '2.4rem' }}>{title}</h1>{children}</div>
export const About = () => <Page title="About GoLoka"><p>GoLoka connects travellers with independent local guides. Guides set their own tours and prices. GoLoka earns a commission only on accepted bookings.</p></Page>
export const Contact = () => <Page title="Contact"><p>Email: [your support email]. Replace this with your real contact details before launch. <span className="demo">Placeholder</span></p></Page>
export const FAQ = () => <Page title="Frequently asked questions">
  <h3>Do I pay when I send a request?</h3><p>No. Online payments are not active yet. A guide must accept your request first.</p>
  <h3>Can I cancel?</h3><p>Yes, up to 2 days before the tour date.</p>
  <h3>What does “Verified” mean?</h3><p>A GoLoka administrator has reviewed the guide’s documents and approved them.</p></Page>
const Draft = () => <p className="notice">Draft for legal review. Replace the [bracketed] items and have a lawyer approve this before launch.</p>
export const Terms = () => <Page title="Terms and conditions"><Draft /><p>Last updated: [date]</p>
  <h3>1. Who we are</h3><p>GoLoka is an online marketplace operated by [company name and registration number], [address] (“GoLoka”, “we”). We connect travellers (“Tourists”) with independent local guides (“Guides”). GoLoka is not the tour operator and does not employ Guides.</p>
  <h3>2. Accounts</h3><p>You must be 18 or older and give accurate information. Keep your password safe. You are responsible for activity on your account. We may suspend accounts that break these terms.</p>
  <h3>3. Booking requests</h3><p>A booking request is not a confirmed booking. A booking is confirmed only when the Guide accepts it. Tourists may cancel a pending or accepted booking until 2 days before the tour date. Guides may reject requests. [Refund terms to be added when payments are enabled.]</p>
  <h3>4. Prices, commission and payments</h3><p>Guides set their own prices and currencies. GoLoka charges a commission on accepted bookings, set by us and shown to Guides. Online payments are not yet active. Until they are, no payment is taken through GoLoka. [Payment, payout, refund and tax terms to be added.]</p>
  <h3>5. Guides</h3><p>Guides act as independent businesses. They must hold any licences or registrations required where they operate, give truthful profiles and documents, and deliver tours safely and as described. “Verified” means a GoLoka administrator reviewed the documents the Guide submitted. It is not a guarantee of quality or safety. Guides are responsible for their own taxes and insurance.</p>
  <h3>6. Tourists</h3><p>Tourists must give accurate guest numbers, follow the Guide’s reasonable safety instructions, and treat Guides with respect. Tourists are responsible for their own travel documents, health and travel insurance.</p>
  <h3>7. Messages and reviews</h3><p>Use GoLoka messaging for communication about bookings. Reviews must be honest and based on a completed tour. We may hide content that is abusive, false, unlawful or reported and found to break these terms.</p>
  <h3>8. Prohibited conduct</h3><p>No fraud, harassment, illegal activity, fake reviews, scraping, security testing without permission, or moving bookings off the platform to avoid commission.</p>
  <h3>9. Our responsibility</h3><p>We provide the platform “as is” and work to keep it available. Tours are provided by Guides, not GoLoka. To the extent the law allows, we are not liable for loss, injury or damage arising from a tour or from a Guide’s or Tourist’s conduct. Nothing here limits rights you have under consumer protection law that cannot be excluded. [Lawyer to confirm.]</p>
  <h3>10. Changes and ending</h3><p>We may update these terms and will post the new date. You may close your account at any time. Bookings already accepted remain subject to these terms.</p>
  <h3>11. Law and disputes</h3><p>These terms are governed by the laws of [South Africa – to be confirmed]. Contact us first at [email address] so we can try to resolve any complaint.</p></Page>
export const Privacy = () => <Page title="Privacy policy"><Draft /><p>Last updated: [date]</p>
  <h3>Who is responsible</h3><p>[Company name] (“GoLoka”) decides how your personal information is used. Contact: [email address]. Information officer: [name].</p>
  <h3>What we collect</h3><ul><li>Account details: name, email address, password (stored securely by our authentication provider), role and language/currency preferences.</li>
    <li>Guide details: profile text, city, languages, photographs and verification documents.</li>
    <li>Bookings, favourites, reviews, notifications and messages sent through GoLoka.</li>
    <li>Basic technical data needed to run the site, such as your session and device type.</li></ul>
  <h3>Why we use it</h3><p>To create and secure your account, process booking requests, let Guides and Tourists communicate, verify Guides, moderate content, prevent fraud, meet legal duties and improve GoLoka. We do not sell your personal information.</p>
  <h3>Who sees it</h3><p>Guides see a Tourist’s name, guest count, date and messages for their bookings. Tourists see approved Guides’ public profiles. Verification documents are private and visible only to the Guide and GoLoka administrators. Our service providers process data for us: Supabase (database, login and file storage, hosted in Ireland) and Cloudflare (website hosting). We may disclose information when the law requires it.</p>
  <h3>International transfers</h3><p>Your data is stored in the European Union and may be accessed from other countries by us and our providers, with appropriate safeguards. [Lawyer to confirm.]</p>
  <h3>How long we keep it</h3><p>While your account is active and afterwards only as long as needed for bookings, disputes, accounting and legal requirements. [Retention periods to be set.]</p>
  <h3>Your rights</h3><p>You may ask to see, correct or delete your information, object to certain uses, or withdraw consent, by emailing [email address]. Under POPIA you may complain to South Africa’s Information Regulator. If you are in the EU or UK you may complain to your local data protection authority.</p>
  <h3>Cookies and storage</h3><p>We use essential browser storage to keep you logged in. We do not currently use advertising trackers. [Update if analytics are added.]</p>
  <h3>Security and children</h3><p>We protect data with access controls and encryption in transit, but no system is perfectly secure. GoLoka is not for people under 18.</p>
  <h3>Changes</h3><p>We will post updates here with a new date.</p></Page>
