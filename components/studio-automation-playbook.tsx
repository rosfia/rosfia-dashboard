'use client'

import { CalendarClock, CircleAlert, ClipboardCheck, FileCheck2, Handshake, PackageCheck, ReceiptText, Sparkles, UserRoundCheck, type LucideIcon } from 'lucide-react'

type Automation = {
  title: string
  stage: string
  trigger: string
  action: string
  benefit: string
  safeguard: string
  icon: LucideIcon
}

const automations: Automation[] = [
  {
    title: 'দ্রুত enquiry response',
    stage: 'Lead intake',
    trigger: 'নতুন enquiry CRM-এ বৈধভাবে সংরক্ষিত হলে।',
    action: 'একজন দায়িত্বপ্রাপ্ত owner নির্ধারণ করে পরবর্তী কর্মদিবসের follow-up task তৈরি করুন; source ও project type সংরক্ষণ করুন।',
    benefit: 'নতুন সম্ভাব্য client-এর সঙ্গে যোগাযোগ বাদ পড়ে যাওয়ার ঝুঁকি কমে।',
    safeguard: 'শুধু গ্রহণ করা enquiry-তে চালান—WhatsApp click বা অসম্পূর্ণ form-কে lead ধরে নয়।',
    icon: Sparkles,
  },
  {
    title: 'Lead qualification reminder',
    stage: 'Enquiry follow-up',
    trigger: 'Enquiry-তে যোগাযোগের ফল বা qualification details অনুপস্থিত থাকলে।',
    action: 'Room/property type, service area, budget range, decision maker ও target start date পূরণের reminder দিন।',
    benefit: 'Consultation-এর আগে studio বুঝতে পারে কাজটি fit কি না।',
    safeguard: 'Fit বা budget অনুমান করে পূরণ করবেন না; owner-ই CRM stage নিশ্চিত করবেন।',
    icon: UserRoundCheck,
  },
  {
    title: 'Site visit ও measurement checklist',
    stage: 'Consultation & site visit',
    trigger: 'Client site visit বা measurement-এর সময় নিশ্চিত করলে।',
    action: 'তারিখসহ calendar task ও checklist তৈরি করুন—ঠিকানা, access, room measurements, existing-condition photos এবং client priorities।',
    benefit: 'দল প্রস্তুত থাকে এবং site visit-এর জরুরি তথ্য এক জায়গায় মেলে।',
    safeguard: 'Client সময় নিশ্চিত না করা পর্যন্ত visit booked হিসেবে চিহ্নিত নয়।',
    icon: CalendarClock,
  },
  {
    title: 'Quote follow-up ও expiry alert',
    stage: 'Proposal & approval',
    trigger: 'Quote পাঠানো হলে এবং তার validity date কাছে এলে।',
    action: 'Owner-কে follow-up task দিন; client-এর প্রশ্ন, revision request বা সিদ্ধান্ত CRM-এ নথিভুক্ত করুন।',
    benefit: 'প্রস্তাবের পরবর্তী পদক্ষেপ ও quote expiry চোখে থাকে।',
    safeguard: 'Client-এর স্পষ্ট অনুমোদন ছাড়া quote-কে accepted বা project-কে won করবেন না।',
    icon: FileCheck2,
  },
  {
    title: 'Approved quote থেকে project kickoff',
    stage: 'Project handoff',
    trigger: 'Owner client-এর acceptance যাচাই করে quote-কে accepted করলে।',
    action: 'Project record খোলার জন্য confirmation দিন এবং scope, design fee, budget, target handover ও booking milestone সাজান।',
    benefit: 'Sales থেকে delivery-তে scope ও financial context হারায় না।',
    safeguard: 'শুধু verified approval-এ project তৈরি হবে; draft quote থেকে নয়।',
    icon: Handshake,
  },
  {
    title: 'Design ও installation milestone task',
    stage: 'Project delivery',
    trigger: 'Project-এর অনুমোদিত milestone বা due date যোগ/আপডেট হলে।',
    action: 'Design approval, sample sign-off, procurement, installation, snagging ও handover-এর owner-assigned task সাজান।',
    benefit: 'Client decision ও site readiness-এর ওপর নির্ভরশীল কাজ আগে থেকে দৃশ্যমান হয়।',
    safeguard: 'Scope change owner/client অনুমোদন না করা পর্যন্ত মূল schedule বদলাবেন না।',
    icon: ClipboardCheck,
  },
  {
    title: 'Supplier ও material delivery alert',
    stage: 'Procurement',
    trigger: 'Project-এ sample approval, material order বা supplier delivery date pending থাকলে।',
    action: 'Supplier, finish/sample status, lead time এবং delivery check করার নির্দিষ্ট task তৈরি করুন।',
    benefit: 'Material delay site installation-কে আটকে দেওয়ার আগেই ধরা পড়ে।',
    safeguard: 'Supplier-এর নিশ্চিত তথ্য ছাড়া delivery date বা stock status অনুমান করবেন না।',
    icon: PackageCheck,
  },
  {
    title: 'Invoice ও payment follow-up',
    stage: 'Cash flow',
    trigger: 'Invoice due date কাছে এলে বা balance বকেয়া থাকলে।',
    action: 'Outstanding balance দেখিয়ে owner-কে collection follow-up task দিন এবং payment ledger আপডেট করতে বলুন।',
    benefit: 'মিলestone অনুযায়ী পাওনা ও cash flow নিয়মিত নজরে থাকে।',
    safeguard: 'Payment যাচাই করে ledger-এ নথিভুক্ত না হওয়া পর্যন্ত invoice paid দেখাবেন না; client messaging চালুর আগে consent ও channel setup লাগবে।',
    icon: ReceiptText,
  },
  {
    title: 'Handover, feedback ও referral',
    stage: 'Project closeout',
    trigger: 'Owner project-কে complete করে handover নিশ্চিত করলে।',
    action: 'Snag closure, final walkthrough, care instructions ও client sign-off checklist দিন; পরে feedback request-এর reminder তৈরি করুন।',
    benefit: 'প্রতিটি project-এর অভিজ্ঞতা শেখা ও referral-এর সুযোগ পাওয়া যায়।',
    safeguard: 'Project photo বা testimonial marketing-এ ব্যবহারের আগে client-এর আলাদা অনুমতি নিন।',
    icon: CircleAlert,
  },
]

export function StudioAutomationPlaybook() {
  return (
    <section className="growth-automation" aria-labelledby="automation-playbook-title">
      <div className="growth-panel-heading">
        <div>
          <span className="panel-kicker">INTERIOR BUSINESS · CRM PLAYBOOK</span>
          <h2 id="automation-playbook-title">স্টুডিওর কাজের জন্য প্রস্তাবিত automation</h2>
          <p>সহজভাবে: কখন automation শুরু হবে, এটি কী কাজ করবে, আপনার কী উপকার হবে, আর কোন ধাপে owner-এর অনুমতি লাগবে। Enquiry থেকে handover—পুরো client journey এক জায়গায়।</p>
        </div>
        <span className="growth-honesty"><ClipboardCheck size={14} /> Blueprint only</span>
      </div>

      <div className="growth-automation-notice" role="note">
        <CircleAlert size={17} aria-hidden="true" />
        <p><strong>এগুলো এখনো চালু automation নয়।</strong> এখানে প্রতিটি workflow-এর পরিকল্পনা দেখানো হচ্ছে; কোনো email, WhatsApp message, task বা payment action স্বয়ংক্রিয়ভাবে পাঠানো/সম্পন্ন হয় না। চালু করতে হলে trigger, owner, consent এবং connected service আলাদাভাবে configure করতে হবে।</p>
      </div>

      <div className="growth-automation-grid">
        {automations.map(({ title, stage, trigger, action, benefit, safeguard, icon: Icon }) => (
          <article className="growth-automation-card" key={title}>
            <div className="growth-automation-card-top">
              <span className="growth-automation-icon"><Icon size={17} aria-hidden="true" /></span>
              <span className="growth-automation-stage">{stage}</span>
            </div>
            <h3>{title}</h3>
            <div className="growth-automation-detail"><strong>কখন শুরু হবে</strong><p>{trigger}</p></div>
            <div className="growth-automation-detail"><strong>কি করবে</strong><p>{action}</p></div>
            <div className="growth-automation-detail"><strong>কেন উপকারী</strong><p>{benefit}</p></div>
            <div className="growth-automation-guardrail"><strong>নিরাপত্তা / owner check</strong><p>{safeguard}</p></div>
          </article>
        ))}
      </div>
    </section>
  )
}
