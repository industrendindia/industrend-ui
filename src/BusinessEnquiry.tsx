import { useState, type FormEvent } from 'react'
import { openLeadEmail } from './leadIntake'

export default function BusinessEnquiry({ service, services }: { service: string; services: string[] }) {
  const [draftOpened, setDraftOpened] = useState(false)

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    openLeadEmail('Business enquiry', new FormData(event.currentTarget))
    setDraftOpened(true)
  }

  return (
    <form onSubmit={submit}>
      <label>Your name<input name="Name" autoComplete="name" required maxLength={100} /></label>
      <label>Business name<input name="Business" autoComplete="organization" required maxLength={120} /></label>
      <label>City<input name="City" autoComplete="address-level2" required maxLength={100} /></label>
      <label>Contact number<input name="Contact Number" type="tel" autoComplete="tel" required maxLength={24} /></label>
      <label>Email ID (optional)<input name="Email ID" type="email" autoComplete="email" maxLength={160} /></label>
      <label>I’m interested in<select key={service} name="Service" defaultValue={service}>{services.map((item) => <option key={item}>{item}</option>)}</select></label>
      <label>What do you need help with?<textarea name="Requirement" rows={4} required maxLength={500} /></label>
      <button type="submit">Open business enquiry email ↗</button>
      <small role="status">{draftOpened ? 'Review the draft in your email app and send it to submit your enquiry.' : 'Your email app will open so you can review and send the enquiry.'}</small>
    </form>
  )
}
