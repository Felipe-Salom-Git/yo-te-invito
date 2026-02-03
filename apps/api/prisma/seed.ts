import { PrismaClient, UserRole, TicketStatus } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

/**
 * Idempotent Seed Database
 * Can be run multiple times without duplicating data
 * Set SEED_WIPE=true to wipe all data before seeding
 */

async function main() {
    console.log('🌱 Starting database seed...\n');

    const shouldWipe = process.env.SEED_WIPE === 'true';

    if (shouldWipe) {
        console.log('🗑️  SEED_WIPE=true - Cleaning existing data...');
        await prisma.ledgerEntry.deleteMany();
        await prisma.scanLog.deleteMany();
        await prisma.resaleListing.deleteMany();
        await prisma.auditLog.deleteMany();
        await prisma.stockHold.deleteMany();
        await prisma.payment.deleteMany();
        await prisma.ticket.deleteMany();
        await prisma.order.deleteMany();
        await prisma.tanda.deleteMany();
        await prisma.event.deleteMany();
        await prisma.user.deleteMany();
        console.log('✅ Database wiped\n');
    } else {
        console.log('ℹ️  Idempotent mode - Upserting data (set SEED_WIPE=true to wipe)\n');
    }

    // Hash password for all demo users
    const password = await bcrypt.hash('demo1234', 10);

    // ============================================
    // UPSERT USERS
    // ============================================
    console.log('👥 Upserting users...');

    const admin = await prisma.user.upsert({
        where: { email: 'admin@yoteinvito.test' },
        update: {
            firstName: 'Admin',
            lastName: 'Sistema',
            role: UserRole.ADMIN,
            isActive: true,
        },
        create: {
            email: 'admin@yoteinvito.test',
            password,
            firstName: 'Admin',
            lastName: 'Sistema',
            dni: '12345678',
            phone: '+54911123456',
            role: UserRole.ADMIN,
            isActive: true,
        },
    });

    const productora = await prisma.user.upsert({
        where: { email: 'productora@yoteinvito.test' },
        update: {
            firstName: 'María',
            lastName: 'Productora',
            role: UserRole.PRODUCTORA,
            isActive: true,
        },
        create: {
            email: 'productora@yoteinvito.test',
            password,
            firstName: 'María',
            lastName: 'Productora',
            dni: '23456789',
            phone: '+54911234567',
            role: UserRole.PRODUCTORA,
            isActive: true,
        },
    });

    const rrpp = await prisma.user.upsert({
        where: { email: 'rrpp@yoteinvito.test' },
        update: {
            firstName: 'Carlos',
            lastName: 'RRPP',
            role: UserRole.RRPP,
            isActive: true,
        },
        create: {
            email: 'rrpp@yoteinvito.test',
            password,
            firstName: 'Carlos',
            lastName: 'RRPP',
            dni: '34567890',
            phone: '+54911345678',
            role: UserRole.RRPP,
            isActive: true,
        },
    });

    const scanner = await prisma.user.upsert({
        where: { email: 'scanner@yoteinvito.test' },
        update: {
            firstName: 'Juan',
            lastName: 'Scanner',
            role: UserRole.SCANNER,
            isActive: true,
        },
        create: {
            email: 'scanner@yoteinvito.test',
            password,
            firstName: 'Juan',
            lastName: 'Scanner',
            dni: '45678901',
            phone: '+54911456789',
            role: UserRole.SCANNER,
            isActive: true,
        },
    });

    const user = await prisma.user.upsert({
        where: { email: 'user@yoteinvito.test' },
        update: {
            firstName: 'Ana',
            lastName: 'Usuario',
            role: UserRole.USER,
            isActive: true,
        },
        create: {
            email: 'user@yoteinvito.test',
            password,
            firstName: 'Ana',
            lastName: 'Usuario',
            dni: '56789012',
            phone: '+54911567890',
            role: UserRole.USER,
            isActive: true,
        },
    });

    console.log(`✅ Upserted 5 users\n`);

    // ============================================
    // UPSERT EVENTS (by unique name)
    // ============================================
    console.log('🎉 Upserting events...');

    const eventData = [
        {
            name: 'Fiesta Electrónica 2026',
            description:
                'La mejor fiesta electrónica del año con los mejores DJs internacionales. Una experiencia única con producción de primer nivel.',
            venue: 'Club Niceto',
            address: 'Niceto Vega 5510',
            city: 'Buenos Aires',
            province: 'CABA',
            country: 'Argentina',
            startDate: new Date('2026-03-15T23:00:00'),
            endDate: new Date('2026-03-16T06:00:00'),
            imageUrl: 'https://picsum.photos/seed/event1/800/600',
            bannerUrl: 'https://picsum.photos/seed/banner1/1200/400',
            isActive: true,
            isPublished: true,
            capacity: 1000,
            minAge: 18,
            createdById: productora.id,
        },
        {
            name: 'Stand Up Comedy Night',
            description:
                'Una noche de risas con los mejores comediantes del país. Humor inteligente y entretenimiento garantizado.',
            venue: 'Teatro Colón',
            address: 'Cerrito 628',
            city: 'Buenos Aires',
            province: 'CABA',
            country: 'Argentina',
            startDate: new Date('2026-04-20T21:00:00'),
            endDate: new Date('2026-04-20T23:30:00'),
            imageUrl: 'https://picsum.photos/seed/event2/800/600',
            bannerUrl: 'https://picsum.photos/seed/banner2/1200/400',
            isActive: true,
            isPublished: true,
            capacity: 500,
            minAge: 16,
            createdById: productora.id,
        },
        {
            name: 'Festival de Rock Argentino',
            description:
                'Dos días de puro rock nacional con las bandas más importantes del momento. Un festival imperdible.',
            venue: 'Estadio Obras',
            address: 'Av. del Libertador 7395',
            city: 'Buenos Aires',
            province: 'CABA',
            country: 'Argentina',
            startDate: new Date('2026-05-10T18:00:00'),
            endDate: new Date('2026-05-11T23:00:00'),
            imageUrl: 'https://picsum.photos/seed/event3/800/600',
            bannerUrl: 'https://picsum.photos/seed/banner3/1200/400',
            isActive: true,
            isPublished: true,
            capacity: 3000,
            minAge: 18,
            createdById: productora.id,
        },
        {
            name: 'Tech Summit Argentina 2026',
            description:
                'Conferencia de tecnología con speakers internacionales. Networking, charlas inspiradoras y las últimas tendencias tech.',
            venue: 'Centro de Convenciones',
            address: 'Av. Figueroa Alcorta 2263',
            city: 'Buenos Aires',
            province: 'CABA',
            country: 'Argentina',
            startDate: new Date('2026-06-05T09:00:00'),
            endDate: new Date('2026-06-06T18:00:00'),
            imageUrl: 'https://picsum.photos/seed/event4/800/600',
            bannerUrl: 'https://picsum.photos/seed/banner4/1200/400',
            isActive: true,
            isPublished: true,
            capacity: 800,
            minAge: 18,
            createdById: admin.id,
        },
        {
            name: 'Maratón de Buenos Aires',
            description:
                'La maratón más importante de Argentina. 42km de recorrido por los lugares más emblemáticos de la ciudad.',
            venue: 'Av. 9 de Julio',
            address: 'Av. 9 de Julio y Av. de Mayo',
            city: 'Buenos Aires',
            province: 'CABA',
            country: 'Argentina',
            startDate: new Date('2026-09-15T08:00:00'),
            endDate: new Date('2026-09-15T14:00:00'),
            imageUrl: 'https://picsum.photos/seed/event5/800/600',
            bannerUrl: 'https://picsum.photos/seed/banner5/1200/400',
            isActive: true,
            isPublished: true,
            capacity: 5000,
            minAge: 16,
            createdById: admin.id,
        },
        {
            name: 'Feria del Libro',
            description:
                'La Feria del Libro más grande de América Latina. Presentaciones, charlas, y miles de títulos disponibles.',
            venue: 'La Rural',
            address: 'Av. Sarmiento 2704',
            city: 'Buenos Aires',
            province: 'CABA',
            country: 'Argentina',
            startDate: new Date('2026-10-01T10:00:00'),
            endDate: new Date('2026-10-20T22:00:00'),
            imageUrl: 'https://picsum.photos/seed/event6/800/600',
            bannerUrl: 'https://picsum.photos/seed/banner6/1200/400',
            isActive: true,
            isPublished: true,
            capacity: 10000,
            minAge: 0,
            createdById: productora.id,
        },
    ];

    const events = [];
    for (const data of eventData) {
        // Find existing event by name
        const existing = await prisma.event.findFirst({
            where: { name: data.name },
        });

        const event = existing
            ? await prisma.event.update({
                  where: { id: existing.id },
                  data: {
                      description: data.description,
                      venue: data.venue,
                      address: data.address,
                      city: data.city,
                      province: data.province,
                      startDate: data.startDate,
                      endDate: data.endDate,
                      imageUrl: data.imageUrl,
                      bannerUrl: data.bannerUrl,
                      isActive: data.isActive,
                      isPublished: data.isPublished,
                      capacity: data.capacity,
                      minAge: data.minAge,
                  },
              })
            : await prisma.event.create({ data });

        events.push(event);
    }

    console.log(`✅ Upserted ${events.length} events\n`);

    // ============================================
    // UPSERT TANDAS (by eventId + name)
    // ============================================
    console.log('🎫 Upserting tandas...');

    let tandasCount = 0;

    for (const event of events) {
        const tandaData = [
            {
                name: 'Preventa',
                description: 'Entrada anticipada con descuento especial',
                price: 5000,
                currency: 'ARS',
                capacity: Math.floor(event.capacity! * 0.3),
                available: Math.floor(event.capacity! * 0.3),
                saleStart: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
                saleEnd: new Date(event.startDate.getTime() - 7 * 24 * 60 * 60 * 1000),
                isActive: true,
                order: 1,
            },
            {
                name: 'General',
                description: 'Entrada general al evento',
                price: 8000,
                currency: 'ARS',
                capacity: Math.floor(event.capacity! * 0.5),
                available: Math.floor(event.capacity! * 0.5),
                saleStart: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000),
                saleEnd: new Date(event.startDate),
                isActive: true,
                order: 2,
            },
            {
                name: 'VIP',
                description: 'Acceso VIP con beneficios exclusivos',
                price: 15000,
                currency: 'ARS',
                capacity: Math.floor(event.capacity! * 0.2),
                available: Math.floor(event.capacity! * 0.2),
                saleStart: new Date(Date.now() - 25 * 24 * 60 * 60 * 1000),
                saleEnd: new Date(event.startDate),
                isActive: true,
                order: 3,
            },
        ];

        const tandas = [];
        for (const data of tandaData) {
            // Find existing tanda by eventId + name
            const existing = await prisma.tanda.findFirst({
                where: {
                    eventId: event.id,
                    name: data.name,
                },
            });

            const tanda = existing
                ? await prisma.tanda.update({
                      where: { id: existing.id },
                      data: {
                          description: data.description,
                          price: data.price,
                          currency: data.currency,
                          capacity: data.capacity,
                          // Preserve available count if exists
                          saleStart: data.saleStart,
                          saleEnd: data.saleEnd,
                          isActive: data.isActive,
                          order: data.order,
                      },
                  })
                : await prisma.tanda.create({
                      data: {
                          eventId: event.id,
                          ...data,
                      },
                  });

            tandas.push(tanda);
        }

        tandasCount += tandas.length;

        // ============================================
        // UPSERT TICKETS (by code - unique)
        // ============================================
        for (const tanda of tandas) {
            const ticketsToCreate = Math.min(5, tanda.capacity);

            for (let i = 0; i < ticketsToCreate; i++) {
                const code = `TKT-SEED-${event.name
                    .substring(0, 10)
                    .replace(/\s+/g, '-')}-${tanda.name}-${i + 1}`;

                // Find existing ticket by code
                const existingTicket = await prisma.ticket.findUnique({
                    where: { code },
                });

                if (!existingTicket) {
                    await prisma.ticket.create({
                        data: {
                            eventId: event.id,
                            tandaId: tanda.id,
                            ownerId: i % 2 === 0 ? user.id : null,
                            code,
                            qrData: `${event.id}:${tanda.id}:seed:${i}`,
                            status: i % 3 === 0 ? TicketStatus.ACTIVO : TicketStatus.EMITIDO,
                            price: tanda.price,
                            currency: tanda.currency,
                            holderName: i % 2 === 0 ? `${user.firstName} ${user.lastName}` : null,
                            holderDni: i % 2 === 0 ? user.dni : null,
                            holderEmail: i % 2 === 0 ? user.email : null,
                            isTransferable: true,
                            metadata: {
                                tandaName: tanda.name,
                                eventName: event.name,
                                seed: true,
                            },
                        },
                    });
                }
            }
        }
    }

    console.log(`✅ Upserted ${tandasCount} tandas and tickets\n`);

    // ============================================
    // UPSERT SAMPLE ORDER (by orderNumber)
    // ============================================
    console.log('📦 Upserting sample order...');

    const orderNumber = 'ORD-SEED-SAMPLE-001';

    const existingOrder = await prisma.order.findUnique({
        where: { orderNumber },
    });

    const sampleOrder = existingOrder
        ? await prisma.order.update({
              where: { id: existingOrder.id },
              data: {
                  status: 'CONFIRMED',
                  subtotal: 16000,
                  fees: 1600,
                  total: 17600,
              },
          })
        : await prisma.order.create({
              data: {
                  userId: user.id,
                  orderNumber,
                  status: 'CONFIRMED',
                  subtotal: 16000,
                  fees: 1600,
                  total: 17600,
                  currency: 'ARS',
                  expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
              },
          });

    // Upsert payment for the order
    const existingPayment = await prisma.payment.findUnique({
        where: { orderId: sampleOrder.id },
    });

    if (!existingPayment) {
        await prisma.payment.create({
            data: {
                orderId: sampleOrder.id,
                paymentMethod: 'mercadopago',
                externalId: 'MP-SEED-001',
                status: 'APPROVED',
                amount: 17600,
                currency: 'ARS',
                payerEmail: user.email,
                payerName: `${user.firstName} ${user.lastName}`,
                payerDni: user.dni,
                paidAt: new Date(),
                metadata: {
                    gateway: 'mercadopago',
                    method: 'credit_card',
                    seed: true,
                },
            },
        });
    }

    // Link some tickets to this order (only if not already linked)
    const ticketsToUpdate = await prisma.ticket.findMany({
        where: {
            ownerId: user.id,
            status: TicketStatus.ACTIVO,
            orderId: null,
        },
        take: 2,
    });

    for (const ticket of ticketsToUpdate) {
        await prisma.ticket.update({
            where: { id: ticket.id },
            data: { orderId: sampleOrder.id },
        });
    }

    console.log(`✅ Upserted sample order with payment\n`);

    // ============================================
    // UPSERT AUDIT LOG
    // ============================================
    console.log('📝 Upserting audit log...');

    // Check if seed audit log exists
    const existingAuditLog = await prisma.auditLog.findFirst({
        where: {
            action: 'seed_database',
            entity: 'database',
        },
        orderBy: { createdAt: 'desc' },
    });

    if (!existingAuditLog) {
        await prisma.auditLog.create({
            data: {
                userId: admin.id,
                action: 'seed_database',
                entity: 'database',
                entityId: 'seed',
                newValue: {
                    mode: shouldWipe ? 'wipe' : 'idempotent',
                    timestamp: new Date().toISOString(),
                },
                reason: shouldWipe ? 'Database wiped and seeded' : 'Idempotent seed executed',
                ipAddress: '127.0.0.1',
                userAgent: 'Prisma Seed Script',
            },
        });
    }

    console.log(`✅ Upserted audit log\n`);

    // ============================================
    // SUMMARY
    // ============================================
    const userCount = await prisma.user.count();
    const eventCount = await prisma.event.count();
    const tandaCount = await prisma.tanda.count();
    const ticketCount = await prisma.ticket.count();
    const orderCount = await prisma.order.count();

    console.log('='.repeat(50));
    console.log('✅ SEED COMPLETED SUCCESSFULLY!\n');
    console.log('📊 Summary:');
    console.log(`   - Mode: ${shouldWipe ? 'WIPE' : 'IDEMPOTENT'}`);
    console.log(`   - Users: ${userCount}`);
    console.log(`   - Events: ${eventCount}`);
    console.log(`   - Tandas: ${tandaCount}`);
    console.log(`   - Tickets: ${ticketCount}`);
    console.log(`   - Orders: ${orderCount}`);
    console.log('='.repeat(50));
    console.log('\n🔐 Demo Login Credentials:');
    console.log('   Email: admin@yoteinvito.test');
    console.log('   Email: productora@yoteinvito.test');
    console.log('   Email: rrpp@yoteinvito.test');
    console.log('   Email: scanner@yoteinvito.test');
    console.log('   Email: user@yoteinvito.test');
    console.log('   Password (all): demo1234\n');
    console.log('='.repeat(50));
    console.log('\nℹ️  Tip: Run with SEED_WIPE=true to wipe database before seeding');
    console.log('   Example: SEED_WIPE=true pnpm db:seed\n');
}

main()
    .then(async () => {
        await prisma.$disconnect();
    })
    .catch(async (e) => {
        console.error('❌ Error during seed:', e);
        await prisma.$disconnect();
        process.exit(1);
    });
