import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, FileText, ShieldCheck } from "lucide-react";
import { buildBreadcrumbSchema } from "@/lib/seo/jsonld";
import { buildPageMetadata } from "@/lib/seo/metadata";

interface PolicySection {
  id: string;
  heading: string;
  paragraphs: string[];
}

interface PolicyDoc {
  title: string;
  eyebrow: string;
  subtitle: string;
  effectiveNote: string;
  sections: PolicySection[];
}

const PRIVACY_POLICY: PolicyDoc = {
  title: "HYPHEN Privacy Policy",
  eyebrow: "shophyphen.in • Srijan Rai",
  subtitle:
    "How shophyphen.in (operated by Srijan Rai) collects, uses, safeguards, and discloses personal information across our storefront.",
  effectiveNote: "IT Rules (SPI Rules), 2011 Compliant",
  sections: [
    {
      id: "introduction",
      heading: "1. Introduction",
      paragraphs: [
        "We take security and privacy with utmost regard. Following is the information about policies and procedures of shophyphen.in (operated by Srijan Rai, A-431, Durga Gali, Mandawali, Delhi - 110092) and the collection, usage, disclosure, and dissemination of information. By visiting this Website you agree to be bound by the terms and conditions of this privacy policy (“Privacy Policy”). We have created this Privacy Policy to demonstrate our commitment to the protection of your privacy and your personal information. By use of the Website, you expressly consent to our use and disclosure of your personal information in accordance with this Privacy Policy.",
        "BY CONFIRMING THAT YOU ARE BOUND BY THIS PRIVACY POLICY (BY THE MEANS PROVIDED ON THIS WEBSITE), BY USING THE SERVICES OR BY OTHERWISE GIVING US YOUR INFORMATION, YOU AGREE TO THE PRACTICES AND POLICIES OUTLINED IN THIS PRIVACY POLICY. YOU HEREBY CONSENT TO OUR COLLECTION, USE AND SHARING OF YOUR INFORMATION AS DESCRIBED IN THIS PRIVACY POLICY. IF YOU USE THE SERVICES ON BEHALF OF SOMEONE ELSE (SUCH AS YOUR CHILD) OR AN ENTITY, YOU REPRESENT THAT YOU ARE AUTHORIZED BY SUCH INDIVIDUAL OR ENTITY TO ACCEPT THIS PRIVACY POLICY ON SUCH INDIVIDUAL’S OR ENTITY’S BEHALF.",
        "If our privacy policy undergoes a change, User shall be informed about the changes in the policy. To make sure you are aware of any changes, please review this policy periodically.",
        "We receive information about you from various sources, including but not limited to: (i) if you register for the Site and the Offerings, through your user account on the Offerings (your “Account”); (ii) your use of the Offerings generally; and (iii) from third party websites and services. When you use the Offerings, you are consenting to the collection, transfer, storage, disclosure and other uses of your information as described in this Privacy Policy.",
        "This Privacy Policy covers the treatment of personally identifiable information (“Personal Information”) gathered when you are using or accessing the Offerings. This Privacy Policy also covers our treatment of any Personal Information that our business partners share with us or that we share with our business partners.",
      ],
    },
    {
      id: "third-party-services",
      heading: "2. Scope & Third-Party Services",
      paragraphs: [
        "This Privacy Policy does not apply to the practices of third parties that we do not own or control, including but not limited to any third party websites, services and applications (“Third Party Services”) that you elect to access through the Offerings or to individuals that we do not manage or employ. We take effort in selecting and facilitating access to service providers with high privacy and security standards. However, we cannot take responsibility for third party service providers. We urge you to carefully review the privacy policies of any Third Party Services you access.",
      ],
    },
    {
      id: "your-account",
      heading: "Your Account",
      paragraphs: [
        "When you create an Account, you will provide information that could be Personal Information, such as your username, password and email address. You acknowledge that this information may be personal to you, and by creating an account on the Offerings and providing Personal Information to us, you allow others, including us, to identify you and therefore may not be anonymous.",
        "We may use your contact information to send you information about our Offerings, but only rarely when we feel such information is important. You may unsubscribe from these messages through your Account settings, although we, regardless, reserve the right to contact you when we believe it is necessary, such as for account recovery purposes. Usage of certain features on the website may require registration and sharing of information such as email address, name, phone number, credit card / debit card / other payment instrument details, etc.",
      ],
    },
    {
      id: "collection-of-information",
      heading: "3. Collection of Information",
      paragraphs: [
        "We collect information to enable us to provide a safe, personalized, and optimized experience to our users. It helps us improve and update the offerings for the users. We only collect information that we consider necessary to achieve this purpose.",
        "You can browse the Website anonymously without revealing your identity or any personal information about yourself. Once you give us your personal information, you are not anonymous to us. Where possible, we indicate which fields are required and which fields are optional. You always have the option to not provide information by choosing not to use a particular service or feature on the Website.",
        "On usage of our website whether by logging in or simply surfing, we may collect behavioural information. We use this information to analyze users' demographics, interests, and behaviour to better understand, protect and serve our users at aggregate levels. This information may include the URL from which the user was directed (whether this URL is on our Website or not), the URL which the user leaves for (whether this URL is on our Website or not), computer browser information, and the IP address.",
        "We use “cookies” for data collection. The information collected is used to analyze effectiveness of the website features, webpage flow, and experience. Cookies also allow users to enter the password less frequently during a session. You may choose to disable the cookies and still use the website. This may limit certain useful features on the site. We do not control third party cookies or similar elements on some pages of the website.",
        "We may collect different types of information on website usage. We collect information on buying behaviour on purchases being made on the site. We also collect additional information, such as a billing address, a credit / debit card number and a credit / debit card expiration date and/or other payment instrument details and tracking information from cheques or money orders on transactions.",
        "We also collect information from discussions and message boards or feedbacks. We may retain this information as necessary to resolve disputes, provide customer support and troubleshoot problems as permitted by law. We may also collect information from personal correspondence such as letters and emails sent to us.",
        "We collect personally identifiable information (email address, name, phone number, credit card / debit card / other payment instrument details, etc.) from you when you set up a free account with us. While you can browse some sections of our Website without being a registered member, certain activities (such as placing an order) do require registration. We do use your contact information to send you offers based on your previous orders and your interests.",
      ],
    },
    {
      id: "communications",
      heading: "4. How We Communicate With You",
      paragraphs: [
        "Marketing Emails: In case you choose to leave your email address with us we would deliver to you information through emails such as our newsletters, surveys or other email messages containing product and event information, cosmetics tips or promotions. If at any time you decide that you would not like to receive these emails, you may select the 'Unsubscribe' link on the email or edit your information and consent to receive email and other communication in the 'Profile' section for registered users.",
        "Text Messages: If you have chosen to leave your mobile phone number with us, you may receive text message/SMS alerts containing product and event information, cosmetics tips or promotions on your mobile phone. Please note that we will never send you any unsolicited text message on your mobile phone. We do not charge any fee for you to receive any text message from us. However, your mobile service provider may charge you standard applicable rates.",
        "Telephone Calls: If you have chosen to leave your mobile phone number or landline number on our website, you may receive phone calls containing product and event information, cosmetics tips or promotions on your mobile phone or landline phone.",
        "Communication to Serve You: If you have chosen to provide us with your contact information, we may provide you with service-related announcements by any means, including email and letters concerning the website, or contact you regarding customer service requests or questions. These communications are necessary to serve you, respond to your concerns, and provide the high level of customer service that HYPHEN offers its customers.",
      ],
    },
    {
      id: "information-security",
      heading: "5. Information Security & Updating Details",
      paragraphs: [
        "Our website takes appropriate security measures to protect against unauthorized access to or unauthorized alteration, disclosure or destruction of data.",
        "Our website restricts access to your personally identifying information to employees or third parties whenever it is necessary who need to know that information in order to operate, develop or improve our services.",
        "Updating Your Information: When you register with our website, we may contact you from time to time about updating your content to provide features which we believe may benefit you. You are responsible for maintaining the accuracy of the information you submit to us, such as your contact information provided as part of account registration. If your personal information changes, you may correct, delete inaccuracies, or amend information by making the change on your profile information page on the Website or by contacting us at +91 9004082257 & care@shophyphen.in.",
        "We will make good faith efforts to make requested changes in our then active databases as soon as reasonably practicable. If you provide any information that is untrue, inaccurate, out of date or incomplete, or we have reasonable grounds to suspect so, we may, at our sole discretion, discontinue the provision of any services to you.",
      ],
    },
    {
      id: "sharing-of-information",
      heading: "6. Sharing of Information & SPI Rules",
      paragraphs: [
        "We consider it our priority to protect your Personal Information. We will not sell or rent your personal information to third parties for their marketing purposes without your explicit consent. However, we will share your information with third parties in certain situations such as:",
        "For providing services to you, we may share your personal information with third party vendors who help us provide our services to you, such as email providers, mail houses, shipping firms, companies that provide us with marketing services, and financing/payment companies to confirm and process your order. We generally enter into contracts with such third parties requiring them to maintain confidentiality of your personal information.",
        "We may also disclose personal information when under a legal duty to comply with law, regulation, or governmental authority; to determine credit status or enable debt collection, initiate legal proceedings to recover losses or protect our rights/property, process insurance claims, or prevent harm; or in the event our company or affiliates undergo a merger, acquisition, or asset sale.",
        "Collection of information designated as ‘sensitive personal data or information’ under the Reasonable Security Practices and Procedures and Sensitive Personal Information Rules, 2011 (“SPI Rules”) requires your express consent. By affirming your assent to this Privacy Policy, you provide your consent to such collection as required under applicable law. Our Services may be unavailable to you in the event such consent is not given.",
      ],
    },
    {
      id: "liability-links-consent",
      heading: "7. Exclusion of Liability, Links & Consent",
      paragraphs: [
        "Exclusion of Liability: The Services may enable you to communicate with other Users or to post information to be accessed by others, whereupon other users may collect such data. Such users, including any moderators or administrators, are not our authorized representatives or agents, and their opinions or statements do not necessarily reflect ours. We expressly disclaim any liability for reliance on or misuse of information made available in such manner.",
        "Links to Other Sites: Our Website links to other websites that may collect personally identifiable information about you. shophyphen.in is not responsible for the privacy practices or the content of those linked websites.",
        "Your Consent: By using the Website and/or providing your information, you consent to the collection and use of the information you disclose on the Website in accordance with this Privacy Policy. Any changes to this Privacy Policy will be posted on this page so you are always aware of what information we collect, how we use it, and under what circumstances we disclose it.",
      ],
    },
    {
      id: "grievance-officer",
      heading: "8. Grievance Officer",
      paragraphs: [
        "In accordance with the Information Technology (Reasonable Security Practices and Procedures and Sensitive Personal Data or Information) Rules, 2011 and rules made thereunder, the contact details of the Proprietor & Grievance Officer are provided below:",
        "Srijan Rai (shophyphen.in), A-431, Durga Gali, Mandawali, Delhi - 110092 | Customer Care No.: +91-9004082257 | Email: care@shophyphen.in | Time: Mon to Sat (9:30 AM to 6:30 PM).",
      ],
    },
  ],
};

const TERMS_CONDITIONS: PolicyDoc = {
  title: "Terms & Conditions",
  eyebrow: "shophyphen.in • Srijan Rai",
  subtitle:
    "Electronic record in terms of the Information Technology Act, 2000 and Consumer Protection (E-Commerce) Rules, 2020 governing access and orders on shophyphen.in.",
  effectiveNote: "Last Updated: December 2026",
  sections: [
    {
      id: "electronic-record",
      heading: "1. Electronic Record & Binding Agreement",
      paragraphs: [
        "THIS DOCUMENT IS AN ELECTRONIC RECORD IN TERMS OF INFORMATION TECHNOLOGY ACT, 2000 (“IT ACT”) AND RULES ISSUED THEREUNDER, AS APPLICABLE AND THE PROVISIONS PERTAINING TO ELECTRONIC RECORDS IN VARIOUS STATUTES AS AMENDED BY THE IT ACT AND IS PUBLISHED IN ACCORDANCE WITH THE PROVISIONS OF APPLICABLE LAWS, INCLUDING THE CONSUMER PROTECTION (E-COMMERCE) RULES 2020 AND ANY AMENDMENTS THERETO, THAT REQUIRE PUBLISHING THE RULES AND REGULATIONS, PRIVACY POLICY AND TERMS AND CONDITIONS FOR ACCESS OR USAGE OF THE WEBSITE. THIS ELECTRONIC RECORD IS GENERATED BY A COMPUTER SYSTEM AND DOES NOT REQUIRE ANY PHYSICAL OR DIGITAL SIGNATURES.",
        "PLEASE READ THESE TERMS AND CONDITIONS (“T&C”) CAREFULLY. BY ACCESSING, BROWSING, USING SHOPHYPHEN.IN OR AVAILING ANY OF THE PRODUCTS OF SHOPHYPHEN.IN OPERATED BY SRIJAN RAI (HEREINAFTER REFERRED TO AS “WEBSITE”, “PLATFORM”, “US”, OR “WE”), YOU—INCLUDING ANY PERSON WHO BROWSES OR ORDERS PRODUCTS—AGREE TO BE BOUND BY ALL OF THE T&C MENTIONED HEREUNDER.",
        "ACCESSING, BROWSING OR OTHERWISE USING THIS WEBSITE INDICATES YOUR AGREEMENT TO THESE TERMS. If you do not agree to any of the terms enumerated in this T&C or the Policies, please do not use the Platform. We reserve the right to block any user and permanently disable any user account if we believe in our sole discretion that actions of such user breach our fair usage policy or T&C.",
        "Revision of T&C & Privacy Practices: We reserve the unilateral right to revise these T&C at any time by posting the new version on this Website. Your continued use of the Website following modifications constitutes acceptance of the revised T&C and Privacy Policy.",
      ],
    },
    {
      id: "products",
      heading: "2. Products, Offers, Proprietary Rights & Tax",
      paragraphs: [
        "Terms of Offer: The Website offers for sale certain products (“Products”), including trial products and products offered free of cost. Products described on the Website and any samples thereof are for personal use only; you may not sell or resell any Products or samples unless agreed otherwise. We reserve the right to cancel or reduce quantities or suspend availability without prior notice.",
        "While describing our Products on the Website, we endeavour to be as accurate as possible. However, the Website may contain typographical errors or inaccuracies relating to descriptions, pricing, or availability, and Product pictures are indicative. We reserve the right to correct errors or update information at any time (with intimation sent to the registered email ID and mobile number if after order submission).",
        "Customer Solicitation: By accessing the Website, placing an order, or sending information, you consent to receive transactional, promotional, and commercial communications via email, SMS, phone call, or Website notices.",
        "Proprietary Rights & Tax: All brand names, trademarks, trade dress, product packaging, layouts, images, text, graphics, logos, and software displayed on the Website remain the property of their respective owners and Kreative Beauty Private Limited. You may not copy, reproduce, duplicate, re-publish, re-sell, or distribute any Products or website material. You are responsible for paying any applicable taxes (GST) on purchases.",
      ],
    },
    {
      id: "eligibility-account",
      heading: "3. Eligibility, User Account & Website Security",
      paragraphs: [
        "Eligibility: You must be 18 years or older and capable of entering into a legally binding contract under the Indian Contract Act, 1872 to use the Website. Users under 18 may use the Website only with the involvement of a parent or guardian.",
        "Your Account: You may create and hold one non-transferable Account only, and you are responsible for maintaining confidentiality of your password and all activity under your Account. Notify us immediately if you suspect unauthorized access or security breach.",
        "Permitted Use & Security: You must abide by all applicable laws, must not resell website material, must not transmit spam or unlawful/harmful/defamatory/infringing content, and are prohibited from probing, scanning, disrupting, flooding, or violating Website security. Limited, non-exclusive, non-transferable license is granted solely for personal, non-commercial use. User-generated content posted on the Website grants the Company a perpetual, worldwide, royalty-free license in accordance with the Privacy Policy.",
        "Third-Party Links: Any links to third-party websites are provided solely for convenience without endorsement or liability.",
      ],
    },
    {
      id: "cancellations-refunds",
      heading: "4. Cancellations, Refunds & Returns Policy",
      paragraphs: [
        "As a valued customer, you may cancel your order before it is dispatched or within One (1) hour of placing it, depending on whichever comes first. Partial cancellations or cancelling individual items from an order after it has been placed are not allowed.",
        "To initiate a cancellation, contact us at 7262007070 and submit your request within One (1) hour of placing the order. Once dispatched or past the 1-hour window, cancellation requests cannot be accepted due to operational constraints.",
        "If you prepaid for your order and cancel within One (1) hour, we will initiate a full refund within 24–48 business hours once our team processes your request, and the amount is credited back to your original payment method within 5–7 working days.",
        "For hygiene reasons, we cannot accommodate order cancellations or returns after delivery. Damages due to neglect, improper usage, or wrong application are not covered. Gift kits are not applicable for exchange or refund, and exchanges due to allergic reactions are not applicable.",
      ],
    },
    {
      id: "shipping-payment",
      heading: "5. Shipping, Delivery & Payment Modes",
      paragraphs: [
        "Shipping & Delivery Policy: All orders ship FREE across India from our dispatch hubs with no minimum order value and a typical delivery period of 5 to 7 working days. In case of damaged, wrong, or incomplete orders, report the issue within 48 hours of delivery for a full refund or replacement. An unboxing video is recommended for damaged/wrong/incomplete order claims.",
        "Mode of Payment: All orders on shophyphen.in are 100% Prepaid via UPI, Credit Cards, Debit Cards, Net Banking, and supported Digital Wallets through encrypted PayU payment processing.",
      ],
    },
    {
      id: "disclaimers-liability",
      heading: "6. Disclaimer of Warranties, Health Disclaimer & Liability",
      paragraphs: [
        "Disclaimer of Warranties: Your use of the Website and/or Products is at your sole risk on an “as is” and “as available” basis without express or implied warranties of merchantability, fitness for a particular purpose, or non-infringement.",
        "Health Disclaimer: Our Products are not intended to diagnose, treat, cure, or prevent any disease. Consult a physician before use if pregnant, nursing, taking medication, or managing medical conditions. Results vary from person to person. Always perform a patch test on the hand before application and discontinue immediately if irritation occurs.",
        "Limitation of Liability, Termination & Indemnity: To the fullest extent permitted by law, shophyphen.in and its operator Srijan Rai shall not be liable for indirect, incidental, special, punitive, or consequential damages arising from Website use or interruption. No claim may be brought more than One (1) year after the cause of action arose. You agree to indemnify the Website operator against claims arising from breach of these T&C or applicable laws.",
      ],
    },
    {
      id: "governing-law-contact",
      heading: "7. Governing Law, Arbitration & Grievance Contact",
      paragraphs: [
        "Governing Law & Jurisdiction: These Terms and Policies shall be governed by the laws of India, with exclusive jurisdiction vested in the Courts at New Delhi, India. Disputes shall be referred to arbitration in accordance with the Arbitration and Conciliation Act, 1996 with the seat and venue in New Delhi. We are not liable for delays caused by Force Majeure events beyond reasonable control.",
        "Entire Agreement & Contact: This T&C constitutes the entire agreement between you and shophyphen.in (operated by Srijan Rai). For inquiries regarding Products or Terms, email care@shophyphen.in.",
        "Proprietor & Grievance Officer: Srijan Rai | Email: care@shophyphen.in | Phone: +91-9004082257 | Contact Days: Monday–Saturday (9:30 AM to 6:30 PM IST) | Registered Address: A-431, Durga Gali, Mandawali, Delhi - 110092, India.",
      ],
    },
  ],
};

const SHIPPING_POLICY: PolicyDoc = {
  title: "Shipping, Delivery & Returns Policy",
  eyebrow: "shophyphen.in • Srijan Rai",
  subtitle:
    "Dispatch timelines, FREE shipping on all orders (no minimum), 1-hour cancellation window, and 48-hour claim support across India.",
  effectiveNote: "Pan-India FREE Dispatch • No Minimum Order",
  sections: [
    {
      id: "delivery-timeline",
      heading: "1. Shipping Fees & Delivery Timeline",
      paragraphs: [
        "Every order on shophyphen.in qualifies for FREE standard shipping across India — with no minimum order value requirement.",
        "Orders are dispatched from A-431, Durga Gali, Mandawali, Delhi - 110092 and partner fulfillment centers across the country, with a typical delivery period of 5 to 7 working days. Live shipment tracking is available on our Order Status page.",
      ],
    },
    {
      id: "cancellations",
      heading: "2. Order Cancellations & Refunds",
      paragraphs: [
        "You may cancel your order before it is dispatched or within One (1) hour of placing it, whichever comes first. Contact us at 7262007070 or care@shophyphen.in immediately with your Order ID. Partial item cancellations after order placement are not allowed.",
        "Prepaid orders cancelled within the eligible 1-hour pre-dispatch window receive a full refund initiated within 24–48 business hours, credited to your original payment method in 5–7 working days.",
      ],
    },
    {
      id: "damaged-wrong",
      heading: "3. Damaged, Wrong or Incomplete Orders",
      paragraphs: [
        "For hygiene reasons, opened or delivered skincare items cannot be returned or exchanged. Gift kits and allergic reactions are also excluded from exchange/refund.",
        "However, in the event you receive a damaged, wrong, or incomplete order, report it within 48 hours of delivery to care@shophyphen.in or WhatsApp +91 9004082257 (an unboxing video is recommended) for a prompt replacement or full refund.",
      ],
    },
  ],
};

const REFUND_POLICY: PolicyDoc = {
  title: "Refund & Cancellation Policy",
  eyebrow: "shophyphen.in • Srijan Rai",
  subtitle:
    "Clear pre-dispatch order cancellation window, prepaid refund timelines, and 48-hour damaged or incorrect shipment protection.",
  effectiveNote: "24–48 Hr Initiation • 5–7 Working Day Bank Credit",
  sections: [
    {
      id: "cancellation-window",
      heading: "1. Order Cancellation Policy",
      paragraphs: [
        "You may cancel any prepaid order before dispatch or within One (1) hour of placing it, whichever occurs earlier. Partial cancellations of individual items from a multi-item order are not supported once placed.",
        "To request cancellation, email care@shophyphen.in or call/WhatsApp +91 9004082257 (Cancellation desk: 7262007070) immediately with your Order ID.",
      ],
    },
    {
      id: "refund-timeline",
      heading: "2. Refund Processing & Timelines",
      paragraphs: [
        "For eligible cancellations made before dispatch (within 1 hour of order placement) or approved damaged/wrong-item claims, we initiate 100% of the paid amount within 24–48 business hours.",
        "Refunds are credited strictly back to the original payment source (UPI, Credit Card, Debit Card, or NetBanking) within 5–7 working days depending on your issuing bank.",
      ],
    },
    {
      id: "returns-eligibility",
      heading: "3. Damaged, Wrong or Missing Items",
      paragraphs: [
        "Due to cosmetic hygiene standards, opened or delivered skincare products cannot be returned after delivery unless damaged, defective, wrong, or incomplete on arrival.",
        "Please share an unboxing video and order ID within 48 hours of delivery with our New Delhi support desk (Srijan Rai, A-431, Durga Gali, Mandawali, Delhi - 110092 • care@shophyphen.in) for a free replacement or full refund.",
      ],
    },
  ],
};

const POLICIES: Record<string, PolicyDoc> = {
  "privacy-policy": PRIVACY_POLICY,
  terms: TERMS_CONDITIONS,
  "terms-conditions": TERMS_CONDITIONS,
  "shipping-policy": SHIPPING_POLICY,
  "refund-policy": REFUND_POLICY,
};

export async function generateStaticParams() {
  return Object.keys(POLICIES).map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const pol = POLICIES[slug];
  if (!pol) return { title: "Policy Not Found" };
  const canonicalSlug = slug === "terms" ? "terms-conditions" : slug;
  return buildPageMetadata({
    title: pol.title,
    description: pol.subtitle,
    canonicalPath: `/policies/${canonicalSlug}`,
    indexable: slug !== "terms",
  });
}

export default async function PolicyPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const policy = POLICIES[slug];
  if (!policy) notFound();

  return (
    <div className="bg-[var(--color-bg-primary)] py-12 lg:py-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            buildBreadcrumbSchema([
              { name: "Home", path: "/" },
              { name: "Policies", path: "/contact" },
              {
                name: policy.title,
                path: `/policies/${slug === "terms" ? "terms-conditions" : slug}`,
              },
            ])
          ),
        }}
      />
      <div className="container-editorial">
        {/* Header Banner */}
        <div className="rounded-3xl border border-[#DCE8F6] bg-gradient-to-br from-[#EAF2FB] via-[#F6F9FE] to-[#FFFDF8] p-7 shadow-[var(--shadow-soft)] sm:p-10">
          <Link
            href="/contact"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#121212]/70 hover:text-[#121212]"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Customer Care
          </Link>

          <div className="mt-4 flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--color-accent-lime)] px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#121212]">
              <ShieldCheck className="h-3.5 w-3.5" /> {policy.eyebrow}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--color-border-subtle)] bg-white px-3.5 py-1 text-[11px] font-semibold text-[#121212]">
              <FileText className="h-3.5 w-3.5 text-[var(--color-accent-cobalt)]" />
              {policy.effectiveNote}
            </span>
          </div>

          <h1 className="mt-4 font-display text-[var(--text-h1)] font-semibold text-[#121212]">
            {policy.title}
          </h1>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-[var(--color-ink-secondary)] sm:text-base">
            {policy.subtitle}
          </p>
        </div>

        {/* Sticky Table of Contents + Full Legal Document */}
        <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <aside className="lg:col-span-4">
            <div className="sticky top-28 space-y-5 rounded-3xl border border-[var(--color-border-subtle)] bg-white p-6 shadow-[var(--shadow-soft)]">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--color-accent-cobalt)]">
                Quick Jump
              </p>
              <nav aria-label="Policy sections" className="space-y-1.5">
                {policy.sections.map((sec) => (
                  <a
                    key={sec.id}
                    href={`#${sec.id}`}
                    className="block rounded-xl px-3 py-2 text-xs font-medium text-[var(--color-ink-secondary)] transition-colors hover:bg-[var(--color-bg-well)] hover:text-[#121212]"
                  >
                    {sec.heading}
                  </a>
                ))}
              </nav>

              <div className="border-t border-[var(--color-border-subtle)] pt-4">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--color-ink-muted)]">
                  Related Documents
                </p>
                <div className="mt-2.5 flex flex-wrap gap-2 text-xs font-semibold">
                  <Link
                    href="/policies/privacy-policy"
                    className={`rounded-full px-3.5 py-1.5 ${
                      slug === "privacy-policy"
                        ? "bg-[#121212] text-white"
                        : "bg-[var(--color-bg-well)] text-[#121212] hover:bg-[var(--color-accent-lime)]"
                    }`}
                  >
                    Privacy Policy
                  </Link>
                  <Link
                    href="/policies/terms-conditions"
                    className={`rounded-full px-3.5 py-1.5 ${
                      slug === "terms" || slug === "terms-conditions"
                        ? "bg-[#121212] text-white"
                        : "bg-[var(--color-bg-well)] text-[#121212] hover:bg-[var(--color-accent-lime)]"
                    }`}
                  >
                    Terms &amp; Conditions
                  </Link>
                  <Link
                    href="/policies/shipping-policy"
                    className={`rounded-full px-3.5 py-1.5 ${
                      slug === "shipping-policy"
                        ? "bg-[#121212] text-white"
                        : "bg-[var(--color-bg-well)] text-[#121212] hover:bg-[var(--color-accent-lime)]"
                    }`}
                  >
                    Shipping &amp; Returns
                  </Link>
                  <Link
                    href="/policies/refund-policy"
                    className={`rounded-full px-3.5 py-1.5 ${
                      slug === "refund-policy"
                        ? "bg-[#121212] text-white"
                        : "bg-[var(--color-bg-well)] text-[#121212] hover:bg-[var(--color-accent-lime)]"
                    }`}
                  >
                    Refund Policy
                  </Link>
                </div>
              </div>
            </div>
          </aside>

          <div className="space-y-6 lg:col-span-8">
            {policy.sections.map((sec) => (
              <section
                key={sec.id}
                id={sec.id}
                className="scroll-mt-28 rounded-3xl border border-[var(--color-border-subtle)] bg-white p-6 shadow-[var(--shadow-soft)] sm:p-8"
              >
                <h2 className="font-display text-lg font-semibold text-[#121212] sm:text-xl">
                  {sec.heading}
                </h2>
                <div className="mt-4 space-y-3.5 text-sm leading-relaxed text-[var(--color-ink-secondary)]">
                  {sec.paragraphs.map((p, idx) => (
                    <p key={idx}>{p}</p>
                  ))}
                </div>
              </section>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
