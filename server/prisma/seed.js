import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database for Frame in Goa...');

  // Create Admin User
  const passwordHash = await bcrypt.hash('admin123', 10);
  const admin = await prisma.adminUser.upsert({
    where: { username: 'admin' },
    update: {},
    create: {
      username: 'admin',
      passwordHash,
      name: 'Goa Admin',
      role: 'SUPERADMIN',
    },
  });
  console.log('✅ Admin user created:', admin.username);

  // Seed Templates
  const templates = [
    {
      templateId: 'jungle',
      name: 'Goa Jungle',
      description: 'Deep forest green foliage with lush monstera and tropical vines.',
      configuration: JSON.stringify({
        bgGradient: 'from-[#063B2A] to-[#0A261D]',
        accentColor: '#E07A5F',
        textColor: '#F4F1EA',
        cardBorder: 'rgba(224, 122, 95, 0.3)',
        themeStyle: 'jungle',
      }),
      active: true,
    },
    {
      templateId: 'sunset',
      name: 'Goa Sunset',
      description: 'Warm golden-hour sunlight passing through coconut palms and ocean view.',
      configuration: JSON.stringify({
        bgGradient: 'from-[#1B3B2B] via-[#2A4D39] to-[#D4704B]',
        accentColor: '#F4A261',
        textColor: '#F4F1EA',
        cardBorder: 'rgba(244, 162, 97, 0.4)',
        themeStyle: 'sunset',
      }),
      active: true,
    },
    {
      templateId: 'safari',
      name: 'Jungle Safari',
      description: 'Dramatic lighting with dense vegetation and safari-inspired elements.',
      configuration: JSON.stringify({
        bgGradient: 'from-[#0F3025] to-[#1C4A3A]',
        accentColor: '#E9C46A',
        textColor: '#F4F1EA',
        cardBorder: 'rgba(233, 196, 106, 0.4)',
        themeStyle: 'safari',
      }),
      active: true,
    },
    {
      templateId: 'luxury',
      name: 'Tropical Luxury',
      description: 'Premium dark emerald background with elegant gold accents.',
      configuration: JSON.stringify({
        bgGradient: 'from-[#042017] to-[#0D382B]',
        accentColor: '#D4AF37',
        textColor: '#FFFFFF',
        cardBorder: 'rgba(212, 175, 55, 0.5)',
        themeStyle: 'luxury',
      }),
      active: true,
    },
    {
      templateId: 'beach',
      name: 'Goa Beach',
      description: 'Serene ocean horizon framed with tropical palm silhouettes.',
      configuration: JSON.stringify({
        bgGradient: 'from-[#094837] via-[#0E5C47] to-[#1D7860]',
        accentColor: '#52B788',
        textColor: '#F4F1EA',
        cardBorder: 'rgba(82, 183, 136, 0.4)',
        themeStyle: 'beach',
      }),
      active: true,
    },
  ];

  for (const t of templates) {
    await prisma.template.upsert({
      where: { templateId: t.templateId },
      update: t,
      create: t,
    });
  }
  console.log('✅ Templates seeded (5 themes)');

  // Seed Events
  const events = [
    {
      name: 'Goa Tech Summit 2026',
      location: 'Taj Fort Aguada, Goa',
      date: 'October 15-18, 2026',
      active: true,
    },
    {
      name: 'Tropical Design Festival',
      location: 'Anjuna Beach, Goa',
      date: 'November 5-7, 2026',
      active: true,
    },
    {
      name: 'Goa Eco-Tourism Meet',
      location: 'Cotigao Wildlife Sanctuary',
      date: 'December 12, 2026',
      active: true,
    },
  ];

  for (const ev of events) {
    const existing = await prisma.event.findFirst({ where: { name: ev.name } });
    if (!existing) {
      await prisma.event.create({ data: ev });
    }
  }
  console.log('✅ Events seeded');

  // Seed Sample Frames
  const sampleFrames = [
    {
      uniqueId: 'GOA2026-00101',
      slug: 'goa-7k29x4',
      name: 'Kunal Kumar',
      role: 'Lead Product Designer',
      company: 'Studio Goa',
      event: 'Goa Tech Summit 2026',
      templateId: 'jungle',
      status: 'ACTIVE',
      publicEnabled: true,
      downloadCount: 14,
      shareCount: 6,
    },
    {
      uniqueId: 'GOA2026-00102',
      slug: 'goa-m8v2n1',
      name: 'Ananya Sharma',
      role: 'AI Researcher',
      company: 'DeepMind',
      event: 'Goa Tech Summit 2026',
      templateId: 'luxury',
      status: 'ACTIVE',
      publicEnabled: true,
      downloadCount: 22,
      shareCount: 11,
    },
    {
      uniqueId: 'GOA2026-00103',
      slug: 'goa-p3x9w2',
      name: 'Vikramaditya Rao',
      role: 'Creative Director',
      company: 'Tropical Collective',
      event: 'Tropical Design Festival',
      templateId: 'sunset',
      status: 'ACTIVE',
      publicEnabled: true,
      downloadCount: 8,
      shareCount: 4,
    },
  ];

  for (const sf of sampleFrames) {
    await prisma.frame.upsert({
      where: { uniqueId: sf.uniqueId },
      update: sf,
      create: sf,
    });
  }
  console.log('✅ Sample frames seeded');

  console.log('🎉 Seeding complete!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
