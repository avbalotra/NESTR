import type { Database } from '../types/database.types';
import { ENABLE_SAMPLE_DATA } from '../config/sampleDataConfig';

export { ENABLE_SAMPLE_DATA };

export type ProfileRow = Database['public']['Tables']['profiles']['Row'];
export type LifestyleRow = Database['public']['Tables']['lifestyle_preferences']['Row'];
export type PropertyRow = Database['public']['Tables']['property_listings']['Row'];

/**
 * Checks whether an ID belongs to a pre-launch sample record
 */
export function isSampleId(id?: string | null): boolean {
  if (!id) return false;
  return id.startsWith('00000000-0000-4000-8000-') || id.startsWith('sample-profile-');
}

export function isSamplePropertyId(id?: string | null): boolean {
  if (!id) return false;
  return id.startsWith('00000000-0000-4000-9000-') || id.startsWith('sample-prop-');
}

// ============================================================================
// 12 REALISTIC FICTIONAL FLATMATE PROFILES (PUNE, MAHARASHTRA)
// ============================================================================

export const SAMPLE_PROFILES: ProfileRow[] = [
  {
    id: '00000000-0000-4000-8000-000000000001',
    email: 'aarav.mehta.demo@nestr.internal',
    name: 'Aarav Mehta',
    age: 25,
    gender: 'male',
    profession: 'Frontend Engineer',
    company: 'Fintech Startup (Baner)',
    city: 'Pune',
    locality: 'Baner',
    budget: 22000,
    move_in_date: '2026-12-01',
    about:
      'Building clean UI systems by day, brewing specialty Pour-Overs and running the Pashan-Baner hill trail on weekends. Looking for a mindful flatmate who values an organized kitchen, calm weeknights, and mutual respect for personal space.',
    image_url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=800&q=80',
    photos: [
      'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=800&q=80', // Face 1
      'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=800&q=80', // Face 2
      'https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?auto=format&fit=crop&w=800&q=80', // Face 3
      'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?auto=format&fit=crop&w=800&q=80', // Lifestyle 4: Workstation
      'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=800&q=80', // Lifestyle 5: Coffee brew
      'https://images.unsplash.com/photo-1486218119243-13883505764c?auto=format&fit=crop&w=800&q=80', // Lifestyle 6: Trail run
    ],
    interests: ['Tech', 'Coffee', 'Fitness', 'Design', 'Reading'],
    three_words: ['Techie', 'Minimalist', 'Calm'],
    phone: null,
    date_of_birth: '2001-04-12',
    is_verified: false,
    verification_submitted: false,
    onboarding_completed: true,
    created_at: '2026-11-01T08:00:00Z',
    updated_at: '2026-11-01T08:00:00Z',
  },
  {
    id: '00000000-0000-4000-8000-000000000002',
    email: 'riya.sen.demo@nestr.internal',
    name: 'Riya Sen',
    age: 24,
    gender: 'female',
    profession: 'Senior Product Designer',
    company: 'SaaS Platform (Hinjawadi Ph 1)',
    city: 'Pune',
    locality: 'Wakad',
    budget: 24000,
    move_in_date: '2026-12-15',
    about:
      'Moved from Kolkata to Pune two years ago. Passionate about interior aesthetics, balcony house plants, and pottery workshops. Looking for an organized flatmate who appreciates good acoustics, Sunday jazz, and a peaceful living sanctuary.',
    image_url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=80',
    photos: [
      'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=80', // Face 1
      'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=800&q=80', // Face 2
      'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=800&q=80', // Face 3
      'https://images.unsplash.com/photo-1485955900006-10f4d324d411?auto=format&fit=crop&w=800&q=80', // Lifestyle 4: House plants
      'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=800&q=80', // Lifestyle 5: KP Cafe
      'https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?auto=format&fit=crop&w=800&q=80', // Lifestyle 6: Pottery
    ],
    interests: ['Design', 'Art', 'Yoga', 'Coffee', 'Travel'],
    three_words: ['Creative', 'Plant-Parent', 'Calm'],
    phone: null,
    date_of_birth: '2002-08-19',
    is_verified: false,
    verification_submitted: false,
    onboarding_completed: true,
    created_at: '2026-11-02T09:30:00Z',
    updated_at: '2026-11-02T09:30:00Z',
  },
  {
    id: '00000000-0000-4000-8000-000000000003',
    email: 'kabir.deshmukh.demo@nestr.internal',
    name: 'Kabir Deshmukh',
    age: 26,
    gender: 'male',
    profession: 'Senior Data Analyst',
    company: 'Magarpatta Cybercity',
    city: 'Pune',
    locality: 'Kharadi',
    budget: 25000,
    move_in_date: '2026-12-01',
    about:
      'Pune local who loves weekend turf badminton, exploring FC road misal spots, and tabletop board games. Hybrid schedule with 3 days WFH. Keep common areas clutter-free and strongly believe in shared chores.',
    image_url: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=800&q=80',
    photos: [
      'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=800&q=80', // Face 1
      'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=800&q=80', // Face 2
      'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=800&q=80', // Face 3
      'https://images.unsplash.com/photo-1626224583764-f87db24ac4ea?auto=format&fit=crop&w=800&q=80', // Lifestyle 4: Badminton
      'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=800&q=80', // Lifestyle 5: Music/Vinyl
      'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=800&q=80', // Lifestyle 6: Dinner
    ],
    interests: ['Gaming', 'Fitness', 'Music', 'Tech', 'Board Games'],
    three_words: ['Gamer', 'Foodie', 'Easygoing'],
    phone: null,
    date_of_birth: '2000-11-05',
    is_verified: false,
    verification_submitted: false,
    onboarding_completed: true,
    created_at: '2026-11-03T11:00:00Z',
    updated_at: '2026-11-03T11:00:00Z',
  },
  {
    id: '00000000-0000-4000-8000-000000000004',
    email: 'ananya.sharma.demo@nestr.internal',
    name: 'Ananya Sharma',
    age: 23,
    gender: 'female',
    profession: 'Postgraduate Law Scholar',
    company: 'Symbiosis Law School',
    city: 'Pune',
    locality: 'Viman Nagar',
    budget: 20000,
    move_in_date: '2027-01-01',
    about:
      'Pursuing my LL.M. at Symbiosis Viman Nagar. When not reading case files, I am discovering second-hand bookshops or practicing morning yoga. Very quiet, mindful of study hours, and tidy with living spaces.',
    image_url: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=800&q=80',
    photos: [
      'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=800&q=80', // Face 1
      'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=80', // Face 2
      'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=800&q=80', // Face 3
      'https://images.unsplash.com/photo-1457369804613-52c61a468e7d?auto=format&fit=crop&w=800&q=80', // Lifestyle 4: Books
      'https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=800&q=80', // Lifestyle 5: Cafe
      'https://images.unsplash.com/photo-1545205597-3d9d02c29597?auto=format&fit=crop&w=800&q=80', // Lifestyle 6: Yoga
    ],
    interests: ['Reading', 'Coffee', 'Yoga', 'Art', 'Music'],
    three_words: ['Bookworm', 'Calm', 'Driven'],
    phone: null,
    date_of_birth: '2003-02-14',
    is_verified: false,
    verification_submitted: false,
    onboarding_completed: true,
    created_at: '2026-11-04T14:15:00Z',
    updated_at: '2026-11-04T14:15:00Z',
  },
  {
    id: '00000000-0000-4000-8000-000000000005',
    email: 'vikram.iyer.demo@nestr.internal',
    name: 'Vikram Iyer',
    age: 27,
    gender: 'male',
    profession: 'Backend Cloud Architect',
    company: 'Enterprise Cloud (EON Kharadi)',
    city: 'Pune',
    locality: 'Kharadi',
    budget: 28000,
    move_in_date: '2026-12-01',
    about:
      'Originally from Chennai, lived in Pune for four years. Passionate about sourdough baking, distributed systems, and indie acoustic guitar. Very low-drama, clean, and looking for a mature flatmate who values peace of mind.',
    image_url: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=800&q=80',
    photos: [
      'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=800&q=80', // Face 1
      'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=800&q=80', // Face 2
      'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=800&q=80', // Face 3
      'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=800&q=80', // Lifestyle 4: Bread
      'https://images.unsplash.com/photo-1510915361894-db8b60106cb1?auto=format&fit=crop&w=800&q=80', // Lifestyle 5: Guitar
      'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=800&q=80', // Lifestyle 6: Minimal Desk
    ],
    interests: ['Cooking', 'Music', 'Tech', 'Reading', 'Coffee'],
    three_words: ['Foodie', 'Techie', 'Calm'],
    phone: null,
    date_of_birth: '1999-06-21',
    is_verified: false,
    verification_submitted: false,
    onboarding_completed: true,
    created_at: '2026-11-05T10:00:00Z',
    updated_at: '2026-11-05T10:00:00Z',
  },
  {
    id: '00000000-0000-4000-8000-000000000006',
    email: 'tanvi.kulkarni.demo@nestr.internal',
    name: 'Tanvi Kulkarni',
    age: 24,
    gender: 'female',
    profession: 'Creative Brand Strategist',
    company: 'Boutique Creative Agency (Koregaon Park)',
    city: 'Pune',
    locality: 'Koregaon Park',
    budget: 26000,
    move_in_date: '2026-12-10',
    about:
      'Architectural walks through Old Pune, 35mm film photography, and farmers markets on Saturday mornings. Looking for an aesthetic apartment with good natural light and an empathetic flatmate.',
    image_url: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=800&q=80',
    photos: [
      'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=800&q=80', // Face 1
      'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=80', // Face 2
      'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=800&q=80', // Face 3
      'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=800&q=80', // Lifestyle 4: Film Camera
      'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=800&q=80', // Lifestyle 5: Leafy Lane
      'https://images.unsplash.com/photo-1488459716781-31db52582fe9?auto=format&fit=crop&w=800&q=80', // Lifestyle 6: Farmers Market
    ],
    interests: ['Art', 'Cinematography', 'Photography', 'Coffee', 'Design'],
    three_words: ['Creative', 'Foodie', 'Easygoing'],
    phone: null,
    date_of_birth: '2002-09-30',
    is_verified: false,
    verification_submitted: false,
    onboarding_completed: true,
    created_at: '2026-11-06T16:20:00Z',
    updated_at: '2026-11-06T16:20:00Z',
  },
  {
    id: '00000000-0000-4000-8000-000000000007',
    email: 'rohan.joshi.demo@nestr.internal',
    name: 'Rohan Joshi',
    age: 25,
    gender: 'male',
    profession: 'Cloud DevOps Specialist',
    company: 'Tech Mahindra (Hinjawadi Ph 2)',
    city: 'Pune',
    locality: 'Hinjewadi',
    budget: 20000,
    move_in_date: '2026-12-01',
    about:
      'DevOps engineer working in Hinjawadi with 2 days WFH. Avid road cyclist — love 6 AM rides toward Lavasa or Khadakwasla Dam. Very disciplined about sleep schedules and kitchen cleanliness.',
    image_url: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=800&q=80',
    photos: [
      'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=800&q=80', // Face 1
      'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=800&q=80', // Face 2
      'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=800&q=80', // Face 3
      'https://images.unsplash.com/photo-1485965120184-e220f721d03e?auto=format&fit=crop&w=800&q=80', // Lifestyle 4: Road bike
      'https://images.unsplash.com/photo-1498837167922-ddd27525d352?auto=format&fit=crop&w=800&q=80', // Lifestyle 5: Healthy meal prep
      'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=800&q=80', // Lifestyle 6: DevOps screens
    ],
    interests: ['Fitness', 'Hiking', 'Tech', 'Travel', 'Coffee'],
    three_words: ['Gym-Rat', 'Driven', 'Clean-Freak'],
    phone: null,
    date_of_birth: '2001-07-08',
    is_verified: false,
    verification_submitted: false,
    onboarding_completed: true,
    created_at: '2026-11-07T12:00:00Z',
    updated_at: '2026-11-07T12:00:00Z',
  },
  {
    id: '00000000-0000-4000-8000-000000000008',
    email: 'pooja.nair.demo@nestr.internal',
    name: 'Pooja Nair',
    age: 26,
    gender: 'female',
    profession: 'Clinical Research Associate',
    company: 'Biotech Research Center (Aundh)',
    city: 'Pune',
    locality: 'Aundh',
    budget: 21000,
    move_in_date: '2027-01-01',
    about:
      'Balancing research trials with classical Bharatanatyam practice. Calm, organized, and love keeping living spaces spotless and serene. Looking for a respectful female flatmate in Aundh or Baner.',
    image_url: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=800&q=80',
    photos: [
      'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=800&q=80', // Face 1
      'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=80', // Face 2
      'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=800&q=80', // Face 3
      'https://images.unsplash.com/photo-1518611012118-696072aa579a?auto=format&fit=crop&w=800&q=80', // Lifestyle 4: Dance practice
      'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80', // Lifestyle 5: Park walk
      'https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=800&q=80', // Lifestyle 6: Reading book
    ],
    interests: ['Art', 'Reading', 'Yoga', 'Fitness', 'Cooking'],
    three_words: ['Calm', 'Clean-Freak', 'Bookworm'],
    phone: null,
    date_of_birth: '2000-03-15',
    is_verified: false,
    verification_submitted: false,
    onboarding_completed: true,
    created_at: '2026-11-08T08:45:00Z',
    updated_at: '2026-11-08T08:45:00Z',
  },
  {
    id: '00000000-0000-4000-8000-000000000009',
    email: 'aditya.singhania.demo@nestr.internal',
    name: 'Aditya Singhania',
    age: 28,
    gender: 'male',
    profession: 'Head of Growth Marketing',
    company: 'D2C Lifestyle Brand (Balewadi)',
    city: 'Pune',
    locality: 'Baner',
    budget: 30000,
    move_in_date: '2026-12-01',
    about:
      'Moved from Delhi to Pune last year. Love Pune pleasant winters and weekend road trips into the Sahyadri mountains. Looking for a modern 2BHK/3BHK shared flat in Baner or Balewadi High Street with someone ambitious and easygoing.',
    image_url: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=800&q=80',
    photos: [
      'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=800&q=80', // Face 1
      'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=800&q=80', // Face 2
      'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=800&q=80', // Face 3
      'https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?auto=format&fit=crop&w=800&q=80', // Lifestyle 4: Mountain drive
      'https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=800&q=80', // Lifestyle 5: Balewadi cafe
      'https://images.unsplash.com/photo-1546519638-68e109498ffc?auto=format&fit=crop&w=800&q=80', // Lifestyle 6: Music setup
    ],
    interests: ['Travel', 'Tech', 'Music', 'Design', 'Fitness'],
    three_words: ['Driven', 'Easygoing', 'Foodie'],
    phone: null,
    date_of_birth: '1998-10-10',
    is_verified: false,
    verification_submitted: false,
    onboarding_completed: true,
    created_at: '2026-11-09T17:00:00Z',
    updated_at: '2026-11-09T17:00:00Z',
  },
  {
    id: '00000000-0000-4000-8000-000000000010',
    email: 'meera.varma.demo@nestr.internal',
    name: 'Meera Varma',
    age: 23,
    gender: 'female',
    profession: 'Economics Graduate Scholar',
    company: 'Gokhale Institute (Deccan/Kothrud)',
    city: 'Pune',
    locality: 'Kothrud',
    budget: 16000,
    move_in_date: '2026-12-15',
    about:
      'Researching behavioral economics. Love Pune heritage bakeries, filter coffee, and quiet rainy afternoons with Indian classical sitar. Looking for a like-minded student or young professional flatmate in Kothrud.',
    image_url: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=800&q=80',
    photos: [
      'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=800&q=80', // Face 1
      'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=800&q=80', // Face 2
      'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=800&q=80', // Face 3
      'https://images.unsplash.com/photo-1521587760476-6c12a4b040da?auto=format&fit=crop&w=800&q=80', // Lifestyle 4: Library desk
      'https://images.unsplash.com/photo-1509783236416-c9ad59bae472?auto=format&fit=crop&w=800&q=80', // Lifestyle 5: Traditional bakery
      'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=800&q=80', // Lifestyle 6: Music instrument
    ],
    interests: ['Reading', 'Music', 'Coffee', 'Yoga', 'Art'],
    three_words: ['Bookworm', 'Calm', 'Plant-Parent'],
    phone: null,
    date_of_birth: '2003-05-20',
    is_verified: false,
    verification_submitted: false,
    onboarding_completed: true,
    created_at: '2026-11-10T13:30:00Z',
    updated_at: '2026-11-10T13:30:00Z',
  },
  {
    id: '00000000-0000-4000-8000-000000000011',
    email: 'siddharth.roy.demo@nestr.internal',
    name: 'Siddharth Roy',
    age: 27,
    gender: 'male',
    profession: 'Quantitative Risk Analyst',
    company: 'Investment Group (Viman Nagar)',
    city: 'Pune',
    locality: 'Viman Nagar',
    budget: 32000,
    move_in_date: '2026-12-01',
    about:
      'Financial modeling on weekdays, competitive club tennis on Saturday mornings. Very quiet habits, non-smoker, early sleeper. Looking for a bright, well-ventilated apartment with lots of natural daylight.',
    image_url: 'https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?auto=format&fit=crop&w=800&q=80',
    photos: [
      'https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?auto=format&fit=crop&w=800&q=80', // Face 1
      'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=800&q=80', // Face 2
      'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=800&q=80', // Face 3
      'https://images.unsplash.com/photo-1554068865-24cecd4e34b8?auto=format&fit=crop&w=800&q=80', // Lifestyle 4: Tennis court
      'https://images.unsplash.com/photo-1529699211952-734e80c4d42b?auto=format&fit=crop&w=800&q=80', // Lifestyle 5: Chess
      'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=800&q=80', // Lifestyle 6: Bright balcony
    ],
    interests: ['Board Games', 'Fitness', 'Reading', 'Tech', 'Coffee'],
    three_words: ['Driven', 'Clean-Freak', 'Techie'],
    phone: null,
    date_of_birth: '1999-12-04',
    is_verified: false,
    verification_submitted: false,
    onboarding_completed: true,
    created_at: '2026-11-11T11:20:00Z',
    updated_at: '2026-11-11T11:20:00Z',
  },
  {
    id: '00000000-0000-4000-8000-000000000012',
    email: 'divya.hegde.demo@nestr.internal',
    name: 'Divya Hegde',
    age: 25,
    gender: 'female',
    profession: 'Landscape & Ecological Architect',
    company: 'Sustainable Living Collective',
    city: 'Pune',
    locality: 'Kothrud',
    budget: 18000,
    move_in_date: '2027-01-01',
    about:
      'Passionate about balcony composting, terracotta gardening, and monsoon treks to Sinhagad Fort. Looking for an eco-conscious, respectful flatmate who appreciates houseplants, quiet mornings, and warm tea.',
    image_url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=80',
    photos: [
      'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=80', // Face 1
      'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=800&q=80', // Face 2
      'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=800&q=80', // Face 3
      'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=800&q=80', // Lifestyle 4: Mountain trek
      'https://images.unsplash.com/photo-1485955900006-10f4d324d411?auto=format&fit=crop&w=800&q=80', // Lifestyle 5: Balcony garden
      'https://images.unsplash.com/photo-1460661419201-fd4cecdf8a8b?auto=format&fit=crop&w=800&q=80', // Lifestyle 6: Botanical painting
    ],
    interests: ['Hiking', 'Yoga', 'Pets', 'Art', 'Travel'],
    three_words: ['Plant-Parent', 'Calm', 'Foodie'],
    phone: null,
    date_of_birth: '2001-01-28',
    is_verified: false,
    verification_submitted: false,
    onboarding_completed: true,
    created_at: '2026-11-12T09:10:00Z',
    updated_at: '2026-11-12T09:10:00Z',
  },
];

// ============================================================================
// 12 CORRESPONDING LIFESTYLE PREFERENCES
// ============================================================================

export const SAMPLE_LIFESTYLES: LifestyleRow[] = [
  {
    id: '00000000-0000-4000-8100-000000000001',
    profile_id: '00000000-0000-4000-8000-000000000001',
    sleep_schedule: 'Early bird',
    cleanliness: 'Neat',
    cooking: 'Regular',
    smoking: false,
    drinking: false,
    pets: false,
    guests: true,
    parties: false,
    noise_tolerance: 'Quiet',
    food_preference: 'Vegetarian',
    tags: ['Early Riser', 'Neat Freak', 'Home Cook', 'Fitness Lover'],
    created_at: '2026-11-01T08:00:00Z',
    updated_at: '2026-11-01T08:00:00Z',
  },
  {
    id: '00000000-0000-4000-8100-000000000002',
    profile_id: '00000000-0000-4000-8000-000000000002',
    sleep_schedule: 'Regular',
    cleanliness: 'Neat',
    cooking: 'Regular',
    smoking: false,
    drinking: false,
    pets: true,
    guests: true,
    parties: false,
    noise_tolerance: 'Moderate',
    food_preference: 'Any',
    tags: ['Pet Friendly', 'Creative', 'Plant Lover', 'Design Focus'],
    created_at: '2026-11-02T09:30:00Z',
    updated_at: '2026-11-02T09:30:00Z',
  },
  {
    id: '00000000-0000-4000-8100-000000000003',
    profile_id: '00000000-0000-4000-8000-000000000003',
    sleep_schedule: 'Night owl',
    cleanliness: 'Moderate',
    cooking: 'Occasional',
    smoking: false,
    drinking: true,
    pets: false,
    guests: true,
    parties: false,
    noise_tolerance: 'Moderate',
    food_preference: 'Non-veg',
    tags: ['Night Owl', 'Board Gamer', 'Badminton Player', 'Social'],
    created_at: '2026-11-03T11:00:00Z',
    updated_at: '2026-11-03T11:00:00Z',
  },
  {
    id: '00000000-0000-4000-8100-000000000004',
    profile_id: '00000000-0000-4000-8000-000000000004',
    sleep_schedule: 'Regular',
    cleanliness: 'Neat',
    cooking: 'Occasional',
    smoking: false,
    drinking: false,
    pets: false,
    guests: true,
    parties: false,
    noise_tolerance: 'Quiet',
    food_preference: 'Vegetarian',
    tags: ['Scholarly', 'Quiet Living', 'Yoga Lover', 'Bookworm'],
    created_at: '2026-11-04T14:15:00Z',
    updated_at: '2026-11-04T14:15:00Z',
  },
  {
    id: '00000000-0000-4000-8100-000000000005',
    profile_id: '00000000-0000-4000-8000-000000000005',
    sleep_schedule: 'Regular',
    cleanliness: 'Neat',
    cooking: 'Regular',
    smoking: false,
    drinking: false,
    pets: false,
    guests: true,
    parties: false,
    noise_tolerance: 'Moderate',
    food_preference: 'Any',
    tags: ['Sourdough Baker', 'Acoustic Music', 'Tech Geek', 'Low Drama'],
    created_at: '2026-11-05T10:00:00Z',
    updated_at: '2026-11-05T10:00:00Z',
  },
  {
    id: '00000000-0000-4000-8100-000000000006',
    profile_id: '00000000-0000-4000-8000-000000000006',
    sleep_schedule: 'Night owl',
    cleanliness: 'Moderate',
    cooking: 'Occasional',
    smoking: false,
    drinking: true,
    pets: true,
    guests: true,
    parties: false,
    noise_tolerance: 'Moderate',
    food_preference: 'Any',
    tags: ['Film Photographer', 'Chai Lover', 'Artistic', 'Indie Music'],
    created_at: '2026-11-06T16:20:00Z',
    updated_at: '2026-11-06T16:20:00Z',
  },
  {
    id: '00000000-0000-4000-8100-000000000007',
    profile_id: '00000000-0000-4000-8000-000000000007',
    sleep_schedule: 'Early bird',
    cleanliness: 'Neat',
    cooking: 'Regular',
    smoking: false,
    drinking: false,
    pets: false,
    guests: false,
    parties: false,
    noise_tolerance: 'Quiet',
    food_preference: 'Vegetarian',
    tags: ['Cyclist', 'Early Bird', 'Organized', 'Healthy Eater'],
    created_at: '2026-11-07T12:00:00Z',
    updated_at: '2026-11-07T12:00:00Z',
  },
  {
    id: '00000000-0000-4000-8100-000000000008',
    profile_id: '00000000-0000-4000-8000-000000000008',
    sleep_schedule: 'Regular',
    cleanliness: 'Neat',
    cooking: 'Regular',
    smoking: false,
    drinking: false,
    pets: false,
    guests: false,
    parties: false,
    noise_tolerance: 'Quiet',
    food_preference: 'Vegetarian',
    tags: ['Classical Dancer', 'Researcher', 'Calm Living', 'Mindful'],
    created_at: '2026-11-08T08:45:00Z',
    updated_at: '2026-11-08T08:45:00Z',
  },
  {
    id: '00000000-0000-4000-8100-000000000009',
    profile_id: '00000000-0000-4000-8000-000000000009',
    sleep_schedule: 'Regular',
    cleanliness: 'Moderate',
    cooking: 'Occasional',
    smoking: false,
    drinking: true,
    pets: false,
    guests: true,
    parties: false,
    noise_tolerance: 'Moderate',
    food_preference: 'Any',
    tags: ['Growth Marketer', 'Weekend Roadtripper', 'Social', 'Chill'],
    created_at: '2026-11-09T17:00:00Z',
    updated_at: '2026-11-09T17:00:00Z',
  },
  {
    id: '00000000-0000-4000-8100-000000000010',
    profile_id: '00000000-0000-4000-8000-000000000010',
    sleep_schedule: 'Early bird',
    cleanliness: 'Neat',
    cooking: 'Occasional',
    smoking: false,
    drinking: false,
    pets: false,
    guests: false,
    parties: false,
    noise_tolerance: 'Quiet',
    food_preference: 'Vegetarian',
    tags: ['Economics Student', 'Old Pune Lover', 'Sitar Player', 'Tea Time'],
    created_at: '2026-11-10T13:30:00Z',
    updated_at: '2026-11-10T13:30:00Z',
  },
  {
    id: '00000000-0000-4000-8100-000000000011',
    profile_id: '00000000-0000-4000-8000-000000000011',
    sleep_schedule: 'Regular',
    cleanliness: 'Neat',
    cooking: 'Regular',
    smoking: false,
    drinking: false,
    pets: false,
    guests: true,
    parties: false,
    noise_tolerance: 'Quiet',
    food_preference: 'Non-veg',
    tags: ['Quant Analyst', 'Tennis Player', 'Chess Enthusiast', 'Quiet Living'],
    created_at: '2026-11-11T11:20:00Z',
    updated_at: '2026-11-11T11:20:00Z',
  },
  {
    id: '00000000-0000-4000-8100-000000000012',
    profile_id: '00000000-0000-4000-8000-000000000012',
    sleep_schedule: 'Early bird',
    cleanliness: 'Neat',
    cooking: 'Regular',
    smoking: false,
    drinking: false,
    pets: true,
    guests: true,
    parties: false,
    noise_tolerance: 'Moderate',
    food_preference: 'Vegetarian',
    tags: ['Botanical Architect', 'Trekker', 'Green Living', 'Morning Person'],
    created_at: '2026-11-12T09:10:00Z',
    updated_at: '2026-11-12T09:10:00Z',
  },
];

// ============================================================================
// 8 REALISTIC FICTIONAL PROPERTY LISTINGS (PUNE, MAHARASHTRA)
// Baner, Kharadi, Viman Nagar, Hinjewadi, Wakad, Kothrud, Aundh
// ============================================================================

export const SAMPLE_PROPERTIES: PropertyRow[] = [
  {
    id: '00000000-0000-4000-9000-000000000001',
    owner_id: '00000000-0000-4000-8000-000000000001',
    title: 'Sunlit Balcony Room in High-Rise Flat',
    description:
      'Spacious master bedroom with private attached washroom and east-facing balcony in a gated society on Baner-Pashan Link Road. High-speed 300 Mbps Wi-Fi, modular kitchen with chimney, washing machine, clubhouse access, and 24/7 power backup. Flat shared with two working software professionals.',
    locality: 'Baner',
    city: 'Pune',
    rent: 21000,
    deposit: 42000,
    furnishing: 'Furnished',
    room_type: 'Private room',
    amenities: [
      'High-Speed WiFi',
      'Air Conditioning',
      'Power Backup',
      'Attached Washroom',
      'Modular Kitchen',
      'Washing Machine',
      'Covered Parking',
      'Private Balcony',
      'Housekeeping',
      'Clubhouse & Gym',
    ],
    house_rules: [
      'Quiet hours from 10:30 PM to 7:00 AM',
      'No indoor smoking permitted',
      'Vegetarian and non-vegetarian cooking welcome',
      'Overnight guests with 24h flatmate notice',
      'Equal split of weekly cleaning roster',
    ],
    images: [
      'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=1200&q=80',
    ],
    is_available: true,
    is_verified: false,
    available_from: '2026-12-01',
    created_at: '2026-11-01T10:00:00Z',
    updated_at: '2026-11-01T10:00:00Z',
  },
  {
    id: '00000000-0000-4000-9000-000000000002',
    owner_id: '00000000-0000-4000-8000-000000000003',
    title: 'Executive En-Suite Bedroom near EON Free Zone',
    description:
      'Modern private en-suite bedroom located 5 minutes from EON IT Park Phase 1 in Kharadi. Features an ergonomic study desk, King-sized bed, three-door wardrobe, and dual-split AC. Walking distance to cafés, supermarkets, and corporate shuttle stops.',
    locality: 'Kharadi',
    city: 'Pune',
    rent: 23500,
    deposit: 45000,
    furnishing: 'Furnished',
    room_type: 'Private room',
    amenities: [
      'Dedicated Workstation',
      'High-Speed WiFi',
      'Air Conditioning',
      'Power Backup',
      'Swimming Pool',
      'Gymnasium',
      'Housekeeping Included',
      'Elevator',
      '24/7 Security',
    ],
    house_rules: [
      'Quiet focus environment during office hours',
      'Maid and cook expenses split equally',
      'No smoking inside bedrooms',
      'Weekend friends dinner with advance heads-up',
    ],
    images: [
      'https://images.unsplash.com/photo-1598928506311-c55ded91a20c?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1507652313519-d4e9174996dd?auto=format&fit=crop&w=1200&q=80',
    ],
    is_available: true,
    is_verified: false,
    available_from: '2026-12-01',
    created_at: '2026-11-02T12:00:00Z',
    updated_at: '2026-11-02T12:00:00Z',
  },
  {
    id: '00000000-0000-4000-9000-000000000003',
    owner_id: '00000000-0000-4000-8000-000000000004',
    title: 'Minimalist Garden-Facing Room near Symbiosis',
    description:
      'Airy, natural light-filled bedroom with a wide French window overlooking the tree canopy in Viman Nagar. 7-minute walk to Symbiosis Campus and 10 minutes to Phoenix Marketcity. Quiet neighborhood with cozy cafés and daily stores within 200 meters.',
    locality: 'Viman Nagar',
    city: 'Pune',
    rent: 18000,
    deposit: 36000,
    furnishing: 'Furnished',
    room_type: 'Private room',
    amenities: [
      'High-Speed WiFi',
      'Garden View',
      'Microwave Oven',
      'Washing Machine',
      'RO Water Purifier',
      'Two-Wheeler Parking',
      'Power Backup',
      'CCTV Surveillance',
    ],
    house_rules: [
      'Vegetarian kitchen preferred',
      'Quiet study atmosphere during exam weeks',
      'Remove outdoor footwear at front entrance',
      'Respect mutual personal privacy',
    ],
    images: [
      'https://images.unsplash.com/photo-1540518614846-7ede433c4ef0?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1505691938895-1758d7feb511?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1583847268964-b28dc8f51f92?auto=format&fit=crop&w=1200&q=80',
    ],
    is_available: true,
    is_verified: false,
    available_from: '2026-12-01',
    created_at: '2026-11-03T15:30:00Z',
    updated_at: '2026-11-03T15:30:00Z',
  },
  {
    id: '00000000-0000-4000-9000-000000000004',
    owner_id: '00000000-0000-4000-8000-000000000007',
    title: 'Tech-Park Facing Bedroom in Hinjawadi Ph 1',
    description:
      'Well-ventilated private room in a serene 3BHK flat right next to Hinjawadi Phase 1 Circle. Completely bypass the Hinjawadi bridge traffic! Cook facility available for daily home-cooked meals, high-speed fiber internet, and full power backup.',
    locality: 'Hinjewadi',
    city: 'Pune',
    rent: 14500,
    deposit: 29000,
    furnishing: 'Semi-furnished',
    room_type: 'Private room',
    amenities: [
      'Cook Facility Available',
      'High-Speed WiFi',
      'Power Backup',
      'Covered Parking',
      'Washing Machine',
      'Double Door Refrigerator',
      'Geyser in Washroom',
    ],
    house_rules: [
      'Cook and grocery expenses split equally',
      'Wash utensils immediately after personal cooking',
      'No loud music past 10:30 PM on weekdays',
      'Balcony smoking only',
    ],
    images: [
      'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1493809842364-78817add7ffb?auto=format&fit=crop&w=1200&q=80',
    ],
    is_available: true,
    is_verified: false,
    available_from: '2026-12-01',
    created_at: '2026-11-04T09:00:00Z',
    updated_at: '2026-11-04T09:00:00Z',
  },
  {
    id: '00000000-0000-4000-9000-000000000005',
    owner_id: '00000000-0000-4000-8000-000000000002',
    title: 'Spacious Master Bedroom with Balcony in Wakad',
    description:
      'Spacious master bedroom with private attached washroom and a 60 sq ft attached private balcony in Wakad near Datta Mandir road. Fast access to Mumbai-Pune Expressway and Hinjawadi IT Park. Bright, well-ventilated, with a dedicated work-from-home desk.',
    locality: 'Wakad',
    city: 'Pune',
    rent: 19500,
    deposit: 38000,
    furnishing: 'Furnished',
    room_type: 'Private room',
    amenities: [
      'Private Balcony',
      'Ergonomic Workstation',
      'High-Speed WiFi',
      'Power Backup',
      'Gated Society Security',
      'Gymnasium',
      'Covered Car Parking',
    ],
    house_rules: [
      'Professional decorum',
      'Equal split of utilities (WiFi, electricity, maid)',
      'Visitors welcome with courtesy advance notice',
      'Cats or small pets warmly welcomed',
    ],
    images: [
      'https://images.unsplash.com/photo-1598928506311-c55ded91a20c?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1540518614846-7ede433c4ef0?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=1200&q=80',
    ],
    is_available: true,
    is_verified: false,
    available_from: '2026-12-01',
    created_at: '2026-11-05T13:45:00Z',
    updated_at: '2026-11-05T13:45:00Z',
  },
  {
    id: '00000000-0000-4000-9000-000000000006',
    owner_id: '00000000-0000-4000-8000-000000000010',
    title: 'Peaceful Greenery-View Bedroom near MIT Campus',
    description:
      'Charming private bedroom in an authentic Kothrud residential colony surrounded by old gulmohar trees. 5 minutes from MIT WPU and Paud Road Metro station. Peaceful atmosphere, ideal for research students or academic professionals.',
    locality: 'Kothrud',
    city: 'Pune',
    rent: 16000,
    deposit: 32000,
    furnishing: 'Furnished',
    room_type: 'Private room',
    amenities: [
      'Metro Proximity (500m)',
      'Quiet Green Surroundings',
      'High-Speed WiFi',
      'RO Water Purifier',
      'Washing Machine',
      'Terrace Access',
      'Two-Wheeler Parking',
    ],
    house_rules: [
      'Scholarly, peaceful atmosphere',
      'Vegetarian cooking friendly',
      'Footwear kept outside living quarters',
      'No late-night parties',
    ],
    images: [
      'https://images.unsplash.com/photo-1505691938895-1758d7feb511?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1540518614846-7ede433c4ef0?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1200&q=80',
    ],
    is_available: true,
    is_verified: false,
    available_from: '2026-12-01',
    created_at: '2026-11-06T11:00:00Z',
    updated_at: '2026-11-06T11:00:00Z',
  },
  {
    id: '00000000-0000-4000-9000-000000000007',
    owner_id: '00000000-0000-4000-8000-000000000008',
    title: 'Scandinavian-Style Flatshare near Westend Mall',
    description:
      'Curated with warm neutral tones, light oak wooden furniture, and clean lines in prime Aundh near Westend Mall. Modular kitchen with dishwasher and espresso machine. Shared with one neat healthcare researcher.',
    locality: 'Aundh',
    city: 'Pune',
    rent: 22000,
    deposit: 44000,
    furnishing: 'Furnished',
    room_type: 'Private room',
    amenities: [
      'Espresso Machine',
      'Air Conditioning',
      'High-Speed WiFi',
      'Power Backup',
      'Designer Living Room',
      'Elevator',
      'Daily Waste Collection',
    ],
    house_rules: [
      'Maintain tidy, clean common spaces',
      'Housemaid visits 4 days a week',
      'Respectful of remote work hours',
      'Strictly non-smoking indoors',
    ],
    images: [
      'https://images.unsplash.com/photo-1583847268964-b28dc8f51f92?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1200&q=80',
    ],
    is_available: true,
    is_verified: false,
    available_from: '2026-12-01',
    created_at: '2026-11-07T14:30:00Z',
    updated_at: '2026-11-07T14:30:00Z',
  },
  {
    id: '00000000-0000-4000-9000-000000000008',
    owner_id: '00000000-0000-4000-8000-000000000005',
    title: 'Green Township Flatshare with Clubhouse & Park',
    description:
      'Private bedroom in an expansive gated township in Kharadi with riverside running tracks, lawn tennis courts, open greens, and convenience marts on campus. Ideal for an active, healthy young professional.',
    locality: 'Kharadi',
    city: 'Pune',
    rent: 17500,
    deposit: 35000,
    furnishing: 'Semi-furnished',
    room_type: 'Private room',
    amenities: [
      'Jogging Tracks',
      'Tennis Courts',
      'High-Speed WiFi',
      'Power Backup',
      'RO Water Purifier',
      'On-Campus Supermarket',
      '24/7 Gated Security',
    ],
    house_rules: [
      'Township society guidelines followed',
      'Utilities split transparently via Splitwise',
      'Quiet hours after 11 PM',
    ],
    images: [
      'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1598928506311-c55ded91a20c?auto=format&fit=crop&w=1200&q=80',
    ],
    is_available: true,
    is_verified: false,
    available_from: '2026-12-01',
    created_at: '2026-11-08T16:00:00Z',
    updated_at: '2026-11-08T16:00:00Z',
  },
];

