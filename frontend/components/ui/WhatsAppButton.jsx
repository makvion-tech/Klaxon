import { MessageCircle } from 'lucide-react'
import { whatsappLink } from '../content'

export default function WhatsAppButton() {
    return (
        <a
            href={whatsappLink()}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Chat with us on WhatsApp"
            className="fixed z-40 right-4 bottom-4 sm:right-6 sm:bottom-6 inline-flex items-center gap-2 bg-[#25D366] text-forest-950 font-body font-semibold text-sm pl-4 pr-5 py-3 rounded-full shadow-lg hover:brightness-95 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-forest-900"
        >
            <MessageCircle className="w-5 h-5" />
            WhatsApp
        </a>
    )
}