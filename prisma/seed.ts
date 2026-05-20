import { PrismaClient, UserRole, Prisma } from '@prisma/client';

const prisma = new PrismaClient();

/** مقادیر هم‌تراز با `enum ContractStatus` در schema — با لیترال تا با کلاینت قدیمیِ کش‌شده در IDE تداخل نگیرد */
const STATUS_CYCLE = ['ACTIVE', 'COMPLETED', 'SUSPENDED'] as const;
type SeedContractStatus = (typeof STATUS_CYCLE)[number];

const SEED_USER_COUNT = 50;
const SEED_ADMIN_COUNT = 5;

/** تاریخ UTC برای قراردادهای نمونهٔ سال ۲۰۲۶ */
function utcDate(year: number, month: number, day: number): Date {
  return new Date(Date.UTC(year, month - 1, day));
}

function pickRandomUserId(users: { id: string }[]): string {
  const idx = Math.floor(Math.random() * users.length);
  return users[idx].id;
}

async function main() {
  const deleted = await prisma.user.deleteMany({
    where: {
      name: { contains: 'تستی' },
    },
  });
  console.log(`پاک‌سازی: ${deleted.count} کاربر تستی حذف شد.`);

  for (let i = 1; i <= SEED_USER_COUNT; i++) {
    const role: UserRole = i <= SEED_ADMIN_COUNT ? UserRole.ADMIN : UserRole.USER;

    await prisma.user.create({
      data: {
        name: `کاربر تستی شماره ${i}`,
        mobile: `099900000${String(i).padStart(2, '0')}`,
        role,
      },
    });
  }

  console.log(
    `ایجاد شد: ${SEED_USER_COUNT} کاربر (${SEED_ADMIN_COUNT} ADMIN، ${SEED_USER_COUNT - SEED_ADMIN_COUNT} USER).`,
  );

  let users = await prisma.user.findMany({
    select: { id: true },
  });

  if (users.length === 0) {
    await prisma.user.createMany({
      data: [
        {
          name: 'کاربر نمونه یک',
          mobile: '09998887771',
          role: UserRole.USER,
        },
        {
          name: 'کاربر نمونه دو',
          mobile: '09998887772',
          role: UserRole.USER,
        },
      ],
    });
    users = await prisma.user.findMany({ select: { id: true } });
    console.log('هیچ کاربری نبود؛ ۲ کاربر نمونه برای اتصال قراردادها ایجاد شد.');
  }

  const fakeContracts: Array<{
    contractNumber: string;
    title: string;
    description: string | null;
    amount: Prisma.Decimal;
    status: SeedContractStatus;
    startDate: Date;
    endDate: Date | null;
  }> = [
    {
      contractNumber: 'CTR-2026-001',
      title: 'قرارداد پشتیبانی شبکه',
      description: 'پشتیبانی ماهانه زیرساخت شبکه و مانیتورینگ.',
      amount: new Prisma.Decimal('28500000.00'),
      status: STATUS_CYCLE[0],
      startDate: utcDate(2026, 1, 5),
      endDate: utcDate(2026, 12, 31),
    },
    {
      contractNumber: 'CTR-2026-002',
      title: 'قرارداد توسعه وب‌سایت تمیم',
      description: 'طراحی و پیاده‌سازی ماژول‌های فرانت و پنل مدیریت.',
      amount: new Prisma.Decimal('45250000.50'),
      status: STATUS_CYCLE[1],
      startDate: utcDate(2026, 2, 10),
      endDate: utcDate(2026, 8, 30),
    },
    {
      contractNumber: 'CTR-2026-003',
      title: 'قرارداد مشاوره دیجیتال مارکتینگ',
      description: 'استراتژی محتوا و کمپین‌های آنلاین فصلی.',
      amount: new Prisma.Decimal('12875000.25'),
      status: STATUS_CYCLE[2],
      startDate: utcDate(2026, 3, 1),
      endDate: utcDate(2026, 6, 30),
    },
    {
      contractNumber: 'CTR-2026-004',
      title: 'قرارداد نگهداری سرورهای ابری',
      description: 'Backup، به‌روزرسانی امنیتی و SLA ۹۹٪.',
      amount: new Prisma.Decimal('67300000.00'),
      status: STATUS_CYCLE[0],
      startDate: utcDate(2026, 1, 15),
      endDate: null,
    },
    {
      contractNumber: 'CTR-2026-005',
      title: 'قرارداد آموزش تیم فنی',
      description: 'کارگاه‌های NestJS، React و DevOps.',
      amount: new Prisma.Decimal('9450000.00'),
      status: STATUS_CYCLE[1],
      startDate: utcDate(2026, 4, 20),
      endDate: utcDate(2026, 5, 15),
    },
    {
      contractNumber: 'CTR-2026-006',
      title: 'قرارداد پیاده‌سازی ERP سبک',
      description: 'ماژول انبار، فروش و گزارش‌گیری.',
      amount: new Prisma.Decimal('118900000.75'),
      status: STATUS_CYCLE[2],
      startDate: utcDate(2026, 2, 28),
      endDate: utcDate(2026, 11, 20),
    },
    {
      contractNumber: 'CTR-2026-007',
      title: 'قرارداد امنیت سایبری و ممیزی',
      description: 'Pen-test سالانه و مستندسازی کنترل‌ها.',
      amount: new Prisma.Decimal('38950000.00'),
      status: STATUS_CYCLE[0],
      startDate: utcDate(2026, 5, 1),
      endDate: utcDate(2026, 10, 31),
    },
    {
      contractNumber: 'CTR-2026-008',
      title: 'قرارداد طراحی UX/UI اپلیکیشن موبایل',
      description: 'تحقیق کاربر، پروتوتایپ و سیستم طراحی.',
      amount: new Prisma.Decimal('22340000.00'),
      status: STATUS_CYCLE[1],
      startDate: utcDate(2026, 3, 18),
      endDate: utcDate(2026, 7, 10),
    },
    {
      contractNumber: 'CTR-2026-009',
      title: 'قرارداد یکپارچه‌سازی API بانکی',
      description: 'اتصال به درگاه و وب‌هوک تراکنش‌ها.',
      amount: new Prisma.Decimal('55660000.40'),
      status: STATUS_CYCLE[2],
      startDate: utcDate(2026, 6, 8),
      endDate: null,
    },
    {
      contractNumber: 'CTR-2026-010',
      title: 'قرارداد پشتیبانی نرم‌افزار حقوقی',
      description: 'رفع باگ، به‌روزرسانی قوانین و پشتیبانی تلفنی.',
      amount: new Prisma.Decimal('17120000.90'),
      status: STATUS_CYCLE[0],
      startDate: utcDate(2026, 7, 1),
      endDate: utcDate(2026, 12, 15),
    },
    {
      contractNumber: 'CTR-2026-011',
      title: 'قرارداد مهاجرت دیتابیس به PostgreSQL',
      description: 'مهاجرت تدریجی، ایندکس‌گذاری و بهینه‌سازی کوئری.',
      amount: new Prisma.Decimal('81234567.12'),
      status: STATUS_CYCLE[1],
      startDate: utcDate(2026, 8, 12),
      endDate: utcDate(2026, 12, 28),
    },
    {
      contractNumber: 'CTR-2026-012',
      title: 'قرارداد تحلیل داده و داشبورد مدیریتی',
      description: 'ETL سبک، KPIها و گزارش‌های زمان‌دار.',
      amount: new Prisma.Decimal('49876000.00'),
      status: STATUS_CYCLE[2],
      startDate: utcDate(2026, 9, 5),
      endDate: utcDate(2026, 11, 30),
    },
  ];

  for (const row of fakeContracts) {
    const userId = pickRandomUserId(users);
    await prisma.contract.upsert({
      where: { contractNumber: row.contractNumber },
      create: {
        contractNumber: row.contractNumber,
        title: row.title,
        description: row.description,
        amount: row.amount,
        status: row.status,
        startDate: row.startDate,
        endDate: row.endDate,
        userId,
      } as Prisma.ContractUncheckedCreateInput,
      update: {
        title: row.title,
        description: row.description,
        amount: row.amount,
        status: row.status,
        startDate: row.startDate,
        endDate: row.endDate,
        userId,
      } as Prisma.ContractUncheckedUpdateInput,
    });
  }

  console.log(
    `قراردادهای نمونه: ${fakeContracts.length} مورد با upsert (شناسه CTR-2026-*) ثبت/به‌روز شد.`,
  );
}

main()
  .catch((error) => {
    console.error('خطا در seed:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
