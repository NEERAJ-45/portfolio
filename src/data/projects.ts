export interface ProjectData {
  id: string;
  num: string;
  title: string;
  motto?: string;
  repoUrl: string;
  color: string;
  tags: string[];
  shortDesc: string;
  fullDesc: string;
  features: string[];
  hustleDetails?: boolean;
}

export const projectsData: ProjectData[] = [
  {
    id: 'revpay',
    num: '01',
    title: 'RevPay — Distributed Payment System',
    repoUrl: 'https://github.com/NEERAJ-45/RevPay-Distributed-Payment-System',
    color: 'rgba(197, 255, 124, 0.18)',
    tags: ['Spring Boot', 'Kafka', 'Redis', 'PostgreSQL', 'JMeter'],
    shortDesc: 'I built RevPay so a payment retry returns the original transaction ID without calling the wallet twice.',
    fullDesc: 'I built a Spring Boot payment service that checks limits before calling the wallet. I used Redis to recognize retries by request ID and a transactional outbox to publish notification events to Kafka.',
    features: [
      'I tested that a retry returns the same transaction ID and makes no second wallet call.',
      'I used optimistic locking in PostgreSQL to detect conflicting updates.',
      'I routed notifications through a transactional outbox and Kafka.',
      'I used JMeter to test three service instances and compare connection pool settings.',
    ],
  },
  {
    id: 'prodigyos',
    num: '02',
    title: 'ProdigyOS — Study Planner',
    repoUrl: 'https://github.com/NEERAJ-45/ProdigyOS',
    color: 'rgba(255, 180, 84, 0.18)',
    tags: ['Next.js', 'MongoDB', 'OpenCode', 'Git'],
    shortDesc: 'I built ProdigyOS to plan study sessions, track practice and interviews, and choose what to review next.',
    fullDesc: 'I brought study planning, practice and interview tracking together in a Next.js app backed by MongoDB. Reviews depend on how well I know each topic. I’m still building the native app.',
    features: [
      'I scheduled reviews with spaced repetition based on topic mastery.',
      'I deferred syncing offline changes until the connection returns.',
      'I added a terminal for OpenCode and Git with loading and offline states and a retry option.',
    ],
  },
  {
    id: 'hustle',
    num: '03',
    title: 'HustleAI — Job Ranking Dashboard',
    repoUrl: 'https://github.com/NEERAJ-45/Hustle.ai',
    color: 'rgba(255, 111, 145, 0.22)',
    tags: ['Next.js', 'NextAuth', 'FastAPI', 'Pydantic', 'MongoDB', 'Sentence-BERT'],
    shortDesc: 'I built HustleAI to rank job listings by how closely they match a candidate’s profile.',
    fullDesc: 'I used Sentence-BERT to compare candidate profiles with job listings. I cached the embeddings so I could reuse them when ranking jobs by cosine similarity, then showed the results in a Next.js dashboard.',
    features: [
      'I validated FastAPI requests with Pydantic and stored data in MongoDB.',
      'I ranked jobs by cosine similarity using cached Sentence-BERT embeddings.',
      'I scoped each NextAuth session to the signed-in candidate.',
      'I added a filter reset, pagination, loading indicators and error messages to the dashboard.',
    ],
  },
];
