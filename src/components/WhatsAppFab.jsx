import { waLink } from '../utils/whatsapp.js'
export default function WhatsAppFab() {
  return <a className="fab" href={waLink('Olá, vim pelo site da First Connection e gostaria de pedir um orçamento.')} aria-label="WhatsApp">💬</a>
}
