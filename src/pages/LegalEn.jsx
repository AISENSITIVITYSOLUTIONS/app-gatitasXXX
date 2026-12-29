import { CookieSettingsButton } from '../components/CookieNotice.jsx';
// English versions of the legal pages. Keep them in step with the Spanish ones in Legal.jsx.
import { SITE } from '../config/site.js';
import { PLANS_ENABLED } from '../config/plans.js';

const Mail = () => <b>{SITE.contactEmail}</b>;
const n = (k) => k + (PLANS_ENABLED ? 1 : 0);
const Report = ({ children = 'Report content' }) => <a href="/en/report/">{children}</a>;

function Terms() {
  return <>
    <p>These terms govern the use of {SITE.name} ({SITE.url}), operated by {SITE.operator} from {SITE.country.en}. By entering the site you accept them; if you do not agree, do not use it.</p>
    <h2>1. Adults only</h2>
    <p>The site is exclusively for people aged 18 or over, or the age of majority set by the law where they live if it is higher. Minors are prohibited from accessing it. If viewing adult material is prohibited where you are, do not enter. You are responsible for preventing minors from using your device to access the site.</p>
    <h2>2. What {SITE.name} is</h2>
    <p>{SITE.name} is a directory that shows widgets, banners and affiliate links supplied by third-party programs (such as Stripcash/Stripchat, CrakRevenue and TubeProfit). It also shows a selection of XVideos videos embedded with that platform’s official player; these are not affiliate links, we earn no commission from them and they are not part of any paid plan. {SITE.name} does not produce, host, stream or store videos, images or live broadcasts: all of that content is served from each provider’s servers, under its own terms, policies and verification.</p>
    <h2>3. Affiliate links and sponsors</h2>
    <p>Some links and widgets are affiliate links: if you sign up or buy on a third-party site, {SITE.name} may receive a commission at no extra cost to you. Any payment, subscription or refund is handled directly with that third party. Spots labelled “Sponsor” are ads paid for by third parties; {SITE.name} does not control their sites or products.</p>
    {PLANS_ENABLED && <>
      <h2>4. Premium plans and payments</h2>
      <p>{SITE.name} offers optional Premium plans (1 week for 29 MXN, 1 month for 49 MXN or 6 months for 200 MXN) for registered accounts. They are paid by SPEI bank transfer or cash deposit at OXXO to the account shown on the plans page, using the reference given. {SITE.name} never asks for or stores card details. Access turns on once we confirm the deposit, usually the same day. Each plan is a one-time payment with no automatic renewal and access lasts for the period paid. If we cannot identify or confirm a payment, we refund it to the source account. For questions or refunds write to <Mail />.</p>
    </>}
    <h2>{n(4)}. Your account</h2>
    <p>Some sections, such as “Videos”, require a free {SITE.name} account. By creating it you confirm again that you are an adult. You are responsible for keeping your password secret and not sharing the account. We may suspend or delete accounts that break these terms. You can delete your account whenever you want from “My account”. Your {SITE.name} account is separate from any account you open on third-party sites.</p>
    <h2>{n(5)}. Acceptable use</h2>
    <p>You may not use the site for unlawful purposes, try to breach its security, scrape its content automatically or help minors access it. {SITE.name} has zero tolerance for child sexual abuse material and non-consensual content; report any case at <Report />.</p>
    <h2>{n(6)}. No warranties and limitation of liability</h2>
    <p>The site is provided “as is”. {SITE.name} does not control or guarantee the content, availability or practices of third-party sites and is not liable for damages arising from their use, to the extent permitted by applicable law.</p>
    <h2>{n(7)}. Changes</h2>
    <p>We may change these terms; the version in force is the one published on this page. If the Spanish and English versions differ, the Spanish version prevails.</p>
    <h2>{n(8)}. Contact</h2>
    <p>Questions about these terms: <Mail />.</p>
  </>;
}

function Privacy() {
  return <>
    <p>{SITE.operator} is responsible for the data generated when you use {SITE.name}. Contact: <Mail />.</p>
    <h2>What we store</h2>
    <p>{SITE.name} stores in your browser (local storage) the date you confirmed you are an adult, so it does not ask again for {SITE.ageGateDays} days, and your choice about analytics cookies. You can delete them by clearing this site’s data in your browser.</p>
    <p>If you arrive from an ad, we keep only for the length of your visit (session storage) the campaign name and an anonymous click ID set by the ad network, to learn which ad worked. We load no ad-network pixels or cookies.</p>
    <h2>Cookie-free visit count</h2>
    <p>To know how many visits the site gets, each page view adds one to anonymous daily counters in our database (Google Firebase): number of page views and visits, the section viewed, the site you came from (for example, a search engine or social network), whether you use a phone or a computer, the language, and whether there was any gesture (moving the mouse, touching the screen or using the keyboard), only as yes or no, to tell people from bots. It also adds one when you open a link to an external site: which program it leads to and the type of site you came from. It uses no cookies, stores no IP address or identifier, and cannot tell who you are or follow your visits. Your browser only keeps a marker with the type of site you came from, while the tab is open, so the same visit is not counted twice.</p>
    <h2>Visit measurement (Google Analytics)</h2>
    <p>Only if you click “Accept” in the cookie notice, we use Google Analytics 4, by Google LLC, to count visits in aggregate: how many people visit, which site or search engine they come from, which pages they see, approximate country or city, device type and whether they subscribe to the newsletter. Google Analytics uses cookies (such as _ga) and does not store your full IP address. We turn off Google signals and ad personalization, and we never send your email or any data that identifies you. If you do not accept, nothing from Google Analytics is loaded. Data is kept according to Google Analytics retention settings (14 months at most) and Google handles it under its <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer">privacy policy</a>.</p>
    <p><CookieSettingsButton lang="en" /></p>
    <h2>Your account</h2>
    <p>To watch the videos section we ask you for a free account. If you sign up we store your email address, the dates you signed up and last logged in and, if you use Google, your Google profile name and photo. We never see your password: it is handled by Firebase Authentication, a Google LLC service that stores data on servers in the United States and other countries. We use this data only to give you access, send you the password-reset link and, if needed, contact you about your account. We do not sell it or share it with the affiliate programs.</p>
    <p>We keep it while you have the account. You can delete it yourself at any time from “My account” › “Delete my account”, or ask us by email.</p>
    <h2>Email newsletter</h2>
    <p>If you subscribe to the newsletter we store your email address, language, the page you subscribed from and the date. We only do so if you tick the box confirming you are an adult and agreeing to receive emails (your express consent). We use it only to send you {SITE.name} news, at most one email a week, and to count how many people subscribe. We do not sell it or share it with the affiliate programs. It is stored in Cloud Firestore, a Google LLC service with servers in the United States and other countries.</p>
    <p>You can unsubscribe at any time with the “Unsubscribe” link shown when you subscribe and in every email, or by writing to <Mail />. When you unsubscribe we delete your email from the list; we only keep an anonymous count of unsubscribes, with no data about you.</p>
    <p>The hosting provider technically logs data such as your IP address and browser in order to deliver the pages and protect them against abuse, under its own policies.</p>
    {PLANS_ENABLED && <p>If you buy a Premium plan we keep your order (plan, amount, reference, payment method, the tracking key or receipt number and the receipt photo you upload) to confirm the deposit and turn on your access. Only the administrator sees it. We keep it while you have an account and for as long as tax laws require.</p>}
    <h2>What third parties store</h2>
    <p>Widgets, banners and affiliate links load from each program’s servers (Stripchat/Stripcash, CrakRevenue, TubeProfit or others). XVideos videos load from XVideos’ servers only if you are logged in: when thumbnails are shown and when you open a video, that platform receives your IP address and browser details, and its player may use cookies and show ads (<a href="https://info.xvideos.net/legal/privacy" target="_blank" rel="noopener noreferrer">its privacy policy</a>). Those third parties may use cookies and similar technologies to measure visits, attribute commissions and show content. What they do with your data is governed by their own privacy notices, which we recommend you read before signing up with them.</p>
    <h2>Your rights</h2>
    <p>You can exercise your rights of access, rectification, cancellation and objection (ARCO under Mexican law), or the equivalent rights in your country, by writing to <Mail />. If you have no account and are not subscribed to the newsletter, we will hold no information linked to you.</p>
    <h2>Minors</h2>
    <p>The site is not aimed at minors and does not knowingly collect data from minors.</p>
  </>;
}

function Statement2257() {
  return <>
    <p>{SITE.name} is not a primary or secondary producer (as defined in 18 U.S.C. § 2257 and 28 C.F.R. Part 75) of any sexually explicit visual material. The site does not produce, host or store such material: it only shows widgets and links delivered directly by third-party affiliate programs from their own servers, and videos embedded with the official XVideos player, which that platform hosts and delivers.</p>
    <p>The records required by law on the age and identity of the people appearing in that material are kept by each producer or source platform. See the 2257 statement published on each provider’s site.</p>
    <p>Everyone appearing in the content of the linked programs and embedded videos must be over 18 at the time of production or broadcast, under the policies of those programs and platforms. If you find anything that may breach this, report it immediately at <Report />; we will remove the widget, link or video while it is reviewed.</p>
  </>;
}

function ReportPage() {
  return <>
    <h2>Minors or non-consensual content</h2>
    <p>If you see anything that may involve a minor or content shared without consent, write to <Mail /> with the page address and a description. We will remove the widget or link immediately while it is reviewed and notify the affiliate program concerned.</p>
    <p>You can also report it directly to the authorities: in Mexico, to your state’s Cyber Police or the National Guard (088); elsewhere, to the <a href="https://report.cybertip.org/" target="_blank" rel="noopener noreferrer">NCMEC CyberTipline</a> or your country’s <a href="https://www.inhope.org/EN" target="_blank" rel="noopener noreferrer">INHOPE hotline</a>.</p>
    <h2>Copyright (DMCA)</h2>
    <p>{SITE.name} does not host videos or images; the material is served from each provider’s servers, and the provider is the one who can remove it at the source. Even so, if you believe a widget or link on this site infringes your rights, send to <Mail />:</p>
    <ul>
      <li>your name and contact details;</li>
      <li>the protected work and the exact address where it appears on {SITE.name};</li>
      <li>a good-faith statement that the use is not authorized, and a statement, under penalty of perjury, that the information is accurate and that you are the owner or act on the owner’s behalf;</li>
      <li>your physical or electronic signature.</li>
    </ul>
    <p>We will remove or disable the item as soon as we receive a complete notice.</p>
  </>;
}

export const BODIES_EN = { terminos: Terms, privacidad: Privacy, '2257': Statement2257, reportar: ReportPage };
