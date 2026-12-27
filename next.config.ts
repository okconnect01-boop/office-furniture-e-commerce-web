import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Ne pas annoncer la technologie utilisée (pas d'en-tête X-Powered-By).
  poweredByHeader: false,
  async headers() {
    return [
      {
        // En-têtes de sécurité communs à toutes les réponses. La Content-Security-Policy, propre à chaque page
        // (nonce), et la protection contre l'affichage dans un cadre sont ajoutées par src/proxy.ts.
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          // Le micro n'est autorisé que pour le site lui-même (conversation vocale avec l'assistant),
          // jamais pour un contenu tiers intégré. Caméra, géolocalisation et paiement restent interdits.
          { key: "Permissions-Policy", value: "camera=(), microphone=(self), geolocation=(), payment=(), usb=()" },
          // HTTPS imposé par le navigateur pendant 6 mois après la première visite (ignoré en HTTP simple).
          { key: "Strict-Transport-Security", value: "max-age=15552000" },
          { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
          { key: "X-Permitted-Cross-Domain-Policies", value: "none" },
        ],
      },
    ];
  },
};

export default nextConfig;
