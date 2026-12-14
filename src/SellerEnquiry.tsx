import { useState, type FormEvent } from 'react'
import { ArrowRight } from 'lucide-react'
import { indianStates } from './indiaStates'
import { openLeadEmail } from './leadIntake'
import './seller-onboarding.css'

export type SellerEnquiryRecord = { name: string; mobile: string; email: string; business: string; state: string; message: string; createdAt: string }

export default function SellerEnquiry() {
  const [draftOpened, setDraftOpened] = useState(false)

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    openLeadEmail('Seller registration', new FormData(event.currentTarget))
    setDraftOpened(true)
  }

  return (
    <main className="seller-onboarding" id="main">
      <section className="seller-page seller-narrow">
        <span className="seller-kicker">INDUS TREND SELLER NETWORK</span>
        <h1>List my products</h1>
        <p>Tell us about your business and the products you would like to list.</p>
        <form className="seller-form-card" onSubmit={submit}>
          <div className="seller-enquiry-grid">
            <label>Your name<input name="Name" autoComplete="name" required maxLength={100} /></label>
            <label>Business name<input name="Business" autoComplete="organization" required maxLength={120} /></label>
            <label>Contact number<input name="Contact Number" type="tel" autoComplete="tel" required maxLength={24} /></label>
            <label>Email ID (optional)<input name="Email ID" type="email" autoComplete="email" maxLength={160} /></label>
            <label>City<input name="City" autoComplete="address-level2" required maxLength={100} /></label>
            <label>State<select name="State" defaultValue="Maharashtra">{indianStates.map((state) => <option key={state}>{state}</option>)}<option>Outside India</option></select></label>
            <label className="seller-enquiry-full">What would you like to sell?<textarea name="Products" rows={4} required maxLength={500} /></label>
          </div>
          <button className="seller-primary" type="submit">Open seller enquiry email <ArrowRight /></button>
          <p role="status">{draftOpened ? 'Review the draft in your email app and send it to submit your enquiry.' : 'Your email app will open so you can review and send the enquiry.'}</p>
        </form>
      </section>
    </main>
  )
}
