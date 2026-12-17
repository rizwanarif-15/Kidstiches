const WHATSAPP_CHAT_URL = "https://wa.me/923704640528";

export function WhatsAppFloat() {
  return (
    <a
      href={WHATSAPP_CHAT_URL}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with Kids Stitch on WhatsApp"
      title="Chat with us on WhatsApp"
      className="fixed bottom-6 right-6 z-[60] grid h-14 w-14 place-items-center rounded-full bg-[#25D366] text-white shadow-xl transition-transform duration-200 hover:scale-110 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#25D366]/40 sm:bottom-7 sm:right-7 sm:h-16 sm:w-16"
    >
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="h-8 w-8 sm:h-9 sm:w-9">
        <path d="M12.031 2C6.495 2 2 6.495 2 12.031c0 1.766.46 3.424 1.266 4.869L2 22l5.242-1.258c1.402.775 3.011 1.289 4.789 1.289 5.536 0 10.031-4.495 10.031-10.031S17.567 2 12.031 2zm5.836 14.199c-.244.688-1.229 1.298-1.996 1.464-.525.114-1.21.206-3.518-.75-2.951-1.222-4.85-4.225-4.997-4.421-.143-.196-1.19-1.583-1.19-3.014 0-1.431.751-2.136 1.018-2.428.267-.293.584-.366.779-.366.195 0 .39.002.56.01.18.01.423-.069.662.505.244.584.829 2.023.902 2.17.073.146.122.317-.024.512-.098.195-.146.317-.293.488-.146.171-.307.382-.439.512-.146.146-.3.305-.13.598.17.293.759 1.252 1.628 2.026 1.118.995 2.06 1.303 2.353 1.45.293.146.463.122.634-.073.17-.195.731-.854.927-1.146.195-.293.39-.244.658-.146.268.098 1.707.805 2 .951.293.146.488.22.56.341.073.122.073.707-.171 1.395z" />
      </svg>
    </a>
  );
}
