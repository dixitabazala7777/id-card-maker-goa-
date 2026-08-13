import fs from 'fs';
import path from 'path';
import { QRService } from './qrService.js';

export class GraphicService {
  /**
   * Generate an SVG-based ultra high-res Goa Event Card poster (1080x1350)
   * This is served as a high-fidelity image or rendered dynamically.
   */
  static async generateLocalGraphic({
    uniqueId,
    slug,
    name,
    role,
    company,
    event,
    templateId = 'jungle',
    photoUrl,
    publicUrl,
    outputPath,
  }) {
    const targetUrl = `${publicUrl}/f/${slug}`;
    const qrDataUrl = await QRService.generateDataURL(targetUrl, { width: 180 });

    // Select color palette & theme variables based on templateId
    const theme = this.getThemeConfig(templateId);

    const safeName = (name || 'GOA TRAVELER').toUpperCase();
    const safeRole = role || 'Goa Story Explorer';
    const safeEvent = event || 'Goa 2026 • Tropical Experience';
    const safeCompany = company ? ` • ${company}` : '';

    // Convert photo URL to base64 Data URL if local file on disk
    let photoDataUrl = null;
    if (photoUrl) {
      const cleanPath = photoUrl.startsWith('/') ? photoUrl.substring(1) : photoUrl;
      const localFilePath = path.resolve(process.cwd(), cleanPath);
      if (fs.existsSync(localFilePath)) {
        try {
          const imageBuffer = fs.readFileSync(localFilePath);
          const ext = path.extname(localFilePath).toLowerCase();
          const mimeType = ext === '.png' ? 'image/png' : ext === '.webp' ? 'image/webp' : 'image/jpeg';
          photoDataUrl = `data:${mimeType};base64,${imageBuffer.toString('base64')}`;
        } catch (e) {
          console.error('Error reading photo file for SVG embed:', e.message);
        }
      } else {
        // Fallback: Use photoUrl HTTP path directly if remote or data URL
        photoDataUrl = photoUrl;
      }
    }

    const svgContent = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1350" width="1080" height="1350">
  <defs>
    <!-- Background Gradients -->
    <linearGradient id="bgGradient" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${theme.bgStart}" />
      <stop offset="50%" stop-color="${theme.bgMid}" />
      <stop offset="100%" stop-color="${theme.bgEnd}" />
    </linearGradient>

    <!-- Golden Hour Glow -->
    <radialGradient id="sunGlow" cx="50%" cy="20%" r="60%">
      <stop offset="0%" stop-color="${theme.glowColor}" stop-opacity="0.35" />
      <stop offset="100%" stop-color="${theme.bgStart}" stop-opacity="0" />
    </radialGradient>

    <!-- Card Inner Glass Effect -->
    <linearGradient id="cardGlass" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.07" />
      <stop offset="100%" stop-color="#FFFFFF" stop-opacity="0.02" />
    </linearGradient>

    <!-- Gold Accent Gradient -->
    <linearGradient id="goldGradient" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#E07A5F" />
      <stop offset="50%" stop-color="#F4A261" />
      <stop offset="100%" stop-color="#E9C46A" />
    </linearGradient>

    <clipPath id="avatarClip">
      <rect x="240" y="240" width="600" height="480" rx="32" />
    </clipPath>

    <style>
      .title-text { font-family: 'Fraunces', Georgia, serif; font-weight: 700; fill: ${theme.textColor}; }
      .body-text { font-family: 'Manrope', 'Helvetica Neue', sans-serif; fill: ${theme.textColor}; }
      .accent-text { font-family: 'Manrope', sans-serif; font-weight: 700; fill: ${theme.accentColor}; }
    </style>
  </defs>

  <!-- Base Canvas Background -->
  <rect width="1080" height="1350" fill="url(#bgGradient)" />

  <!-- Sun Glow Overlay -->
  <circle cx="540" cy="200" r="700" fill="url(#sunGlow)" />

  <!-- Tropical Jungle Leaf Overlay Silhouettes -->
  <g opacity="0.15" fill="${theme.accentColor}">
    <!-- Top Left Monstera Leaf -->
    <path d="M-50 -50 C150 50, 300 150, 200 350 C100 250, 50 150, -50 -50 Z" />
    <path d="M-80 100 C100 200, 250 300, 150 500 C50 400, -20 250, -80 100 Z" />
    <!-- Top Right Palm Frond -->
    <path d="M1130 -30 C950 80, 800 220, 880 400 C1000 300, 1050 180, 1130 -30 Z" />
    <!-- Bottom Left Safari Vines -->
    <path d="M-40 1000 C150 1100, 220 1250, 100 1400 C-20 1300, -50 1150, -40 1000 Z" />
    <!-- Bottom Right Monstera -->
    <path d="M1120 950 C920 1050, 850 1200, 1020 1380 C1100 1250, 1150 1100, 1120 950 Z" />
  </g>

  <!-- Decorative Border Frame -->
  <rect x="50" y="50" width="980" height="1250" rx="36" fill="none" stroke="${theme.accentColor}" stroke-opacity="0.3" stroke-width="3" />
  <rect x="65" y="65" width="950" height="1220" rx="24" fill="none" stroke="${theme.accentColor}" stroke-opacity="0.15" stroke-width="1.5" stroke-dasharray="8 8" />

  <!-- Header Branding Badge -->
  <g transform="translate(540, 130)">
    <rect x="-180" y="-35" width="360" height="70" rx="35" fill="#063B2A" fill-opacity="0.85" stroke="${theme.accentColor}" stroke-width="2" />
    <text x="0" y="10" text-anchor="middle" class="accent-text" font-size="24" letter-spacing="4">FRAME IN GOA</text>
  </g>

  <!-- Photo Container Card -->
  <g transform="translate(0, 30)">
    <!-- Photo Shadow & Border -->
    <rect x="230" y="230" width="620" height="500" rx="38" fill="none" stroke="${theme.accentColor}" stroke-opacity="0.5" stroke-width="4" />
    
    <!-- User Photo or Placeholder Box -->
    <g clip-path="url(#avatarClip)">
      <rect x="240" y="240" width="600" height="480" fill="#0B2B20" />
      ${
        photoDataUrl
          ? `<image href="${photoDataUrl}" x="240" y="240" width="600" height="480" preserveAspectRatio="xMidYMid slice" />`
          : `<rect x="240" y="240" width="600" height="480" fill="#134735" />
             <text x="540" y="470" text-anchor="middle" class="title-text" font-size="64" fill="#E07A5F">🌴 GOA</text>`
      }
    </g>

    <!-- Unique ID Tag Badge on Photo -->
    <g transform="translate(540, 700)">
      <rect x="-140" y="-22" width="280" height="44" rx="22" fill="#063B2A" stroke="${theme.accentColor}" stroke-width="2" />
      <text x="0" y="7" text-anchor="middle" class="body-text" font-size="20" font-weight="700" fill="${theme.accentColor}">${uniqueId}</text>
    </g>
  </g>

  <!-- User Details Info Section -->
  <g transform="translate(540, 830)">
    <!-- User Name -->
    <text x="0" y="0" text-anchor="middle" class="title-text" font-size="52" letter-spacing="1">${safeName}</text>
    
    <!-- Role & Company -->
    <text x="0" y="55" text-anchor="middle" class="body-text" font-size="28" fill="#F4F1EA" opacity="0.95">${safeRole}${safeCompany}</text>
    
    <!-- Event Badge Tag -->
    <g transform="translate(0, 95)">
      <rect x="-240" y="-22" width="480" height="44" rx="22" fill="url(#cardGlass)" stroke="${theme.accentColor}" stroke-opacity="0.3" stroke-width="1.5" />
      <text x="0" y="6" text-anchor="middle" class="body-text" font-size="22" font-weight="600" fill="${theme.accentColor}">🌿 ${safeEvent}</text>
    </g>
  </g>

  <!-- Footer Section with QR Code and Tagline -->
  <g transform="translate(110, 1050)">
    <!-- Left Box: Tagline & Hashtag -->
    <g transform="translate(0, 30)">
      <text x="0" y="25" class="body-text" font-size="24" font-weight="700" fill="#F4F1EA">Turn your Goa moment into a story.</text>
      <text x="0" y="65" class="body-text" font-size="20" opacity="0.8" fill="#E8E2D5">Scan to view full memory &amp; verified frame</text>
      <text x="0" y="105" class="accent-text" font-size="26" letter-spacing="2">#FrameInGoa</text>
    </g>

    <!-- Right Box: High-Contrast QR Code Container -->
    <g transform="translate(640, -10)">
      <!-- White card container for reliable scanning -->
      <rect x="-15" y="-15" width="200" height="200" rx="20" fill="#FFFFFF" filter="drop-shadow(0px 8px 16px rgba(0,0,0,0.3))" />
      <image href="${qrDataUrl}" x="0" y="0" width="170" height="170" />
      <text x="85" y="172" text-anchor="middle" font-family="Manrope, sans-serif" font-size="12" font-weight="800" fill="#063B2A">SCAN ME</text>
    </g>
  </g>

  <!-- Bottom Subtle Line -->
  <line x1="150" y1="1275" x2="930" y2="1275" stroke="${theme.accentColor}" stroke-opacity="0.2" stroke-width="1" />
  <text x="540" y="1305" text-anchor="middle" class="body-text" font-size="16" opacity="0.5" letter-spacing="3">FRAME IN GOA OFFICIAL CERTIFIED CARD</text>
</svg>
`;

    // Ensure output folder exists
    const dir = path.dirname(outputPath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }

    fs.writeFileSync(outputPath, svgContent, 'utf-8');
    return outputPath;
  }

  /**
   * Theme configuration lookup
   */
  static getThemeConfig(templateId) {
    const themes = {
      jungle: {
        bgStart: '#063B2A',
        bgMid: '#0D5C46',
        bgEnd: '#042017',
        accentColor: '#E07A5F',
        glowColor: '#F4A261',
        textColor: '#F4F1EA',
      },
      sunset: {
        bgStart: '#1B3B2B',
        bgMid: '#2C4E3B',
        bgEnd: '#8B4513',
        accentColor: '#F4A261',
        glowColor: '#E76F51',
        textColor: '#FFFFFF',
      },
      safari: {
        bgStart: '#0F3025',
        bgMid: '#1C4A3A',
        bgEnd: '#0A221A',
        accentColor: '#E9C46A',
        glowColor: '#F4A261',
        textColor: '#F4F1EA',
      },
      luxury: {
        bgStart: '#042017',
        bgMid: '#0D382B',
        bgEnd: '#02120D',
        accentColor: '#D4AF37',
        glowColor: '#FFD700',
        textColor: '#FFFFFF',
      },
      beach: {
        bgStart: '#094837',
        bgMid: '#0E5C47',
        bgEnd: '#1D7860',
        accentColor: '#52B788',
        glowColor: '#74C69D',
        textColor: '#F4F1EA',
      },
    };

    return themes[templateId] || themes.jungle;
  }
}
