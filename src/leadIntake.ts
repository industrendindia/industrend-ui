const inbox = 'industrendindia@gmail.com'

export function openLeadEmail(kind: 'Seller registration' | 'Business enquiry', form: FormData) {
  const query = new URLSearchParams(window.location.search)
  const source = query.get('utm_source')?.trim().slice(0, 80) || 'Indus Trend website'
  const partner = query.get('partner')?.trim().slice(0, 80)
  const body = [
    ...Array.from(form.entries()).flatMap(([label, value]) =>
      typeof value === 'string' && value.trim() ? [label + ': ' + value.trim()] : []
    ),
    'Reported source: ' + source,
    ...(partner ? ['Reported exhibition partner: ' + partner] : []),
  ].join('\r\n')
  window.location.href = 'mailto:' + inbox + '?subject=' + encodeURIComponent('[Indus Trend Lead] ' + kind) + '&body=' + encodeURIComponent(body)
}
